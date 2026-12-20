
import "server-only";

import { gemini, GEMINI_MODEL } from "./gemini";

export type VacancyAnalysis = {
  jobTitle: string;
  organisation: string;
  jobSummary: string;
  responsibilities: string[];
  qualifications: string[];
  experienceRequirements: string[];
  technicalSkills: string[];
  professionalCompetencies: string[];
  interviewAssessmentAreas: string[];
};

const vacancyAnalysisSchema = {
  type: "object",
  properties: {
    jobTitle: { type: "string" },
    organisation: { type: "string" },
    jobSummary: { type: "string" },
    responsibilities: {
      type: "array",
      items: { type: "string" },
    },
    qualifications: {
      type: "array",
      items: { type: "string" },
    },
    experienceRequirements: {
      type: "array",
      items: { type: "string" },
    },
    technicalSkills: {
      type: "array",
      items: { type: "string" },
    },
    professionalCompetencies: {
      type: "array",
      items: { type: "string" },
    },
    interviewAssessmentAreas: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "jobTitle",
    "organisation",
    "jobSummary",
    "responsibilities",
    "qualifications",
    "experienceRequirements",
    "technicalSkills",
    "professionalCompetencies",
    "interviewAssessmentAreas",
  ],
};

function validateVacancyAnalysis(
  data: unknown
): VacancyAnalysis {
  if (!data || typeof data !== "object") {
    throw new Error("Gemini returned an invalid analysis.");
  }

  const analysis = data as Record<string, unknown>;

  const stringFields = [
    "jobTitle",
    "organisation",
    "jobSummary",
  ];

  const arrayFields = [
    "responsibilities",
    "qualifications",
    "experienceRequirements",
    "technicalSkills",
    "professionalCompetencies",
    "interviewAssessmentAreas",
  ];

  for (const field of stringFields) {
    if (typeof analysis[field] !== "string") {
      throw new Error(
        `Gemini returned an invalid ${field} field.`
      );
    }
  }

  for (const field of arrayFields) {
    if (
      !Array.isArray(analysis[field]) ||
      !(analysis[field] as unknown[]).every(
        (item) => typeof item === "string"
      )
    ) {
      throw new Error(
        `Gemini returned an invalid ${field} field.`
      );
    }
  }

  return data as VacancyAnalysis;
}

export async function analyzeVacancy(
  vacancyText: string
): Promise<VacancyAnalysis> {
  const cleanedText = vacancyText.trim();

  if (!cleanedText) {
    throw new Error("Vacancy description cannot be empty.");
  }

  if (cleanedText.length > 50000) {
    throw new Error("Vacancy description is too long.");
  }

  const prompt = `
You are an expert recruitment and job analysis specialist.

Analyse the vacancy description provided below.

Extract the information accurately and prepare a structured
analysis for an interview preparation platform.

INSTRUCTIONS:

1. Identify the job title and organisation where available.
2. Summarise the purpose of the position.
3. Extract the main responsibilities.
4. Identify required qualifications.
5. Identify required experience.
6. Extract technical and job-specific skills.
7. Identify professional and behavioural competencies.
8. Identify the main areas that an interview panel would
   reasonably assess for this position.

IMPORTANT RULES:

- Use only information supported by the vacancy.
- Do not invent qualifications, responsibilities or requirements.
- Do not treat preferred requirements as mandatory.
- Where information is missing, return an empty string or
  empty array as appropriate.
- Keep each list item clear and specific.
- Avoid duplicating the same requirement across categories.
- Interview assessment areas may include reasonable
  competency areas inferred from the stated responsibilities,
  but must remain relevant to the vacancy.

VACANCY DESCRIPTION:

${cleanedText}
`;

  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: vacancyAnalysisSchema,
    },
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty analysis.");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(responseText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  return validateVacancyAnalysis(parsed);
}
