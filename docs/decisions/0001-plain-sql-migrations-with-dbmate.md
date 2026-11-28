# 1. Plain SQL migrations with dbmate

Status: accepted, November 2026

## Summary

Thea's most important rule, no double booking, is enforced by the database. So the schema is written in plain SQL, and dbmate only runs the files in order.

## Context

An exclusion constraint on `bookings` rejects overlapping confirmed bookings for the same therapist. It needs the `btree_gist` extension. The schema must build the same way on a laptop, in CI and on the production database.

## Decision

Write each migration as a plain SQL file with an up part and a down part. Use dbmate to run the files in order and record which have run.

## Why

- The key rule is SQL. Writing it directly keeps every line of the most important part visible and easy to review.
- Drizzle and Prisma cannot express an exclusion constraint in their schema. The core rule would sit outside the tool anyway.
- dbmate is small. It runs files and records them. It adds no code to the running app.
- Plain SQL migrations work with any language, framework or team.
- The down part lets a change be undone during development.

## Trade-offs

- No TypeScript types come from the schema. A typed query layer comes later and must be kept in line with the SQL.
- More SQL is written by hand.
- Schema dumps are turned off for now, because they need `pg_dump` installed locally at the same version as the server.

## Alternatives considered

- **Drizzle ORM.** A TypeScript schema with type-safe queries, popular with Next.js. Rejected because the exclusion constraint needs raw SQL anyway.
- **Prisma.** Widely used and polished. Rejected for the same gap, a heavier runtime and more hidden SQL.
