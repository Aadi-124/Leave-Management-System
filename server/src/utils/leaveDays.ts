export function dayKey(value: Date): string {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate())).toISOString().slice(0, 10);
}
export function calculateLeaveDays(start: Date, end: Date, weeklyOffDays: number[], holidays: Date[], halfDay = false): number {
  if (start > end) throw new Error("Start date must be on or before end date");
  if (halfDay && dayKey(start) !== dayKey(end)) throw new Error("Half-day leave must be a single day");
  const holidayKeys = new Set(holidays.map(dayKey));
  let days = 0;
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const last = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  while (cursor <= last) {
    if (!weeklyOffDays.includes(cursor.getUTCDay()) && !holidayKeys.has(dayKey(cursor))) days += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return halfDay ? (days > 0 ? 0.5 : 0) : days;
}
