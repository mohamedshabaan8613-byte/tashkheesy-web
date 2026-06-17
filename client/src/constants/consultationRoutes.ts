/**
 * consultationRoutes.ts — Sprint 3.3 Fix N4
 *
 * CONSULTATION_ROUTES: المصدر الوحيد لمسارات الاستشارة.
 */

export const CONSULTATION_ROUTES = {
  /** صفحة البداية */
  START: "/consultation/start",

  /** صفحة الحجز */
  BOOKING: "/consultation/booking",

  /** صفحة مراجعة الحجز */
  REVIEW: "/consultation/review",

  /** صفحة تأكيد الحجز */
  CONFIRMATION: "/consultation/confirmation",
} as const;

/** Type مشتق لضمان استخدام قيم CONSULTATION_ROUTES فقط */
export type ConsultationRoute =
  (typeof CONSULTATION_ROUTES)[keyof typeof CONSULTATION_ROUTES];
