// Date-only handling for leave records.
//
// Rule: a leave day is a plain "YYYY-MM-DD" string everywhere in the API.
// In MongoDB it is stored as a Date at 00:00 UTC, and we only ever read it
// back through the UTC helpers below, so it can never shift to another day
// because of a time zone.

export function isDateString(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  // Rejects dates like 2026-02-31
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && toDateString(date) === value;
}

// "2026-11-30" -> Date at 00:00 UTC
export function parseDateString(value: string): Date {
  return new Date(value + "T00:00:00.000Z");
}

// Date -> "2026-11-30" (UTC day)
export function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: string, days: number): string {
  const date = parseDateString(value);
  date.setUTCDate(date.getUTCDate() + days);
  return toDateString(date);
}

// Number of calendar days, counting both the first and the last day
export function countDays(startDate: string, endDate: string): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const difference = parseDateString(endDate).getTime() - parseDateString(startDate).getTime();
  return Math.round(difference / millisecondsPerDay) + 1;
}
