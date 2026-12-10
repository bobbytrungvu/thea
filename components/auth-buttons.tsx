"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function AuthButtons() {
  const { data: session, isPending } = authClient.useSession();
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setError(null);
    // On success the browser leaves for Google, so only failures come back here.
    const result = await authClient.signIn.social({ provider: "google" });
    if (result.error) {
      setError("Sign-in failed. Please try again.");
    }
  }

  if (isPending) {
    return <p>Checking sign-in...</p>;
  }

  if (!session) {
    return (
      <div>
        <button onClick={signIn}>Sign in with Google</button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <p>
      Signed in as {session.user.name}.{" "}
      <button onClick={() => authClient.signOut()}>Sign out</button>
    </p>
  );
}
