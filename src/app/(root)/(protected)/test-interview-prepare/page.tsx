"use client";

import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";

export default function TestInterviewPreparePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function handlePrepareInterview() {
    setLoading(true);
    setResult(null);
    setError("");

    try {
      if (!user) {
        throw new Error("You must be signed in.");
      }

      const storedSession =
        localStorage.getItem("prepsure_active_vacancy_session") ??
        sessionStorage.getItem("prepsure_active_vacancy_session");

      if (!storedSession) {
        throw new Error(
          "No active vacancy session was found. Please create a vacancy session first."
        );
      }

      const session = JSON.parse(storedSession);

      if (!session.sessionId) {
        throw new Error("The stored vacancy session ID is invalid.");
      }

      const token = await user.getIdToken();

      const response = await fetch("/api/interview/prepare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId: session.sessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to prepare the interview."
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold">
        Test Interview Preparation
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        Generate or retrieve the interview plan for your active vacancy
        session.
      </p>

      <button
        type="button"
        onClick={handlePrepareInterview}
        disabled={loading || authLoading || !user}
        className="mt-6 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        {authLoading
          ? "Checking authentication..."
          : loading
            ? "Preparing interview..."
            : "Prepare Interview"}
      </button>

      {error && (
        <div className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {result !== null && (
        <div className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">
            API Response
          </h2>

          <pre className="overflow-x-auto rounded-md bg-muted p-4 text-sm">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}