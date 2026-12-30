// Appointments are always shown in Saudi time, whatever the visitor's device is set to.
const TIME_ZONE = "Asia/Riyadh";

export const RIYADH_NOTE = "بتوقيت السعودية";

/** "YYYY-MM-DD" of the appointment in Riyadh. */
export function riyadhDateKey(startTime: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(startTime));
}

/** Arabic day and month (Gregorian) for a riyadhDateKey value. */
export function riyadhDateLabel(dateKey: string): string {
  return new Date(`${dateKey}T12:00:00+03:00`).toLocaleDateString("ar-SA-u-ca-gregory", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** "HH:MM" of the appointment in Riyadh. */
export function riyadhTimeLabel(startTime: string): string {
  return new Date(startTime).toLocaleTimeString("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  });
}
