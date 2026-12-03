import { describe,it,expect } from "vitest";
import { calculateLeaveDays } from "./leaveDays";
describe("calculateLeaveDays",()=>{
  it("skips weekend days",()=>{
    expect(calculateLeaveDays(new Date("2026-11-20T00:00:00Z"),new Date("2026-11-23T00:00:00Z"),[0,6],[])).toBe(2);
  });
  it("skips holidays",()=>{
    expect(calculateLeaveDays(new Date("2026-11-19T00:00:00Z"),new Date("2026-11-20T00:00:00Z"),[],[new Date("2026-11-19T00:00:00Z")])).toBe(1);
  });
  it("supports half day",()=>{
    expect(calculateLeaveDays(new Date("2026-11-19T00:00:00Z"),new Date("2026-11-19T00:00:00Z"),[],[],true)).toBe(.5);
  });
});
