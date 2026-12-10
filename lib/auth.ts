import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { getPool } from "./db";

// Builds the server-side auth. Reads BETTER_AUTH_SECRET and BETTER_AUTH_URL from the environment.
// Sign-in asks Google for basic scopes only. Calendar access is a separate step (issue 5).
export function createAuth() {
  return betterAuth({
    database: getPool(),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
    },
    // Lets server code set session cookies. Must be the last plugin.
    plugins: [nextCookies()],
  });
}

// One auth instance per server, made on first use.
// Never at import time: the build loads this file without runtime settings
// such as DATABASE_URL.
let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  auth ??= createAuth();
  return auth;
}
