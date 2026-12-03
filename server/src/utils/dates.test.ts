import { describe, it, expect } from "vitest";
import { isDateString, parseDateString, toDateString, addDays, countDays } from "./dates";

describe("date-only helpers", () => {
  it("accepts real dates and rejects invalid ones", () => {
    expect(isDateString("2026-11-30")).toBe(true);
    expect(isDateString("2026-02-31")).toBe(false);
    expect(isDateString("2026-11-30T10:00:00Z")).toBe(false);
    expect(isDateString(undefined)).toBe(false);
  });

  it("keeps the same day after saving and reading back", () => {
    expect(toDateString(parseDateString("2026-12-01"))).toBe("2026-12-01");
  });

  it("adds days across a month boundary", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });

  it("counts both the first and last day", () => {
    expect(countDays("2026-11-30", "2026-11-30")).toBe(1);
    expect(countDays("2026-11-29", "2026-12-02")).toBe(4);
  });
});
