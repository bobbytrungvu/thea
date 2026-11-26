// A span of time with a start and an end.
export type TimeRange = {
  start: Date;
  end: Date;
};

// True when two ranges share any time.
// A range that ends exactly when the other starts does not overlap,
// so back-to-back sessions are allowed.
export function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}
