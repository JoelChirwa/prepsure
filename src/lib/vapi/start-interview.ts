
"use client";

import { auth } from "@/lib/firebase/config";
import { createVapiClient } from "./client";

export async function startVapiInterview(sessionId: string) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in before starting the interview.");
  }

  if (!sessionId.trim()) {
    throw new Error("An active interview session is required.");
  }

  const firebaseToken = await user.getIdToken();

  // Request a short-lived Vapi authentication token.
  const tokenResponse = await fetch("/api/vapi/token", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${firebaseToken}`,
    },
  });

  const tokenResult = await tokenResponse.json();

  if (!tokenResponse.ok || !tokenResult.token) {
    throw new Error(
      tokenResult.error || "Unable to authenticate with Vapi."
    );
  }

  // Retrieve the saved interview plan and candidate context.
  const contextResponse = await fetch(
    "/api/interview/vapi-context",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${firebaseToken}`,
      },
      body: JSON.stringify({ sessionId }),
    }
  );

  const contextResult = await contextResponse.json();

  if (!contextResponse.ok || !contextResult.variableValues) {
    throw new Error(
      contextResult.error || "Unable to retrieve interview details."
    );
  }

  // Create a Vapi client using the short-lived JWT.
  const vapi = createVapiClient(tokenResult.token);

  // Start the published assistant with this interview's variables.
  const call = await vapi.start(
    tokenResult.assistantId,
    {
      variableValues: contextResult.variableValues,
    }
  );

  if (!call) {
    throw new Error("Vapi could not start the interview call.");
  }

  return {
    vapi,
    call,
  };
}
