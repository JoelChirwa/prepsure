
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import {
  createVacancySession,
  getActiveVacancySession,
  getCurrentActiveVacancySession,
} from "@/lib/firebase/vacancy-sessions";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // Verify candidate authentication.
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const token = authorization.slice("Bearer ".length);

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401 }
      );
    }

    // Read vacancy description.
    let body: { vacancyText?: unknown };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const vacancyText = body?.vacancyText;

    if (typeof vacancyText !== "string" || !vacancyText.trim()) {
      return NextResponse.json(
        { error: "Please provide a vacancy description." },
        { status: 400 }
      );
    }

    if (vacancyText.length > 50000) {
      return NextResponse.json(
        { error: "Vacancy description must not exceed 50,000 characters." },
        { status: 413 }
      );
    }

    // Create temporary vacancy session.
    const session = await createVacancySession(
      decodedToken.uid,
      vacancyText
    );

    return NextResponse.json({
      success: true,
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
    });
  } catch (error) {
    console.error("Vacancy session creation error:", error);

    return NextResponse.json(
      { error: "Unable to save your vacancy. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const token = authorization.slice("Bearer ".length);

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionIdParam = searchParams.get("sessionId");

    if (sessionIdParam !== null && !sessionIdParam.trim()) {
      return NextResponse.json(
        { error: "Vacancy session ID is required." },
        { status: 400 }
      );
    }

    const session = sessionIdParam
      ? await getActiveVacancySession(
          sessionIdParam.trim(),
          decodedToken.uid
        )
      : await getCurrentActiveVacancySession(decodedToken.uid);

    if (!session) {
      return NextResponse.json(
        { error: "Vacancy session not found or expired." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error("Vacancy session retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve your vacancy session." },
      { status: 500 }
    );
  }
}
