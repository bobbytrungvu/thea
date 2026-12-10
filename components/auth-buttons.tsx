"use client";

import { authClient } from "@/lib/auth-client";

export function AuthButtons() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <p>Checking sign-in...</p>;
  }

  if (!session) {
    return (
      <button onClick={() => authClient.signIn.social({ provider: "google" })}>
        Sign in with Google
      </button>
    );
  }

  return (
    <p>
      Signed in as {session.user.name}.{" "}
      <button onClick={() => authClient.signOut()}>Sign out</button>
    </p>
  );
}
