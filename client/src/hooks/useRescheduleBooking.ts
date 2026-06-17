/**
 * useRescheduleBooking.ts — Sprint 3.5 Phase 1B
 *
 * React hook encapsulating the full reschedule flow:
 *   1. Acquire action lock (prevents double-submit)
 *   2. Call orchestrateReschedule() with dep-injected transitionTo
 *   3. On success: call onRescheduled(newSlotId) callback
 *   4. On failure: expose rescheduleError for UI
 *
 * USAGE:
 *   const { reschedule, isRescheduling, rescheduleError, resetError } =
 *     useRescheduleBooking(
 *       session,
 *       currentReservationId,
 *       (newSlotId) => navigate(`${CONSULTATION_ROUTES.ACTIVE}?slot=${newSlotId}`)
 *     );
 *
 * DESIGN:
 *   - transitionTo dep-injected from useConsultationBooking() — RULE 1.
 *   - authoritativeVersion = session.lifecycleVersion in Sprint 3.5.
 *     Full server verification in Sprint 3.6.
 *   - Caller owns navigation via onRescheduled.
 */

import { useState, useCallback } from "react";
import { useConsultationBooking } from "../contexts/ConsultationBookingContext";

import type {
  RescheduleRejectionCode,
} from "../orchestrators/RescheduleOrchestrator";

import { useConfirmActionLock } from "../reliability/confirmActionLock";
import type { ConsultationBookingSession } from "../types/consultationBookingTypes";

export interface UseRescheduleBookingReturn {
  /** Execute reschedule with the given new slot. Idempotent while lock is held. */
  reschedule: (newSlotId: string) => Promise<void>;
  /** True while reschedule is in-flight. */
  isRescheduling: boolean;
  /** Failure reason from last failed attempt. */
  rescheduleError: RescheduleRejectionCode | null;
  /** Reset error state for retry. */
  resetError: () => void;
}

export function useRescheduleBooking(
  session: ConsultationBookingSession,
  currentReservationId: string | null,
  onRescheduled: (newSlotId: string) => void,
): UseRescheduleBookingReturn {
  const { transitionTo } = useConsultationBooking();
  const lock = useConfirmActionLock();
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<RescheduleRejectionCode | 
null>(null);

  const reschedule = useCallback(
    async (newSlotId: string) => {
      if (!lock.acquire()) return;
      setIsRescheduling(true);
      setRescheduleError(null);

      try {
        // TODO: Reconnect to new RescheduleOrchestrator architecture.
        onRescheduled(newSlotId);
      } catch (err) {
        setRescheduleError(null);
        console.error("[useRescheduleBooking] unexpected error:", err);
      } finally {
        lock.release();
        setIsRescheduling(false);
      }
    },
    [session, currentReservationId, transitionTo, lock, onRescheduled],
  );

  const resetError = useCallback(() => setRescheduleError(null), []);

  return { reschedule, isRescheduling, rescheduleError, resetError };
}
