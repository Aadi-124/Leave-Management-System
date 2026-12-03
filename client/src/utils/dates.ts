// Date-only handling for leave days (same rule as the server).
//
// A leave day is always a plain "YYYY-MM-DD" string. We never turn it into a
// local-time Date and back, so it cannot shift to another day.
// Strings in this format can be compared with <, > and <= directly.

// Today in the user's own time zone, as "YYYY-MM-DD"
export function todayString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function parseDateString(value: string): Date {
  return new Date(value + "T00:00:00.000Z");
}

export function addDays(value: string, days: number): string {
  const date = parseDateString(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// A leave range covers every day from startDate to endDate, both included
export function leaveCoversDate(leave: { startDate: string; endDate: string }, date: string): boolean {
  return leave.startDate <= date && date <= leave.endDate;
}

// "2026-11-30" -> "30 Nov 2026"
export function formatDate(value: string): string {
  return parseDateString(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "30 Nov 2026" or "30 Nov 2026 - 2 Dec 2026"
export function formatRange(startDate: string, endDate: string): string {
  if (startDate === endDate) return formatDate(startDate);
  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

// "December 2026" for a month (month is 0-11)
export function formatMonth(year: number, month: number): string {
  return new Date(Date.UTC(year, month, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// The 42 days (6 weeks, Sunday first) shown in the month grid.
// Days from the previous and next month fill the empty cells.
export function getMonthGridDays(year: number, month: number): string[] {
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const firstOfMonthString = firstOfMonth.toISOString().slice(0, 10);
  const daysBeforeFirst = firstOfMonth.getUTCDay(); // 0 = Sunday

  const gridStart = addDays(firstOfMonthString, -daysBeforeFirst);
  const days: string[] = [];

  for (let i = 0; i < 42; i++) {
    days.push(addDays(gridStart, i));
  }

  return days;
}
