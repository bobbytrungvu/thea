// Date helpers for the assistant.
// Dates are plain text like "2027-01-11", so there are no time zone surprises.

// Must start with Sunday. JavaScript's getUTCDay() returns 0 for Sunday,
// 1 for Monday and so on, in every country.
const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// True when the text is a real calendar date, such as 2027-01-11.
// "2027-02-30" looks right but is not a real date, so it returns false.
export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// The weekday name for a date, such as "Monday".
export function weekdayName(isoDate: string): string {
  return WEEKDAYS[new Date(`${isoDate}T00:00:00Z`).getUTCDay()];
}

// Adds days to a date. A negative number goes back in time.
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Today's date in a time zone, as YYYY-MM-DD.
// The time zone decides which day it is. The locale only affects how text is
// written, so we take the parts one by one and put them in our own order.
export function todayIn(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}
