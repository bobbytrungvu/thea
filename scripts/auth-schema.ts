// Used only by Better Auth's CLI to generate SQL for a new migration:
//   set -a && source .env && set +a
//   npx auth@<installed version> generate --config scripts/auth-schema.ts
// The CLI needs an exported `auth` instance, so this file creates one on load.
// The app itself never imports this file.
import { createAuth } from "../lib/auth";

export const auth = createAuth();
