
import "server-only";

import { gemini, GEMINI_MODEL } from "./gemini";
import type { VacancyAnalysis } from "./analyze-vacancy";
import type { ProfileData } from "@/lib/firebase/profile";

export type InterviewQuestion = {
  sequence: number;
  question: string;
  competency: string;
  assessmentArea: string;
  questionType: string;
  difficulty: string;
  purpose: string;
  answerGuidance: string;
  evaluationCriteria: string[];
  followUpPrompts: string[];
};

export type InterviewPlan = {
  roleTitle: string;
  organisation: string;
  interviewPurpose: string;
  totalQuestions: number;
  estimatedDurationMinutes: number;
  preparationNotes: string[];
  questions: InterviewQuestion[];
};

const interviewPlanSchema = {
  type: "object",
  properties: {
    roleTitle: { type: "string" },
    organisation: { type: "string" },
    interviewPurpose: { type: "string" },
    totalQuestions: { type: "integer" },
    estimatedDurationMinutes: { type: "integer" },
    preparationNotes: {
      type: "array",
      items: { type: "string" },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          sequence: { type: "integer" },
          question: { type: "string" },
          competency: { type: "string" },
          assessmentArea: { type: "string" },
          questionType: { type: "string" },
          difficulty: { type: "string" },
          purpose: { type: "string" },
          answerGuidance: { type: "string" },
          evaluationCriteria: {
            type: "array",
            items: { type: "string" },
          },
          followUpPrompts: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: [
          "sequence",
          "question",
          "competency",
          "assessmentArea",
          "questionType",
          "difficulty",
          "purpose",
          "answerGuidance",
          "evaluationCriteria",
          "followUpPrompts",
        ],
      },
    },
  },
  required: [
    "roleTitle",
    "organisation",
    "interviewPurpose",
    "totalQuestions",
    "estimatedDurationMinutes",
    "preparationNotes",
    "questions",
  ],
};

function validateInterviewPlan(data: unknown): InterviewPlan {
  if (!data || typeof data !== "object") {
    throw new Error("Gemini returned an invalid interview plan.");
  }

  const plan = data as Record<string, unknown>;

  const stringFields = [
    "roleTitle",
    "organisation",
    "interviewPurpose",
  ];

  for (const field of stringFields) {
    if (typeof plan[field] !== "string") {
      throw new Error(
        `Gemini returned an invalid ${field} field.`
      );
    }
  }

  if (
    !Array.isArray(plan.preparationNotes) ||
    !plan.preparationNotes.every(
      (item) => typeof item === "string"
    )
  ) {
    throw new Error("Invalid interview preparation notes.");
  }

  if (
    typeof plan.totalQuestions !== "number" ||
    !Number.isInteger(plan.totalQuestions) ||
    typeof plan.estimatedDurationMinutes !== "number" ||
    !Number.isInteger(plan.estimatedDurationMinutes) ||
    plan.estimatedDurationMinutes < 1 ||
    !Array.isArray(plan.questions) ||
    plan.totalQuestions !== plan.questions.length ||
    plan.totalQuestions < 2
  ) {
    throw new Error(
      "Gemini returned an invalid interview question count or duration."
    );
  }

  for (const item of plan.questions) {
    if (!item || typeof item !== "object") {
      throw new Error("Invalid interview question.");
    }

    const question = item as Record<string, unknown>;

    const requiredStrings = [
      "question",
      "competency",
      "assessmentArea",
      "questionType",
      "difficulty",
      "purpose",
      "answerGuidance",
    ];

    for (const field of requiredStrings) {
      if (
        typeof question[field] !== "string" ||
        !(question[field] as string).trim()
      ) {
        throw new Error(
          `Invalid interview question field: ${field}.`
        );
      }
    }

    if (
      !Number.isInteger(question.sequence) ||
      !Array.isArray(question.evaluationCriteria) ||
      !question.evaluationCriteria.every(
        (value) => typeof value === "string"
      ) ||
      !Array.isArray(question.followUpPrompts) ||
      !question.followUpPrompts.every(
        (value) => typeof value === "string"
      )
    ) {
      throw new Error(
        "Gemini returned incomplete interview question details."
      );
    }
  }

  const questions = plan.questions as Array<
    Record<string, unknown>
  >;

  const sequences = questions.map(
    (item) => item.sequence
  );

  const uniqueSequences = new Set(sequences);

  if (
    uniqueSequences.size !== questions.length ||
    !sequences.every(
      (sequence) =>
        typeof sequence === "number" &&
        Number.isInteger(sequence) &&
        sequence >= 1 &&
        sequence <= questions.length
    )
  ) {
    throw new Error(
      "Gemini returned invalid interview question sequencing."
    );
  }

  const firstQuestion = plan.questions[0] as Record<
    string,
    unknown
  >;

  if (
    firstQuestion.sequence !== 1 ||
    typeof firstQuestion.question !== "string" ||
    !/\bintroduce yourself\b/i.test(firstQuestion.question)
  ) {
    throw new Error(
      "The first interview question must ask the candidate to introduce themselves."
    );
  }

  return data as InterviewPlan;
}

