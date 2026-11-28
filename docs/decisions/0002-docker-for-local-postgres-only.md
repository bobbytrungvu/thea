# 2. Docker for local Postgres only

Status: accepted, November 2026

## Summary

Locally, Postgres runs in Docker and the Next.js app runs straight on Node. This matches production, where Vercel runs the app serverless and Neon manages the database.

## Context

Development needs a Postgres server at the same version as production, plus the Next.js app with fast reloads. Production hosting is Vercel for the app and Neon for the database.

## Decision

Run Postgres 18 locally with Docker Compose. Run the app with `npm run dev` on the developer's machine, with the Node version pinned by `.nvmrc` and `engines`.

## Why

- **Postgres is a server we use, not code we change.** Docker gives the production version without a local install, isolation from other software and a clean reset with `docker compose down -v`.
- **The app is code we change all the time.** Running it directly keeps hot reload fast. Inside Docker on macOS, passing file changes into the container can slow it down.
- **Node is one program.** `.nvmrc`, `engines`, CI and Vercel already pin the same major version, so a container adds little.
- **Production is serverless.** Vercel builds the app from source and runs it as short-lived functions, not as a long-running container. A Docker image for the app would match nothing we deploy.

## Trade-offs

- Developers need the right Node version installed. A version manager that reads `.nvmrc` handles this.
- Local and production differ more than with a fully containerised setup, so CI on a clean machine is the main check.

## When to revisit

If the app moves to a long-running server host, such as Railway, Render, Fly.io or Kubernetes, ship it as a Docker image and consider running it in Docker locally too.
