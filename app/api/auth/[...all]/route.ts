import { getAuth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Handles every request under /api/auth, including Google's callback.
// getAuth() runs per request, so the build never needs DATABASE_URL.
export const { GET, POST } = toNextJsHandler((request) =>
  getAuth().handler(request),
);
