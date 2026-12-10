import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getLatestMigration } from "@/lib/db";
import { AuthButtons } from "@/components/auth-buttons";

// Reads the newest migration from the database on every request.
async function DatabaseStatus() {
  // Run this at request time, never during the build.
  await connection();

  const latest = await getLatestMigration();
  if (latest === null) {
    return <p>Database not reachable.</p>;
  }
  return <p>Database connected. Latest migration: {latest}</p>;
}

export default function Home() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Thea</h1>
      <p>Booking for solo therapists. Work in progress.</p>
      <AuthButtons />
      <p>
        <Link href="/ask-thea-demo">Try the Ask Thea demo</Link>
      </p>
      <Suspense fallback={<p>Checking the database...</p>}>
        <DatabaseStatus />
      </Suspense>
    </main>
  );
}
