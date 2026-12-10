import { describe, expect, it } from "vitest";
import { addDays, isRealDate, todayIn, weekdayName } from "./dates";

describe("isRealDate", () => {
  it("accepts a real date", () => {
    expect(isRealDate("2027-01-11")).toBe(true);
  });

  it("rejects a day that does not exist", () => {
    expect(isRealDate("2027-02-30")).toBe(false);
  });

  it("rejects the wrong format", () => {
    expect(isRealDate("11/01/2027")).toBe(false);
  });
});

describe("weekdayName", () => {
  it("names the weekday", () => {
    expect(weekdayName("2027-01-11")).toBe("Monday");
    expect(weekdayName("2027-01-17")).toBe("Sunday");
  });
});

describe("addDays", () => {
  it("adds days across a month end", () => {
    expect(addDays("2027-01-30", 3)).toBe("2027-02-02");
  });

  it("goes back with a negative number", () => {
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });
});

describe("todayIn", () => {
  it("uses the date in the given time zone", () => {
    // 23:30 UTC on 11 January is already 12 January in Tokyo.
    const now = new Date("2027-01-11T23:30:00Z");
    expect(todayIn("Europe/London", now)).toBe("2027-01-11");
    expect(todayIn("Asia/Tokyo", now)).toBe("2027-01-12");
  });
});
