import { describe, expect, it } from "vitest";
import { rangesOverlap } from "./time-range";

// Helper: make a range on one day from two clock times in UTC.
function range(startTime: string, endTime: string) {
  return {
    start: new Date(`2027-01-11T${startTime}:00Z`),
    end: new Date(`2027-01-11T${endTime}:00Z`),
  };
}

describe("rangesOverlap", () => {
  it("is true when one range starts inside the other", () => {
    expect(rangesOverlap(range("09:00", "10:00"), range("09:30", "10:30"))).toBe(true);
  });

  it("is false for back-to-back ranges", () => {
    expect(rangesOverlap(range("09:00", "10:00"), range("10:00", "11:00"))).toBe(false);
  });

  it("is false when the ranges are apart", () => {
    expect(rangesOverlap(range("09:00", "10:00"), range("14:00", "15:00"))).toBe(false);
  });

  it("is true when one range is inside the other", () => {
    expect(rangesOverlap(range("09:00", "12:00"), range("10:00", "11:00"))).toBe(true);
  });
});
