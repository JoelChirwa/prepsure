
"use client";

import { useState } from "react";
import { auth } from "@/lib/firebase/config";

export default function TestVapiContextPage() {
  const [status, setStatus] = useState("Ready to test.");
  const [loading, setLoading] = useState(false);

  async function testContext() {
    setLoading(true);
    setStatus("Testing interview context...");

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("Please sign in first.");
      }

      const storedSession =
        localStorage.getItem("prepsure_active_vacancy_session") ??
        sessionStorage.getItem("prepsure_active_vacancy_session");

      if (!storedSession) {
        throw new Error("No active interview session found.");
      }

      const session = JSON.parse(storedSession);

      if (!session.sessionId) {
        throw new Error("The stored interview session is invalid.");
      }

      const firebaseToken = await user.getIdToken();

      const response = await fetch(
        "/api/interview/vapi-context",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${firebaseToken}`,
          },
          body: JSON.stringify({
            sessionId: session.sessionId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to retrieve interview context."
        );
      }

      const questions = JSON.parse(
        result.variableValues.interviewQuestions
      );

      setStatus(
        `Success! Interview context retrieved.

Candidate name: ${result.variableValues.candidateName}

Position: ${result.variableValues.roleTitle}

Organisation: ${result.variableValues.organisation}

Main questions: ${questions.length}

Question sequence: ${
          questions.map((q: { sequence: number }) => q.sequence).join(", ")
        }

All required variables are available.`
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 p-8">
      <h1 className="text-2xl font-semibold">
        Vapi Interview Context Test
      </h1>

      <button
        type="button"
        onClick={testContext}
        disabled={loading}
        className="rounded-lg bg-primary px-5 py-3 text-primary-foreground disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test Interview Context"}
      </button>

      <pre className="whitespace-pre-wrap rounded-lg border p-5 text-sm">
        {status}
      </pre>
    </main>
  );
}
