import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Handles every request under /api/auth, including Google's callback.
export const { GET, POST } = toNextJsHandler(auth);
