"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase/config";

export default function TestVapiTokenPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function testTokenGeneration() {
    if (!user) {
      setResult("Please sign in first.");
      return;
    }

    setTesting(true);
    setResult("");

    try {
      const firebaseToken = await user.getIdToken();

      const response = await fetch("/api/vapi/token", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${firebaseToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Token generation failed.");
      }

      if (!data.token || !data.assistantId) {
        throw new Error("The server response is incomplete.");
      }

      setResult("Success! The Vapi authentication token was generated.");
    } catch (error) {
      setResult(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setTesting(false);
    }
  }

  if (authLoading) {
    return <p>Checking authentication...</p>;
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-2xl font-semibold">
        Vapi Token Test
      </h1>

      {!user ? (
        <p>Please sign in to test Vapi authentication.</p>
      ) : (
        <>
          <p className="mb-4">You are signed in.</p>

          <button
            onClick={testTokenGeneration}
            disabled={testing}
            className="rounded-md bg-black px-5 py-3 text-white disabled:opacity-50"
          >
            {testing ? "Testing..." : "Test Vapi Authentication"}
          </button>

          {result && (
            <p className="mt-4" role="status">
              {result}
            </p>
          )}
        </>
      )}
    </main>
  );
}