import { createHash, timingSafeEqual } from "node:crypto";

export { DEMO_PASSWORD_HEADER } from "./demo-header";

// Turns any text into 32 bytes, so two values always have the same length.
function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

// Checks the password for the public assistant demo.
// The password is set with DEMO_PASSWORD. It stops strangers using the model quota.
// It is not a real sign-in. Real users will sign in with Better Auth.
//
// If DEMO_PASSWORD is not set:
// - on your own computer (npm run dev), every request is allowed;
// - in production, every request is refused, so a missing setting never leaves the demo open.
export function isDemoAccessAllowed(provided: string | null): boolean {
  const expected = process.env.DEMO_PASSWORD;
  if (!expected) {
    return process.env.NODE_ENV !== "production";
  }
  if (provided === null) {
    return false;
  }
  // timingSafeEqual takes the same time whether the first or the last
  // character is wrong, so the answer time gives away nothing.
  return timingSafeEqual(digest(provided), digest(expected));
}
