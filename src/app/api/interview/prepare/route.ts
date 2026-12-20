import { NextRequest, NextResponse } from "next/server";

import { adminAuth } from "@/lib/firebase/admin";
import {
  getActiveVacancySession,
  saveInterviewPlanToSession,
} from "@/lib/firebase/vacancy-sessions";
import { getAdminUserProfile } from "@/lib/firebase/admin-profiles";
import { generateInterviewPlan } from "@/lib/ai/generate-interview-plan";

export async function POST(request: NextRequest) {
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

    let body: { sessionId?: unknown };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const sessionId = body?.sessionId;

    if (
      typeof sessionId !== "string" ||
      !sessionId.trim()
    ) {
      return NextResponse.json(
        { error: "A valid vacancy session ID is required." },
        { status: 400 }
      );
    }

    const session = await getActiveVacancySession(
      sessionId.trim(),
      decodedToken.uid
    );

    if (!session) {
      return NextResponse.json(
        { error: "Vacancy session not found or has expired." },
        { status: 404 }
      );
    }

    // Reuse the existing plan and original profile snapshot.
    if (session.interviewPlan && session.profileSnapshot) {
      return NextResponse.json({
        success: true,
        interviewPlan: session.interviewPlan,
        reused: true,
      });
    }

    const profile = await getAdminUserProfile(decodedToken.uid);

    if (!profile) {
      return NextResponse.json(
        {
          error:
            "Please complete your candidate profile before starting an interview.",
        },
        { status: 400 }
      );
    }

    const generatedPlan = await generateInterviewPlan(
      session.analysis,
      profile
    );

    const saved = await saveInterviewPlanToSession(
      session.sessionId,
      decodedToken.uid,
      generatedPlan,
      profile
    );

    return NextResponse.json({
      success: true,
      interviewPlan: saved.interviewPlan,
      reused: saved.alreadySaved,
    });
  } catch (error) {
    console.error("Interview preparation error:", error);

    return NextResponse.json(
      {
        error: "Unable to prepare the interview. Please try again.",
      },
      { status: 500 }
    );
  }
}