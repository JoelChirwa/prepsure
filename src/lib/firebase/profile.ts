
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";

import { db } from "./config";

// Profile entry types

export type EducationEntry = {
  id: string;
  qualification: string;
  institution: string;
  field: string;
  yearObtained: string;
};

export type ExperienceEntry = {
  id: string;
  position: string;
  organization: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string[];
};

export type AwardEntry = {
  id: string;
  title: string;
  organization: string;
  year: string;
  description: string;
};

export type LanguageEntry = {
  id: string;
  name: string;
  proficiency: string;
};

export type MembershipEntry = {
  id: string;
  name: string;
  organization: string;
  details: string;
};

// Main profile structure

export type ProfileData = {
  fullName: string;
  gender: string;
  summary: string;
  phoneNumbers: string[];
  email: string;
  location: string;
  address: string;
  linkedin: string;
  website: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: string[];
  awards: AwardEntry[];
  languages: LanguageEntry[];
  memberships: MembershipEntry[];
};

// Profile document stored in Firestore

export type UserProfile = {
  data: ProfileData;
  completionPercentage: number;
  currentStep: number;
  completed: boolean;
  updatedAt?: Timestamp;
};

// Calculate actual profile completion

export function calculateProfileCompletion(data: ProfileData): number {
  const completedSections = [
    // Personal information
    Boolean(data.fullName.trim() || data.gender || data.summary.trim()),

    // Contact details
    Boolean(
      data.phoneNumbers.some((phone) => phone.trim()) ||
      data.email.trim() ||
      data.location.trim() ||
      data.address.trim() ||
      data.linkedin.trim() ||
      data.website.trim()
    ),

    // Education
    data.education.some((entry) =>
      Boolean(
        entry.qualification.trim() ||
        entry.institution.trim() ||
        entry.field.trim() ||
        entry.yearObtained.trim()
      )
    ),

    // Work experience
    data.experience.some((entry) =>
      Boolean(
        entry.position.trim() ||
        entry.organization.trim() ||
        entry.startDate.trim() ||
        entry.endDate.trim() ||
        entry.responsibilities.some((item) => item.trim())
      )
    ),

    // Skills
    data.skills.some((skill) => skill.trim()),

    // Awards and achievements
    data.awards.some((award) =>
      Boolean(
        award.title.trim() ||
        award.organization.trim() ||
        award.year.trim() ||
        award.description.trim()
      )
    ),

    // Additional information
    data.languages.some((language) =>
      Boolean(language.name.trim() || language.proficiency.trim())
    ) ||
      data.memberships.some((membership) =>
        Boolean(
          membership.name.trim() ||
          membership.organization.trim() ||
          membership.details.trim()
        )
      ),
  ];

  const completedCount = completedSections.filter(Boolean).length;

  return Math.round((completedCount / completedSections.length) * 100);
}

// Get a user's profile

export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const profileRef = doc(db, "profiles", userId);
  const profileSnapshot = await getDoc(profileRef);

  if (!profileSnapshot.exists()) {
    return null;
  }

  return profileSnapshot.data() as UserProfile;
}

// Save or update a user's profile or draft

export async function saveUserProfile(
  userId: string,
  data: ProfileData,
  completionPercentage: number,
  currentStep: number,
  completed = false
): Promise<void> {
  const profileRef = doc(db, "profiles", userId);

  await setDoc(
    profileRef,
    {
      data,
      completionPercentage,
      currentStep,
      completed,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
