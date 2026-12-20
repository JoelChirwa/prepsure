
import "server-only";

import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import {
  analyzeVacancy,
  type VacancyAnalysis,
} from "@/lib/ai/analyze-vacancy";
import type { InterviewPlan } from "@/lib/ai/generate-interview-plan";
import type { ProfileData } from "@/lib/firebase/profile";

const VACANCY_SESSION_DURATION = 5 * 60 * 60 * 1000;
const MAX_VACANCY_LENGTH = 50000;

export interface VacancySession {
  userId: string;
  vacancyText: string;
  analysis: VacancyAnalysis;
  interviewPlan?: InterviewPlan;
  profileSnapshot?: ProfileData;
  createdAt: Timestamp;
  expiresAt: Timestamp;
}

export async function createVacancySession(
  userId: string,
  vacancyText: string
) {
  const cleanedText = vacancyText.trim();

  if (!cleanedText) {
    throw new Error("Vacancy description cannot be empty.");
  }

  if (cleanedText.length > MAX_VACANCY_LENGTH) {
    throw new Error("Vacancy description is too long.");
  }

  const analysis = await analyzeVacancy(cleanedText);

  const now = Date.now();

  const createdAt = Timestamp.fromMillis(now);
  const expiresAt = Timestamp.fromMillis(
    now + VACANCY_SESSION_DURATION
  );

  const sessionRef = adminDb
    .collection("vacancySessions")
    .doc();

  const session: VacancySession = {
    userId,
    vacancyText: cleanedText,
    analysis,
    createdAt,
    expiresAt,
  };

  const activeSessionRef = adminDb
    .collection("activeVacancySessions")
    .doc(userId);
  const batch = adminDb.batch();
  batch.set(sessionRef, session);
  batch.set(activeSessionRef, { sessionId: sessionRef.id });
  await batch.commit();

  return {
    sessionId: sessionRef.id,
    expiresAt: expiresAt.toDate().toISOString(),
    analysis,
  };
}

export async function getActiveVacancySession(
  sessionId: string,
  userId: string
) {
  const sessionRef = adminDb
    .collection("vacancySessions")
    .doc(sessionId);

  const snapshot = await sessionRef.get();

  if (!snapshot.exists) {
    return null;
  }

  const session = snapshot.data() as VacancySession;

  if (session.userId !== userId) {
    return null;
  }

  if (session.expiresAt.toMillis() <= Date.now()) {
    return null;
  }

  return {
    sessionId: snapshot.id,
    userId: session.userId,
    vacancyText: session.vacancyText,
    analysis: session.analysis,
    interviewPlan: session.interviewPlan ?? null,
    profileSnapshot: session.profileSnapshot ?? null,
    expiresAt: session.expiresAt.toDate().toISOString(),
  };
}

export async function getCurrentActiveVacancySession(userId: string) {
  const activeSessionRef = adminDb
    .collection("activeVacancySessions")
    .doc(userId);
  const activeSessionSnapshot = await activeSessionRef.get();
  const activeSessionId = activeSessionSnapshot.data()?.sessionId;

  if (typeof activeSessionId === "string" && activeSessionId) {
    const activeSession = await getActiveVacancySession(
      activeSessionId,
      userId
    );

    if (activeSession) {
      return activeSession;
    }
  }

  const legacySessions = await adminDb
    .collection("vacancySessions")
    .where("userId", "==", userId)
    .get();

  const latestActiveSession = legacySessions.docs
    .filter((document) => {
      const session = document.data() as VacancySession;
      return session.expiresAt.toMillis() > Date.now();
    })
    .sort((left, right) => {
      const leftCreatedAt = (left.data() as VacancySession).createdAt.toMillis();
      const rightCreatedAt = (right.data() as VacancySession).createdAt.toMillis();
      return rightCreatedAt - leftCreatedAt;
    })[0];

  if (!latestActiveSession) {
    return null;
  }

  await activeSessionRef.set({ sessionId: latestActiveSession.id });

  return getActiveVacancySession(latestActiveSession.id, userId);
}

export async function saveInterviewPlanToSession(
  sessionId: string,
  userId: string,
  interviewPlan: InterviewPlan,
  profileSnapshot: ProfileData
) {
  const sessionRef = adminDb
    .collection("vacancySessions")
    .doc(sessionId);

  return adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(sessionRef);

    if (!snapshot.exists) {
      throw new Error("Vacancy session not found.");
    }

    const session = snapshot.data() as VacancySession;

    if (session.userId !== userId) {
      throw new Error("You are not authorised to access this session.");
    }

    if (session.expiresAt.toMillis() <= Date.now()) {
      throw new Error("Vacancy session has expired.");
    }

    if (session.interviewPlan && session.profileSnapshot) {
      return {
        interviewPlan: session.interviewPlan,
        profileSnapshot: session.profileSnapshot,
        alreadySaved: true,
      };
    }

    transaction.update(sessionRef, {
      interviewPlan,
      profileSnapshot,
    });

    return {
      interviewPlan,
      profileSnapshot,
      alreadySaved: false,
    };
  });
}
