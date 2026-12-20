import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

import { adminAuth } from "@/lib/firebase/admin";

export async function POST(request: NextRequest) {
  try {
    // Verify Firebase authentication.
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const firebaseToken = authorization.slice("Bearer ".length);

    try {
      await adminAuth.verifyIdToken(firebaseToken);
    } catch {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401 }
      );
    }

    const privateApiKey = process.env.VAPI_PRIVATE_API_KEY;
    const organizationId = process.env.VAPI_ORG_ID;
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    if (!privateApiKey || !organizationId || !assistantId) {
      console.error("Vapi server configuration is incomplete.");

      return NextResponse.json(
        { error: "Voice interview service is not configured." },
        { status: 500 }
      );
    }

    // Restrict the token to the current application origin.
    const origin = request.headers.get("origin");

    if (!origin) {
      return NextResponse.json(
        { error: "Request origin is required." },
        { status: 403 }
      );
    }

    const allowedOrigins = (
      process.env.VAPI_ALLOWED_ORIGINS || "http://localhost:3000"
    )
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (!allowedOrigins.includes(origin)) {
      return NextResponse.json(
        { error: "This application origin is not authorised." },
        { status: 403 }
      );
    }

    // Generate a short-lived public JWT.
    const token = jwt.sign(
      {
        orgId: organizationId,
        token: {
          tag: "public",
          name: "PrepSure Interview Session",
          restrictions: {
            allowedOrigins,
            allowedAssistantIds: [assistantId],
          },
        },
      },
      privateApiKey,
      {
        algorithm: "HS256",
        expiresIn: "1h",
      }
    );

    return NextResponse.json({
      success: true,
      token,
      assistantId,
    });
  } catch (error) {
    console.error("Vapi token generation error:", error);

    return NextResponse.json(
      { error: "Unable to initialise the voice interview." },
      { status: 500 }
    );
  }
}