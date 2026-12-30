/**
 * Keeps the visitor's choices while they sign in with the email magic link.
 * The link returns to /account, which sends them back to /booking.
 */
const KEY = "tk_pending_booking";
const MAX_AGE_MS = 60 * 60 * 1000;
const RESTORED_KEY = "tk_pending_restored";

export interface PendingBooking {
  serviceId: string;
  specialistId: string;
  search: string;
  savedAt: number;
}

export function savePendingBooking(p: Omit<PendingBooking, "savedAt">): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...p, savedAt: Date.now() }));
    sessionStorage.removeItem(RESTORED_KEY);
  } catch {
    // Storage blocked: the visitor simply chooses again after signing in.
  }
}

export function readPendingBooking(): PendingBooking | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null") as PendingBooking | null;
    return p && Date.now() - p.savedAt < MAX_AGE_MS ? p : null;
  } catch {
    return null;
  }
}

// The email link opens a new tab while the sign-in tab is still open, so the
// choices stay saved until the visitor moves on. This per-tab mark stops
// /account from sending the same tab back to /booking again.
export function markRestoredInThisTab(): void {
  try {
    sessionStorage.setItem(RESTORED_KEY, "1");
  } catch {
    // ignore
  }
}

export function wasRestoredInThisTab(): boolean {
  try {
    return sessionStorage.getItem(RESTORED_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearPendingBooking(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
