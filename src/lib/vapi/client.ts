"use client";

import Vapi from "@vapi-ai/web";

export function createVapiClient(token: string): Vapi {
  if (!token) {
    throw new Error("Vapi authentication token is required.");
  }

  return new Vapi(token);
}