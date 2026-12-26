
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Vapi from "@vapi-ai/web";
import { observeAuthState } from "@/lib/firebase/auth";
import { createVapiClient } from "@/lib/vapi/client";

type InterviewContext = {
  candidateName: string;
  roleTitle: string;
  organisation: string;
  interviewPurpose: string;
  totalQuestions: string;
  estimatedDurationMinutes: string;
  interviewQuestions: string;
};

type ApiResponse = {
  success?: boolean;
  error?: string;
  token?: string;
  assistantId?: string;
  variableValues?: InterviewContext;
};

export default function InterviewPage() {
  const [status, setStatus] = useState("Preparing your interview");
  const [error, setError] = useState("");
  const [needsSessionCreation, setNeedsSessionCreation] = useState(false);
  const [needsProfileCompletion, setNeedsProfileCompletion] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<
    { role: string; text: string }[]
  >([]);

  const vapiRef = useRef<Vapi | null>(null);

  const stopInterview = useCallback(async () => {
    if (vapiRef.current) {
      try {
        await vapiRef.current.stop();
      } catch (error) {
        console.error("Unable to stop Vapi call:", error);
      }

      vapiRef.current = null;
    }

    setIsActive(false);
    setIsSpeaking(false);
    setStatus("Interview ended");
  }, []);

  const startInterview = useCallback(async () => {
    if (isStarting || isActive) return;

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "Microphone access requires a secure connection. Use HTTPS, or localhost on the computer running the dev server."
      );
      setStatus("Secure connection required");
      return;
    }

    setIsStarting(true);
    setError("");
    setTranscript([]);
    setNeedsSessionCreation(false);
    setNeedsProfileCompletion(false);
    setStatus("Authenticating your session");

    try {
      const user = await new Promise<
        import("firebase/auth").User
      >((resolve, reject) => {
        const unsubscribe = observeAuthState((currentUser) => {
          unsubscribe();

          if (currentUser) {
            resolve(currentUser);
          } else {
            reject(new Error("Please sign in to continue."));
          }
        });
      });

      const firebaseToken = await user.getIdToken();

      setStatus("Preparing your interview context");

      const storageKey = "prepsure_active_vacancy_session";
      const rawSessionData =
        localStorage.getItem(storageKey) ??
        sessionStorage.getItem(storageKey);

      let sessionId: string | null = null;

      if (rawSessionData) {
        try {
          const parsed = JSON.parse(rawSessionData) as {
            sessionId?: unknown;
            expiresAt?: unknown;
            userId?: unknown;
          };
          const expiresAtMs =
            typeof parsed.expiresAt === "string"
              ? Date.parse(parsed.expiresAt)
              : Number.NaN;
          const isExpired =
            Number.isFinite(expiresAtMs) && expiresAtMs <= Date.now();
          const isWrongUser =
            typeof parsed.userId === "string" && parsed.userId !== user.uid;

          if (
            typeof parsed.sessionId === "string" &&
            parsed.sessionId.trim() &&
            !isExpired &&
            !isWrongUser
          ) {
            sessionId = parsed.sessionId.trim();
          } else {
            localStorage.removeItem(storageKey);
            sessionStorage.removeItem(storageKey);
          }
        } catch {
          localStorage.removeItem(storageKey);
          sessionStorage.removeItem(storageKey);
        }
      }

      if (!sessionId) {
        const sessionResponse = await fetch("/api/vacancy/session", {
          headers: {
            Authorization: `Bearer ${firebaseToken}`,
          },
        });
        const sessionResult: {
          error?: string;
          session?: { sessionId?: string; expiresAt?: string };
        } = await sessionResponse.json().catch(() => ({}));

        if (sessionResponse.status === 404) {
          setNeedsSessionCreation(true);
          setError(
            "No active interview session was found. Please create an interview from a job description first."
          );
          setStatus("Interview setup required");
          return;
        }

        if (
          !sessionResponse.ok ||
          typeof sessionResult.session?.sessionId !== "string"
        ) {
          throw new Error(
            sessionResult.error ||
              "Your interview session could not be loaded. Please go to Interview Creation."
          );
        }

        sessionId = sessionResult.session.sessionId;
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            sessionId,
            expiresAt: sessionResult.session.expiresAt,
            userId: user.uid,
          })
        );
      }

      setStatus("Preparing your interview plan");

      const preparationResponse = await fetch("/api/interview/prepare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${firebaseToken}`,
        },
        body: JSON.stringify({
          sessionId,
        }),
      });

      const preparationData: ApiResponse = await preparationResponse
        .json()
        .catch(() => ({}));

      if (!preparationResponse.ok) {
        const preparationError =
          preparationData.error || "Unable to prepare your interview.";

        if (preparationResponse.status === 404) {
          localStorage.removeItem(storageKey);
          sessionStorage.removeItem(storageKey);
          setNeedsSessionCreation(true);
          setError(
            "Your interview session has expired or could not be found. Please create a new interview session."
          );
          setStatus("Interview setup required");
          return;
        }

        if (preparationError.includes("candidate profile")) {
          setNeedsProfileCompletion(true);
          setError(preparationError);
          setStatus("Profile required");
          return;
        }

        throw new Error(preparationError);
      }

      setStatus("Preparing your interview context");

      const contextResponse = await fetch(
        "/api/interview/vapi-context",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${firebaseToken}`,
          },
          body: JSON.stringify({
            sessionId,
          }),
        }
      );

      const contextData: ApiResponse =
        await contextResponse.json();

      if (!contextResponse.ok || !contextData.variableValues) {
        throw new Error(
          contextData.error || "Unable to retrieve interview context."
        );
      }

      setStatus("Securing voice connection");

      const tokenResponse = await fetch("/api/vapi/token", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${firebaseToken}`,
        },
      });

      const tokenData: ApiResponse = await tokenResponse.json();

      if (
        !tokenResponse.ok ||
        !tokenData.token ||
        !tokenData.assistantId
      ) {
        throw new Error(
          tokenData.error || "Unable to authenticate with the voice service."
        );
      }

      const vapi = createVapiClient(tokenData.token);
      vapiRef.current = vapi;

      vapi.on("call-start", () => {
        setIsActive(true);
        setStatus("Interview in progress");
      });

      vapi.on("call-end", () => {
        setIsActive(false);
        setIsSpeaking(false);
        setStatus("Interview ended");
        vapiRef.current = null;
      });

      vapi.on("speech-start", () => {
        setIsSpeaking(true);
        setStatus("Interviewer is speaking");
      });

      vapi.on("speech-end", () => {
        setIsSpeaking(false);
        setStatus("Listening to your response");
      });

      vapi.on("message", (message) => {
        if (
          message.type === "transcript" &&
          message.transcriptType === "final" &&
          typeof message.transcript === "string"
        ) {
          setTranscript((previous) => [
            ...previous,
            {
              role: message.role === "assistant" ? "assistant" : "user",
              text: message.transcript,
            },
          ]);
        }

        if (
          message.type === "status-update" &&
          message.status === "ended" &&
          typeof message.endedReason === "string" &&
          message.endedReason !== "customer-ended-call"
        ) {
          setError(`The interview ended unexpectedly: ${message.endedReason}.`);
        }
      });

      vapi.on("call-start-failed", (event) => {
        console.error("Vapi call start failed:", event);
        vapiRef.current = null;
        setIsActive(false);
        setIsSpeaking(false);
        setError(
          event.error
            ? `The voice connection failed during ${event.stage}: ${event.error}`
            : "The voice connection could not be established."
        );
        setStatus("Connection error");
      });

      vapi.on("error", (event) => {
        console.error("Vapi error details:", event);

        vapiRef.current = null;
        setIsActive(false);
        setIsSpeaking(false);

        const errorMessage =
          event?.message ||
          event?.error?.message ||
          (typeof event?.error === "string" ? event.error : undefined);

        setError(
          errorMessage ||
            "The voice connection encountered a problem. Check the browser console for details."
        );
        setStatus("Connection error");
      });

      setStatus("Connecting to your interviewer");

      const call = await vapi.start(tokenData.assistantId, {
        variableValues: contextData.variableValues,
      });

      if (!call) {
        vapiRef.current = null;
        throw new Error("Vapi could not start the interview call.");
      }
    } catch (err) {
      console.error("Interview start error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start the interview."
      );

      setStatus("Unable to start interview");
      setIsActive(false);
    } finally {
      setIsStarting(false);
    }
  }, [isStarting, isActive]);

  useEffect(() => {
    return () => {
      if (vapiRef.current) {
        void vapiRef.current.stop();
        vapiRef.current = null;
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Your Interview
          </h1>

          <p className="mt-2 text-gray-600">
            Your AI interviewer is ready when you are.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div
              className={`flex h-32 w-32 items-center justify-center rounded-full transition-all ${
                isSpeaking
                  ? "bg-red-100 ring-8 ring-red-50"
                  : "bg-gray-100"
              }`}
            >
              <div
                className={`h-20 w-20 rounded-full ${
                  isSpeaking ? "bg-red-600" : "bg-gray-400"
                }`}
              />
            </div>

            <h2 className="mt-6 text-xl font-semibold text-gray-900">
              PrepSure AI Interviewer
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {status}
            </p>

            {error && (
              <div className="mt-4 max-w-md text-sm text-red-600">
                <p>{error}</p>
                {needsSessionCreation && (
                  <Link
                    href="/interview-creation"
                    className="mt-2 inline-block font-semibold underline"
                  >
                    Go to Interview Creation
                  </Link>
                )}
                {needsProfileCompletion && (
                  <Link
                    href="/update-profile"
                    className="mt-2 inline-block font-semibold underline"
                  >
                    Complete your candidate profile
                  </Link>
                )}
              </div>
            )}

            <div className="mt-8 flex gap-3">
              {!isActive ? (
                <button
                  type="button"
                  onClick={startInterview}
                  disabled={isStarting}
                  className="rounded-lg bg-red-600 px-8 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isStarting ? "Connecting..." : "Start Interview"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopInterview}
                  className="rounded-lg bg-gray-900 px-8 py-3 font-medium text-white hover:bg-gray-800"
                >
                  End Interview
                </button>
              )}
            </div>
          </div>
        </div>

        {transcript.length > 0 && (
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Interview Conversation
            </h2>

            <div className="space-y-4">
              {transcript.map((item, index) => (
                <div key={index}>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    {item.role === "assistant" ? "Interviewer" : "You"}
                  </p>

                  <p className="mt-1 text-gray-800">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
