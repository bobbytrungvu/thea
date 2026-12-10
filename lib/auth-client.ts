import { createAuthClient } from "better-auth/react";

// Browser-side auth. No baseURL needed, because the app and the auth routes share a domain.
export const authClient = createAuthClient();
