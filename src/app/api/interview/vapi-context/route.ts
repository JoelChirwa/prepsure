
import { NextRequest, NextResponse } from "next/server";

import { adminAuth } from "@/lib/firebase/admin";
import { getActiveVacancySession } from "@/lib/firebase/vacancy-sessions";

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const firebaseToken = authorization.slice("Bearer ".length);

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(firebaseToken);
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
        { error: "A valid interview session is required." },
        { status: 400 }
      );
    }

    const session = await getActiveVacancySession(
      sessionId.trim(),
      decodedToken.uid
    );

    if (!session) {
      return NextResponse.json(
        { error: "Interview session not found or expired." },
        { status: 404 }
      );
    }

    if (!session.interviewPlan || !session.profileSnapshot) {
      return NextResponse.json(
        { error: "The interview plan or candidate profile is missing." },
        { status: 400 }
      );
    }

    const plan = session.interviewPlan;
    const profile = session.profileSnapshot;

    const interviewQuestions = plan.questions.map((item) => ({
      sequence: item.sequence,
      question: item.question,
      competency: item.competency,
      assessmentArea: item.assessmentArea,
      questionType: item.questionType,
      followUpPrompts: item.followUpPrompts,
    }));

    const variableValues = {
      candidateName: profile.fullName || "Candidate",
      roleTitle: plan.roleTitle,
      organisation: plan.organisation || "the organisation",
      interviewPurpose: plan.interviewPurpose,
      totalQuestions: String(plan.totalQuestions),
      estimatedDurationMinutes: String(
        plan.estimatedDurationMinutes
      ),
      interviewQuestions: JSON.stringify(interviewQuestions),
    };

    return NextResponse.json({
      success: true,
      variableValues,
    });
  } catch (error) {
    console.error("Vapi interview context error:", error);

    return NextResponse.json(
      { error: "Unable to prepare the interview context." },
      { status: 500 }
    );
  }
}
