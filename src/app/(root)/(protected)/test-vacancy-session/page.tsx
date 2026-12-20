
"use client";

import { useState } from "react";
import { useAuth } from "@/providers/auth-provider";

export default function TestVacancySessionPage() {
  const { user } = useAuth();
  const [message, setMessage] = useState("Ready to test.");
  const [loading, setLoading] = useState(false);

  async function testRetrieval() {
    if (!user) {
      setMessage("You must be logged in.");
      return;
    }

    setLoading(true);
    setMessage("Retrieving vacancy session...");

    try {
      const saved =
        localStorage.getItem("prepsure_active_vacancy_session") ??
        sessionStorage.getItem("prepsure_active_vacancy_session");

      if (!saved) {
        throw new Error("No saved vacancy session found.");
      }

      const { sessionId } = JSON.parse(saved);
      const token = await user.getIdToken();

      const response = await fetch(
        `/api/vacancy/session?sessionId=${encodeURIComponent(sessionId)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Retrieval failed.");
      }

      setMessage(
        `Success! Vacancy retrieved.\n\nSession ID: ${result.session.sessionId}\n\nVacancy text length: ${result.session.vacancyText.length} characters\n\nExpires: ${result.session.expiresAt}`
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">
        Vacancy Session Test
      </h1>

      <button
        onClick={testRetrieval}
        disabled={loading}
        className="mt-6 rounded-lg bg-black px-5 py-3 text-white disabled:opacity-50"
      >
        {loading ? "Testing..." : "Retrieve Saved Vacancy"}
      </button>

      <pre className="mt-6 whitespace-pre-wrap rounded-lg bg-gray-100 p-4 text-sm">
        {message}
      </pre>
    </main>
  );
}
