/**
 * ConsultationBookingPage.tsx — Contextual Booking Route
 *
 * Sprint 3.0c | Phase 1 — Runtime Completion
 *
 * هذه الصفحة هي:
 *   - الـ route الرسمي لـ /consultation/booking
 *   - تقرأ intent من ConsultationContext
 *   - تتحقق من صحة intent قبل السماح بالحجز
 *   - تُظهر سياق التقييم إن وُجد
 *   - تفوّض الـ rendering للـ Booking component الموجود
 *
 * الفرق عن /booking:
 *   /booking           → Generic, لا context، للزيارات المباشرة
 *   /consultation/booking → Contextual، مربوط بـ ConsultationIntent
 *
 * Sprint 3.3 Phase 2 Fix:
 *   - نقل import لـ CONSULTATION_ROUTES من types/consultationTypes (legacy)
 *     إلى constants/consultationRoutes (canonical).
 *   - السبب: النسخة القديمة لا تحتوي على REVIEW key.
 *   - لا تغيير في السلوك — guard logic محافظ عليه بالكامل.
 */

import { lazy, Suspense, useEffect } from "react";
import { useLocation } from "wouter";
import { useConsultationContext } from "../../contexts/ConsultationContext";
import { CONSULTATION_ROUTES } from "../../constants/consultationRoutes";
import { isIntentStillValid } from "../../lib/consultationHydration";
import PageSkeleton from "../PageSkeleton";

const Booking = lazy(() => import("../booking/Booking"));

// ---------------------------------------------------------------------------
// ConsultationBookingPage
// ---------------------------------------------------------------------------

export default function ConsultationBookingPage() {
  const [, setLocation] = useLocation();
  const { intent, isFromAssessment } = useConsultationContext();

  // ── Guard: إذا لا يوجد intent صالح، أعد للـ generic booking
  useEffect(() => {
    if (!isIntentStillValid(intent)) {
      setLocation(CONSULTATION_ROUTES.BOOKING, { replace: true });
    }
  }, [intent, setLocation]);

  // لا تُظهر شيئًا حتى يُحسم الـ guard
  if (!isIntentStillValid(intent)) {
    return <PageSkeleton />;
  }

  return (
    <div className="consultation-booking-wrapper">
      {/* ── Booking Component ── */}
      <Suspense fallback={<PageSkeleton />}>
        <Booking
          contextBanner={
            isFromAssessment && intent?.assessmentResult ? (
              <ConsultationContextBanner
                subjectName={intent.assessmentResult.subjectName}
                pathType={intent.assessmentResult.pathType}
              />
            ) : undefined
          }
        />
      </Suspense>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Context Banner
// ---------------------------------------------------------------------------

interface ContextBannerProps {
  subjectName: string;
  pathType: string;
}

function ConsultationContextBanner({ subjectName, pathType }: ContextBannerProps) {
  const isChild = pathType === "child_assessment";
  const title = !subjectName
    ? "حجز استشارة"
    : isChild
      ? `حجز استشارة لـ ${subjectName}`
      : `حجز استشارة — ${subjectName}`;

  return (
    <div
      className="mx-auto mb-6 flex w-fit max-w-full items-center gap-3 rounded-2xl border border-teal-200 bg-white/80 px-5 py-3 text-right"
      role="status"
      aria-live="polite"
    >
      <span className="text-2xl" aria-hidden="true">
        {isChild ? "👦" : "🧑"}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-800">{title}</p>
        <p className="text-xs text-slate-500">بناءً على نتيجة الفحص</p>
      </div>
    </div>
  );
}