export async function generateInterviewPlan(
  vacancyAnalysis: VacancyAnalysis,
  profile: ProfileData
): Promise<InterviewPlan> {
  if (!vacancyAnalysis || !profile) {
    throw new Error(
      "Vacancy analysis and candidate profile are required."
    );
  }

  // Include only professional information relevant to the interview.
  // Exclude gender, contact details, address and other private information.
  const candidateContext = {
    professionalSummary: profile.summary,
    education: profile.education.map((entry) => ({
      qualification: entry.qualification,
      institution: entry.institution,
      field: entry.field,
      yearObtained: entry.yearObtained,
    })),
    workExperience: profile.experience.map((entry) => ({
      position: entry.position,
      organization: entry.organization,
      responsibilities: entry.responsibilities,
      currentlyWorking: entry.currentlyWorking,
    })),
    skills: profile.skills,
    awards: profile.awards.map((award) => ({
      title: award.title,
      organization: award.organization,
      description: award.description,
    })),
    professionalMemberships: profile.memberships.map(
      (membership) => ({
        name: membership.name,
        organization: membership.organization,
        details: membership.details,
      })
    ),
  };

  const prompt = `
You are an experienced professional interviewer and
interview assessment specialist.

Your task is to create a personalised interview plan using
the supplied vacancy analysis and candidate profile.

VACANCY ANALYSIS:

${JSON.stringify(vacancyAnalysis, null, 2)}

CANDIDATE PROFESSIONAL PROFILE:

${JSON.stringify(candidateContext, null, 2)}

INTERVIEW PLAN REQUIREMENTS:

MANDATORY INTERVIEW OPENING:

- Always begin with a warm and professional greeting.
- The interviewer must greet the candidate before asking
  the first question.
- Immediately after the greeting, ask the candidate to
  introduce himself or herself.
- The introduction must be the first question in the
  questions array.
- The introduction must count towards totalQuestions.
- Use this opening question:
  "Could you please introduce yourself?"
- Do not generate a separate question before the introduction.
- Do not omit the introduction under any circumstances.

DYNAMIC INTERVIEW LENGTH:

- Determine the appropriate number of interview questions
  based on the actual vacancy.
- Consider position seniority and level of responsibility,
  role complexity, key responsibilities, technical and
  professional competencies, assessment areas and the depth
  of assessment needed.
- Generate enough questions to assess the important
  requirements without unnecessary repetition.
- Do not use a fixed question count or force every vacancy
  into the same interview length.
- Return totalQuestions as the exact number of questions
  generated.
- Return estimatedDurationMinutes as a realistic estimate
  for completing the interview, including candidate responses
  and reasonable follow-up questions.
- Ensure totalQuestions matches the questions array length.

QUESTION SEQUENCE:

Organise questions into a realistic interview sequence.

After the opening introduction, consider relevant areas such as:

- Motivation and understanding of the position.
- Relevant education and qualifications.
- Relevant professional experience.
- Technical and job-specific knowledge.
- Practical skills and demonstrated abilities.
- Problem-solving and decision-making.
- Behavioural competencies.
- Situational judgement.
- Leadership and management where relevant.
- Accountability, integrity and ethics where relevant.
- Adaptability and teamwork where relevant.
- Closing or forward-looking questions.

Adapt the sequence to the actual position.
Do not force irrelevant topics into the interview.

PERSONALISATION:

- Use the candidate's actual education, experience and skills.
- Where relevant, connect questions to their previous roles.
- Explore how transferable skills apply to the vacancy.
- Consider the level of experience required by the position.
- Do not assume the candidate has experience they have not
  listed.
- Do not penalise candidates for information missing from
  their profile.
- Do not invent achievements or qualifications.

QUESTION QUALITY:

- Questions must sound natural when spoken by an interviewer.
- Avoid generic questions that could apply to any position.
- Each question should assess a meaningful competency.
- Avoid asking the same thing in different ways.
- Use a mixture of technical, behavioural and situational
  questions appropriate to the position.
- Ask one question at a time.
- Avoid combining several unrelated questions into one.
- Use clear, direct and conversational language.
- Questions should be appropriate to the candidate's
  expected professional level.
- Do not ask questions whose answers are already explicitly
  provided in the vacancy or candidate profile unless
  clarification or deeper assessment is necessary.

VOICE ASSISTANT REQUIREMENTS:

The actual question field will be read aloud by a voice assistant.

- Return only the question itself in the question field.
- Do not include explanations, headings, labels or commentary
  inside the question field.
- Do not include question numbers in the question text.
- Do not use slashes, asterisks, bullet symbols or emojis.
- Avoid unnecessary special characters.
- Avoid abbreviations that may be difficult to pronounce.
- Use natural spoken English.
- Keep sentence structures clear and easy to follow.
- Do not include instructions to the candidate inside a question.
- Do not use written formatting that could interrupt speech.
- Ensure questions sound appropriate when spoken aloud.
- Do not include multiple questions disguised as one question.

FOLLOW-UP PROMPTS:

- Provide two or three relevant follow-up prompts where
  appropriate.
- Each follow-up must be a standalone natural question.
- Follow-ups must explore the candidate's response rather
  than repeat the original question.
- Follow-ups must remain relevant to the competency being
  assessed.
- Keep follow-ups suitable for voice delivery.
- Do not automatically ask every follow-up prompt.
- Follow-ups do not count towards totalQuestions because
  they are optional and depend on the candidate's answers.

FOR EACH QUESTION PROVIDE:

- sequence: Question order, starting at 1.
- question: The actual question to ask the candidate.
- competency: The competency being assessed.
- assessmentArea: The relevant vacancy assessment area.
- questionType: Technical, behavioural, situational,
  motivational or introductory.
- difficulty: Easy, moderate or challenging.
- purpose: What the question is intended to assess.
- answerGuidance: The important elements of a strong answer.
- evaluationCriteria: Specific criteria for evaluating
  the candidate's response.
- followUpPrompts: Two or three natural follow-up prompts.

PREPARATION NOTES:

Provide a short list of useful areas the candidate should
prepare before starting the interview.

IMPORTANT:

- Use the vacancy as the primary source of job requirements.
- Do not invent mandatory requirements.
- Keep answer guidance and evaluation criteria separate
  from the actual interview questions.
- Do not include model answers that pretend to represent
  the candidate's actual experience.
- Return only the structured JSON requested.
`;

  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: interviewPlanSchema,
    },
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error(
      "Gemini returned an empty interview plan."
    );
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(responseText);
  } catch {
    throw new Error(
      "Gemini returned an invalid interview plan response."
    );
  }

  const plan = validateInterviewPlan(parsed);

  // Ensure questions are presented in their intended sequence.
  plan.questions.sort(
    (a, b) => a.sequence - b.sequence
  );

  return plan;
}
