"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Textarea } from "@/components/ui/textarea";

import { useAuth } from "@/providers/auth-provider";

import {
  calculateProfileCompletion,
  getUserProfile,
  saveUserProfile,
  type ProfileData,
} from "@/lib/firebase/profile";

const STEPS = [
  "Personal Information",
  "Contact Details",
  "Education",
  "Work Experience",
  "Skills",
  "Awards and Achievements",
  "Additional Information",
] as const;

const MALAWI_EDUCATION_LEVELS = [
  { value: "PSLCE", label: "Primary School Leaving Certificate of Education (PSLCE)" },
  { value: "JCE", label: "Junior Certificate of Education (JCE)" },
  { value: "MSCE", label: "Malawi School Certificate of Education (MSCE)" },
  { value: "TEVET Certificate", label: "TEVET Certificate" },
  { value: "Certificate", label: "Certificate" },
  { value: "Diploma", label: "Diploma" },
  { value: "Advanced Diploma", label: "Advanced Diploma" },
  { value: "Bachelor's Degree", label: "Bachelor's Degree" },
  { value: "Postgraduate Diploma", label: "Postgraduate Diploma" },
  { value: "Master's Degree", label: "Master's Degree" },
  { value: "Doctorate", label: "Doctorate (PhD)" },
] as const;

const MALAWI_DISTRICT_REGIONS = [
  {
    name: "Northern Region",
    districts: ["Chitipa", "Karonga", "Likoma", "Mzimba", "Nkhata Bay", "Rumphi"],
  },
  {
    name: "Central Region",
    districts: [
      "Dedza",
      "Dowa",
      "Kasungu",
      "Lilongwe",
      "Mchinji",
      "Nkhotakota",
      "Ntcheu",
      "Ntchisi",
      "Salima",
    ],
  },
  {
    name: "Southern Region",
    districts: [
      "Balaka",
      "Blantyre",
      "Chikwawa",
      "Chiradzulu",
      "Machinga",
      "Mangochi",
      "Mulanje",
      "Mwanza",
      "Neno",
      "Nsanje",
      "Phalombe",
      "Thyolo",
      "Zomba",
    ],
  },
] as const;

function isMalawiDistrict(value: string): boolean {
  return MALAWI_DISTRICT_REGIONS.some((region) =>
    region.districts.some((district) => district === value)
  );
}

type StoredProfile = {
  currentStep: number;
  completed: boolean;
  completionPercentage: number;
  data: ProfileData;
};

type PageMode = "empty" | "resume" | "wizard" | "review" | "profile";

function createEmptyProfile(
  fullName = "",
  email = ""
): ProfileData {
  return {
    fullName,
    gender: "",
    summary: "",
    phoneNumbers: [""],
    email,
    location: "",
    address: "",
    linkedin: "",
    website: "",
    education: [],
    experience: [],
    skills: [""],
    awards: [],
    languages: [],
    memberships: [],
  };
}

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function normalizeResponsibilities(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeEducationLevel(value: string): string {
  if (/\bJCE\b/i.test(value)) return "JCE";
  if (/\bMSCE\b/i.test(value)) return "MSCE";
  return value;
}

function requiresFieldOfStudy(level: string): boolean {
  return !/\b(JCE|MSCE)\b/i.test(level);
}

function normalizeProfileData(data: ProfileData): ProfileData {
  const emptyProfile = createEmptyProfile();

  return {
    ...emptyProfile,
    ...data,
    gender: data.gender === "Male" || data.gender === "Female" ? data.gender : "",
    phoneNumbers: Array.isArray(data.phoneNumbers)
      ? data.phoneNumbers.filter((phone) => typeof phone === "string")
      : emptyProfile.phoneNumbers,
    education: Array.isArray(data.education)
      ? data.education.map((entry) => ({
          ...entry,
          id: entry.id || createId(),
          qualification: normalizeEducationLevel(entry.qualification ?? ""),
        }))
      : emptyProfile.education,
    experience: Array.isArray(data.experience)
      ? data.experience.map((entry) => ({
          ...entry,
          id: entry.id || createId(),
          responsibilities: normalizeResponsibilities(entry.responsibilities),
        }))
      : emptyProfile.experience,
    skills: Array.isArray(data.skills)
      ? data.skills.filter((skill) => typeof skill === "string")
      : emptyProfile.skills,
    awards: Array.isArray(data.awards)
      ? data.awards.map((entry) => ({ ...entry, id: entry.id || createId() }))
      : emptyProfile.awards,
    languages: Array.isArray(data.languages)
      ? data.languages.map((entry) => ({ ...entry, id: entry.id || createId() }))
      : emptyProfile.languages,
    memberships: Array.isArray(data.memberships)
      ? data.memberships.map((entry) => ({ ...entry, id: entry.id || createId() }))
      : emptyProfile.memberships,
  };
}

function ProfileInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  description,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  description?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
        {required && <span className="ml-1 text-[#B85C38]">*</span>}
      </Label>
      {description && <p className="text-xs text-slate-500">{description}</p>}
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-xl border-slate-200 bg-white focus-visible:ring-[#B85C38]"
      />
    </div>
  );
}

function ProfileTextarea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </Label>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="resize-y rounded-xl border-slate-200 bg-white focus-visible:ring-[#B85C38]"
      />
    </div>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
    >
      Remove
    </button>
  );
}

function AddButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-xl border border-[#B85C38]/30 px-4 py-2.5 text-sm font-semibold text-[#9F482C] transition hover:bg-[#B85C38]/5"
    >
      <span aria-hidden="true" className="text-lg leading-none">
        +
      </span>
      {children}
    </button>
  );
}

function CvUploadPrompt({ compact = false }: { compact?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  function onFileSelected(file?: File) {
    if (!file) return;
    const validExtension = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!validExtension) {
      setMessage("Choose a PDF, DOC, or DOCX file.");
      return;
    }
    setMessage(
      "CV autofill is not connected in this UI preview. The file was not uploaded or saved.",
    );
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div
      className={`rounded-2xl border border-dashed border-[#B85C38]/40 bg-[#B85C38]/[0.035] ${
        compact ? "p-4" : "p-6"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="sr-only"
        aria-label="Choose a CV file"
        onChange={(event) => onFileSelected(event.target.files?.[0])}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-slate-900">Have a CV?</p>
          <p className="mt-1 text-sm text-slate-500">
            CV autofill will be available when document processing is connected.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          className="shrink-0 rounded-xl border-[#B85C38]/40 text-[#9F482C] hover:bg-[#B85C38]/5"
        >
          Choose a CV
        </Button>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Your CV is not uploaded or stored in this UI preview. You can enter your information manually.
      </p>
      {message && (
        <p role="status" className="mt-3 text-sm font-medium text-[#9F482C]">
          {message}
        </p>
      )}
    </div>
  );
}

function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-slate-100 py-5 first:border-0 first:pt-0">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
        {title}
      </h3>
      {children}
    </section>
  );
}

function valueOrEmpty(value: string) {
  return value.trim() || "Not added yet";
}

function ProfilePreview({ data }: { data: ProfileData }) {
  const contacts = [
    ...data.phoneNumbers.filter((phone) => phone.trim()),
    data.email,
    data.location,
    data.linkedin,
    data.website,
  ].filter(Boolean);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
      <header className="border-b border-slate-100 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B85C38]">
          PrepSure Profile
        </p>
        <h2 className="mt-2 break-words text-3xl font-bold tracking-tight text-slate-900">
          {valueOrEmpty(data.fullName)}
        </h2>
        {contacts.length > 0 && (
          <p className="mt-3 break-words text-sm leading-6 text-slate-500">
            {contacts.join(" · ")}
          </p>
        )}
      </header>

      <div className="divide-y divide-slate-100">
        <PreviewSection title="Personal Information">
          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
            {valueOrEmpty(data.summary)}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Gender: {valueOrEmpty(data.gender)}
          </p>
        </PreviewSection>

        <PreviewSection title="Contact Details">
          <div className="space-y-1 text-sm text-slate-700">
            <p>Phone: {valueOrEmpty(data.phoneNumbers.filter(Boolean).join(", "))}</p>
            <p>Email: {valueOrEmpty(data.email)}</p>
            <p>District: {valueOrEmpty(data.location)}</p>
            <p>Address: {valueOrEmpty(data.address)}</p>
            <p>LinkedIn: {valueOrEmpty(data.linkedin)}</p>
            <p>Website: {valueOrEmpty(data.website)}</p>
          </div>
        </PreviewSection>

        <PreviewSection title="Education">
          {data.education.length ? (
            <div className="space-y-4">
              {data.education.map((entry) => (
                <div key={entry.id}>
                  <p className="font-semibold text-slate-900">
                    {valueOrEmpty(entry.qualification)}
                  </p>
                  <p className="text-sm text-slate-600">
                    {[
                      entry.institution,
                      requiresFieldOfStudy(entry.qualification) ? entry.field : "",
                      entry.yearObtained,
                    ]
                      .filter(Boolean)
                      .join(" · ") ||
                      "Details not added"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No education added yet.</p>
          )}
        </PreviewSection>

        <PreviewSection title="Work Experience">
          {data.experience.length ? (
            <div className="space-y-5">
              {data.experience.map((entry) => (
                <div key={entry.id}>
                  <p className="font-semibold text-slate-900">
                    {valueOrEmpty(entry.position)}
                  </p>
                  <p className="text-sm text-slate-600">
                    {[entry.organization, entry.startDate, entry.currentlyWorking ? "Present" : entry.endDate]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {entry.responsibilities.filter((duty) => duty.trim()).length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
                      {entry.responsibilities
                        .filter((duty) => duty.trim())
                        .map((duty, dutyIndex) => (
                          <li key={`${entry.id}-duty-${dutyIndex}`}>{duty}</li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No work experience added yet.</p>
          )}
        </PreviewSection>

        <PreviewSection title="Skills">
          <p className="text-sm leading-6 text-slate-700">
            {data.skills.filter((skill) => skill.trim()).join(" · ") || "No skills added yet."}
          </p>
        </PreviewSection>

        <PreviewSection title="Awards and Achievements">
          {data.awards.length ? (
            <div className="space-y-4">
              {data.awards.map((award) => (
                <div key={award.id}>
                  <p className="font-semibold text-slate-900">{valueOrEmpty(award.title)}</p>
                  <p className="text-sm text-slate-600">
                    {[award.organization, award.year].filter(Boolean).join(" · ")}
                  </p>
                  {award.description && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                      {award.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No awards added yet.</p>
          )}
        </PreviewSection>

        <PreviewSection title="Additional Information">
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-slate-800">Languages</p>
              <p className="text-sm text-slate-600">
                {data.languages
                  .map((language) =>
                    [language.name, language.proficiency].filter(Boolean).join(" — "),
                  )
                  .filter(Boolean)
                  .join(" · ") || "No languages added yet."}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Professional memberships</p>
              {data.memberships.length ? (
                <ul className="mt-1 space-y-1 text-sm text-slate-600">
                  {data.memberships.map((membership) => (
                    <li key={membership.id}>
                      {[membership.name, membership.organization, membership.details]
                        .filter(Boolean)
                        .join(" · ")}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-600">None added yet.</p>
              )}
            </div>
          </div>
        </PreviewSection>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<StoredProfile | null>(null);
  const [modeOverride, setModeOverride] = useState<PageMode | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const saveTimerRef = useRef<number | null>(null);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const saveRevisionRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const mode =
    modeOverride ??
    (profile ? (profile.completed ? "profile" : "resume") : "empty");

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;
    getUserProfile(user.uid)
      .then((savedProfile) => {
        if (!active) return;
        const loadedProfile = savedProfile
          ? {
              data: normalizeProfileData(savedProfile.data),
              completionPercentage: savedProfile.completionPercentage,
              currentStep: Math.max(
                0,
                Math.min(STEPS.length - 1, savedProfile.currentStep),
              ),
              completed: savedProfile.completed,
            }
          : null;
        setProfile(loadedProfile);
        setModeOverride(null);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? `Unable to load your profile: ${error.message}`
            : "Unable to load your profile. Please try again.",
        );
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, loadAttempt]);

  async function saveToFirestore(
    nextProfile: StoredProfile,
    revision: number,
  ): Promise<boolean> {
    if (!user) {
      if (revision === saveRevisionRef.current) {
        setSaveError("Your account is not available. Please sign in again to save.");
      }
      return false;
    }

    const operation = saveQueueRef.current.then(() =>
      saveUserProfile(
        user.uid,
        nextProfile.data,
        calculateProfileCompletion(nextProfile.data),
        nextProfile.currentStep,
        nextProfile.completed,
      ),
    );
    saveQueueRef.current = operation.catch(() => undefined);

    try {
      await operation;
      if (mountedRef.current && revision === saveRevisionRef.current) {
        setSaveError(null);
      }
      return true;
    } catch (error) {
      if (mountedRef.current && revision === saveRevisionRef.current) {
        setSaveError(
          error instanceof Error
            ? `Unable to save your profile: ${error.message}`
            : "Unable to save your profile. Please try again.",
        );
      }
      return false;
    }
  }

  function persist(nextProfile: StoredProfile) {
    const profileToSave = {
      ...nextProfile,
      completionPercentage: calculateProfileCompletion(nextProfile.data),
    };
    setProfile(profileToSave);

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    const revision = ++saveRevisionRef.current;
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      void saveToFirestore(profileToSave, revision);
    }, 600);
  }

  async function flushProfile(nextProfile: StoredProfile): Promise<boolean> {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const revision = ++saveRevisionRef.current;
    return saveToFirestore(
      {
        ...nextProfile,
        completionPercentage: calculateProfileCompletion(nextProfile.data),
      },
      revision,
    );
  }

  function updateData(updater: (current: ProfileData) => ProfileData) {
    const current = profile ?? {
      currentStep: 0,
      completed: false,
      completionPercentage: 0,
      data: createEmptyProfile(),
    };
    persist({ ...current, completed: false, data: updater(current.data) });
  }

  function updateStep(step: number) {
    if (!profile) return;
    persist({
      ...profile,
      currentStep: Math.max(0, Math.min(STEPS.length - 1, step)),
      completed: false,
    });
  }

  function startProfile() {
    const nextProfile = profile ?? {
      currentStep: 0,
      completed: false,
      completionPercentage: 0,
      data: createEmptyProfile(user?.displayName ?? "", user?.email ?? ""),
    };
    persist({ ...nextProfile, currentStep: 0, completed: false });
    setModeOverride("wizard");
  }

  async function saveProfile() {
    if (!profile || isSaving) return;
    setIsSaving(true);
    try {
      const nextProfile = { ...profile, completed: true };
      persist(nextProfile);
      if (await flushProfile(nextProfile)) setModeOverride("profile");
    } finally {
      if (mountedRef.current) setIsSaving(false);
    }
  }

  async function exitWizard() {
    if (isSaving) return;
    setIsSaving(true);
    try {
      if (profile && !(await flushProfile(profile))) return;
      setModeOverride("resume");
    } finally {
      if (mountedRef.current) setIsSaving(false);
    }
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {profileLoading ? (
          <div className="flex flex-col items-center gap-4 py-16">
            <LoadingSpinner label="Loading your profile" />
            <p className="text-center text-sm text-slate-500">
              Loading your profile...
            </p>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-6 text-center"
          >
            <p className="text-sm text-rose-700">{loadError}</p>
            <Button
              type="button"
              onClick={() => {
                setLoadError(null);
                setProfileLoading(true);
                setLoadAttempt((attempt) => attempt + 1);
              }}
              className="mt-5 rounded-xl bg-[#B85C38] text-white hover:bg-[#9F482C]"
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            {mode === "empty" && (
              <EmptyProfile onStart={startProfile} storageError={saveError} />
            )}

            {mode === "resume" && profile && (
              <ResumeProfile
                profile={profile}
                onResume={() => setModeOverride("wizard")}
                onRestart={startProfile}
                storageError={saveError}
              />
            )}

            {mode === "wizard" && profile && (
              <ProfileWizard
                profile={profile}
                storageError={saveError}
                isSaving={isSaving}
                onUpdateData={updateData}
                onUpdateStep={updateStep}
                onExit={exitWizard}
                onReview={() => setModeOverride("review")}
              />
            )}

            {mode === "review" && profile && (
              <ReviewProfile
                data={profile.data}
                storageError={saveError}
                isSaving={isSaving}
                onBack={() => {
                  updateStep(STEPS.length - 1);
                  setModeOverride("wizard");
                }}
                onSave={saveProfile}
              />
            )}

            {mode === "profile" && profile && (
              <SavedProfile
                data={profile.data}
                storageError={saveError}
                onEdit={startProfile}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}

function StorageNotice({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
    >
      {error}
    </p>
  );
}

function EmptyProfile({
  onStart,
  storageError,
}: {
  onStart: () => void;
  storageError: string | null;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <StorageNotice error={storageError} />
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-12 sm:py-14">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B85C38]/10 text-[#A34D30]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-8 w-8"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15.5V4m0 0L8 8m4-4 4 4M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4"
            />
          </svg>
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Create your profile
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-600">
          Build a complete professional profile, one step at a time. You can save your progress
          and come back whenever you’re ready.
        </p>
        <Button
          type="button"
          onClick={onStart}
          className="mt-7 min-h-12 rounded-xl bg-[#B85C38] px-7 text-base font-semibold text-white hover:bg-[#9F482C]"
        >
          Complete Profile
        </Button>
        <div className="mx-auto mt-8 max-w-xl text-left">
          <CvUploadPrompt />
        </div>
        <p className="mx-auto mt-5 max-w-xl text-center text-sm text-slate-500">
          Your CV is not uploaded or stored. You can add your information manually for now.
        </p>
      </div>
    </div>
  );
}

function ResumeProfile({
  profile,
  onResume,
  onRestart,
  storageError,
}: {
  profile: StoredProfile;
  onResume: () => void;
  onRestart: () => void;
  storageError: string | null;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <StorageNotice error={storageError} />
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
          Profile in progress
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Pick up where you left off
        </h1>
        <p className="mt-3 text-slate-600">
          Your draft is saved to your account at Step {profile.currentStep + 1} of {STEPS.length}:{" "}
          <span className="font-semibold text-slate-800">
            {STEPS[profile.currentStep]}
          </span>
          .
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={onResume}
            className="min-h-11 rounded-xl bg-[#B85C38] px-6 text-white hover:bg-[#9F482C]"
          >
            Resume Profile
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onRestart}
            className="min-h-11 rounded-xl border-slate-300 px-6"
          >
            Start from the first step
          </Button>
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-500">
          Progress is saved to your account. Account name syncing and CV autofill are not connected
          yet.
        </p>
      </div>
    </div>
  );
}

function ProfileWizard({
  profile,
  storageError,
  isSaving,
  onUpdateData,
  onUpdateStep,
  onExit,
  onReview,
}: {
  profile: StoredProfile;
  storageError: string | null;
  isSaving: boolean;
  onUpdateData: (updater: (current: ProfileData) => ProfileData) => void;
  onUpdateStep: (step: number) => void;
  onExit: () => void;
  onReview: () => void;
}) {
  const { data, currentStep: step } = profile;
  const isFinalStep = step === STEPS.length - 1;

  function continueStep() {
    if (isFinalStep) {
      onReview();
      return;
    }
    onUpdateStep(step + 1);
  }

  function skipStep() {
    if (isFinalStep) {
      onReview();
      return;
    }
    onUpdateStep(step + 1);
  }

  function updateField<K extends keyof ProfileData>(key: K, value: ProfileData[K]) {
    onUpdateData((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-5xl">
      <StorageNotice error={storageError} />
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
            Step {step + 1} of {STEPS.length}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {STEPS[step]}
          </h1>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onExit}
          className="rounded-xl border-slate-300"
        >
          {isSaving ? "Saving..." : "Save & exit"}
        </Button>
      </div>

      <div className="mb-7 rounded-2xl border border-[#B85C38]/15 bg-white p-4 sm:p-5">
        <div
          role="progressbar"
          aria-label={`Profile setup progress: step ${step + 1} of ${STEPS.length}`}
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          className="h-1.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-[#B85C38] transition-all"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Progress is saved to your account. Account name syncing and CV autofill are not connected
          yet.
        </p>
      </div>

      <div className="mb-6">
        <p className="text-slate-600">
          {step === 0 && "Let’s start with the basic information about you."}
          {step === 1 && "Add the best ways for employers to get in touch."}
          {step === 2 && "Add your education and qualifications."}
          {step === 3 && "Tell us about your roles and responsibilities."}
          {step === 4 && "Highlight the skills you bring to a role."}
          {step === 5 && "Include awards, recognition, and accomplishments."}
          {step === 6 && "Add languages and professional memberships."}
        </p>
      </div>

      {step === 0 && (
        <div className="space-y-5">
          <SectionCard title="Personal details">
            <div className="space-y-5">
              <ProfileInput
                id="profile-full-name"
                label="Full Name"
                value={data.fullName}
                onChange={(value) => updateField("fullName", value)}
                placeholder="Your full name"
                required
              />
              <div className="space-y-2">
                <Label htmlFor="profile-gender" className="text-sm font-semibold text-slate-800">
                  Gender
                </Label>
                <select
                  id="profile-gender"
                  value={data.gender}
                  onChange={(event) => updateField("gender", event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#B85C38] focus:ring-2 focus:ring-[#B85C38]/15"
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <ProfileTextarea
                id="profile-summary"
                label="Professional Summary"
                value={data.summary}
                onChange={(value) => updateField("summary", value)}
                placeholder="Briefly introduce your professional background, experience, and strengths..."
                rows={5}
              />
            </div>
          </SectionCard>
          <CvUploadPrompt compact />
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <SectionCard title="Contact details" description="You can add more than one phone number.">
            <div className="space-y-5">
              <div className="space-y-3">
                {data.phoneNumbers.map((phone, index) => (
                  <div key={`phone-${index}`} className="flex items-end gap-2">
                    <div className="min-w-0 flex-1">
                      <ProfileInput
                        id={`profile-phone-${index}`}
                        label={`Phone number${data.phoneNumbers.length > 1 ? ` ${index + 1}` : ""}`}
                        type="tel"
                        value={phone}
                        onChange={(value) =>
                          updateField(
                            "phoneNumbers",
                            data.phoneNumbers.map((item, itemIndex) =>
                              itemIndex === index ? value : item,
                            ),
                          )
                        }
                        placeholder="+265 ..."
                      />
                    </div>
                    {data.phoneNumbers.length > 1 && (
                      <RemoveButton
                        onClick={() =>
                          updateField(
                            "phoneNumbers",
                            data.phoneNumbers.filter((_, itemIndex) => itemIndex !== index),
                          )
                        }
                      />
                    )}
                  </div>
                ))}
                <AddButton
                  onClick={() => updateField("phoneNumbers", [...data.phoneNumbers, ""])}
                >
                  Add phone number
                </AddButton>
              </div>
              <ProfileInput
                id="profile-email"
                label="Email"
                type="email"
                value={data.email}
                onChange={(value) => updateField("email", value)}
                placeholder="you@example.com"
              />
              <div className="space-y-2">
                <Label
                  htmlFor="profile-location"
                  className="text-sm font-semibold text-slate-800"
                >
                  District
                </Label>
                <select
                  id="profile-location"
                  value={data.location}
                  onChange={(event) =>
                    updateField("location", event.target.value)
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#B85C38] focus:ring-2 focus:ring-[#B85C38]/20"
                >
                  <option value="">Select a district</option>
                  {data.location && !isMalawiDistrict(data.location) && (
                    <option value={data.location}>
                      {data.location} (current value)
                    </option>
                  )}
                  {MALAWI_DISTRICT_REGIONS.map((region) => (
                    <optgroup key={region.name} label={region.name}>
                      {region.districts.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <ProfileInput
                id="profile-address"
                label="Physical Address"
                value={data.address}
                onChange={(value) => updateField("address", value)}
                placeholder="Street address"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileInput
                  id="profile-linkedin"
                  label="LinkedIn"
                  value={data.linkedin}
                  onChange={(value) => updateField("linkedin", value)}
                  placeholder="https://linkedin.com/in/..."
                />
                <ProfileInput
                  id="profile-website"
                  label="Website"
                  value={data.website}
                  onChange={(value) => updateField("website", value)}
                  placeholder="https://..."
                />
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          {data.education.map((entry, index) => (
            <SectionCard
              key={entry.id}
              title={`Education ${index + 1}`}
              description="Choose an education level, institution, and year obtained."
            >
              <div className="mb-4 flex justify-end">
                <RemoveButton
                  onClick={() =>
                    updateField(
                      "education",
                      data.education.filter((item) => item.id !== entry.id),
                    )
                  }
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor={`education-qualification-${entry.id}`}
                    className="text-sm font-semibold text-slate-800"
                  >
                    Education Level
                  </Label>
                  <select
                    id={`education-qualification-${entry.id}`}
                    value={entry.qualification}
                    onChange={(event) =>
                      updateField(
                        "education",
                        data.education.map((item) =>
                          item.id === entry.id
                            ? {
                                ...item,
                                qualification: event.target.value,
                                field: requiresFieldOfStudy(event.target.value)
                                  ? item.field
                                  : "",
                              }
                            : item,
                        ),
                      )
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#B85C38] focus:ring-2 focus:ring-[#B85C38]/15"
                  >
                    <option value="">Select education level</option>
                    {!MALAWI_EDUCATION_LEVELS.some(
                      (level) => level.value === entry.qualification,
                    ) &&
                      entry.qualification && (
                        <option value={entry.qualification}>{entry.qualification}</option>
                      )}
                    {MALAWI_EDUCATION_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
                <ProfileInput
                  id={`education-institution-${entry.id}`}
                  label="Institution"
                  value={entry.institution}
                  onChange={(value) =>
                    updateField(
                      "education",
                      data.education.map((item) =>
                        item.id === entry.id ? { ...item, institution: value } : item,
                      ),
                    )
                  }
                  placeholder="University or college"
                />
                {requiresFieldOfStudy(entry.qualification) && (
                  <ProfileInput
                    id={`education-field-${entry.id}`}
                    label="Field of Study"
                    value={entry.field}
                    onChange={(value) =>
                      updateField(
                        "education",
                        data.education.map((item) =>
                          item.id === entry.id ? { ...item, field: value } : item,
                        ),
                      )
                    }
                    placeholder="Computer Science"
                  />
                )}
                <ProfileInput
                  id={`education-year-${entry.id}`}
                  label="Year Obtained"
                  type="number"
                  value={entry.yearObtained}
                  onChange={(value) =>
                    updateField(
                      "education",
                      data.education.map((item) =>
                        item.id === entry.id ? { ...item, yearObtained: value } : item,
                      ),
                    )
                  }
                  placeholder="2024"
                />
              </div>
            </SectionCard>
          ))}
          <AddButton
            onClick={() =>
              updateField("education", [
                ...data.education,
                {
                  id: createId(),
                  qualification: "",
                  institution: "",
                  field: "",
                  yearObtained: "",
                },
              ])
            }
          >
            Add education
          </AddButton>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          {data.experience.map((entry, index) => (
            <SectionCard key={entry.id} title={`Work experience ${index + 1}`}>
              <div className="mb-4 flex justify-end">
                <RemoveButton
                  onClick={() =>
                    updateField(
                      "experience",
                      data.experience.filter((item) => item.id !== entry.id),
                    )
                  }
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileInput
                  id={`experience-position-${entry.id}`}
                  label="Position"
                  value={entry.position}
                  onChange={(value) =>
                    updateField(
                      "experience",
                      data.experience.map((item) =>
                        item.id === entry.id ? { ...item, position: value } : item,
                      ),
                    )
                  }
                  placeholder="Product Designer"
                />
                <ProfileInput
                  id={`experience-organization-${entry.id}`}
                  label="Organisation"
                  value={entry.organization}
                  onChange={(value) =>
                    updateField(
                      "experience",
                      data.experience.map((item) =>
                        item.id === entry.id ? { ...item, organization: value } : item,
                      ),
                    )
                  }
                  placeholder="Company name"
                />
                <ProfileInput
                  id={`experience-start-${entry.id}`}
                  label="Start Month"
                  type="month"
                  value={entry.startDate}
                  onChange={(value) =>
                    updateField(
                      "experience",
                      data.experience.map((item) =>
                        item.id === entry.id ? { ...item, startDate: value } : item,
                      ),
                    )
                  }
                />
                <ProfileInput
                  id={`experience-end-${entry.id}`}
                  label="End Month"
                  type="month"
                  value={entry.endDate}
                  onChange={(value) =>
                    updateField(
                      "experience",
                      data.experience.map((item) =>
                        item.id === entry.id ? { ...item, endDate: value } : item,
                      ),
                    )
                  }
                  description="Leave blank if you currently work here."
                />
              </div>
              <label className="mt-5 flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={entry.currentlyWorking}
                  onChange={(event) =>
                    updateField(
                      "experience",
                      data.experience.map((item) =>
                        item.id === entry.id
                          ? {
                              ...item,
                              currentlyWorking: event.target.checked,
                              endDate: event.target.checked ? "" : item.endDate,
                            }
                          : item,
                      ),
                    )
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#B85C38]"
                />
                I currently work here
              </label>
              <details className="group mt-5 rounded-xl border border-slate-200 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-slate-800">
                  Duties and Responsibilities
                </summary>
                <div className="mt-4 space-y-4">
                  {entry.responsibilities.map((duty, dutyIndex) => (
                    <div
                      key={`${entry.id}-duty-${dutyIndex}`}
                      className="flex items-end gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <ProfileTextarea
                          id={`experience-duty-${entry.id}-${dutyIndex}`}
                          label={`Responsibility ${dutyIndex + 1}`}
                          value={duty}
                          onChange={(value) =>
                            updateField(
                              "experience",
                              data.experience.map((item) =>
                                item.id === entry.id
                                  ? {
                                      ...item,
                                      responsibilities: item.responsibilities.map(
                                        (currentDuty, currentIndex) =>
                                          currentIndex === dutyIndex ? value : currentDuty,
                                      ),
                                    }
                                  : item,
                              ),
                            )
                          }
                          placeholder="Describe one responsibility or achievement..."
                          rows={2}
                        />
                      </div>
                      <RemoveButton
                        onClick={() =>
                          updateField(
                            "experience",
                            data.experience.map((item) =>
                              item.id === entry.id
                                ? {
                                    ...item,
                                    responsibilities: item.responsibilities.filter(
                                      (_, currentIndex) => currentIndex !== dutyIndex,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                      />
                    </div>
                  ))}
                  <AddButton
                    onClick={() =>
                      updateField(
                        "experience",
                        data.experience.map((item) =>
                          item.id === entry.id
                            ? {
                                ...item,
                                responsibilities: [...item.responsibilities, ""],
                              }
                            : item,
                        ),
                      )
                    }
                  >
                    Add new line
                  </AddButton>
                </div>
              </details>
            </SectionCard>
          ))}
          <AddButton
            onClick={() =>
              updateField("experience", [
                ...data.experience,
                {
                  id: createId(),
                  position: "",
                  organization: "",
                  startDate: "",
                  endDate: "",
                  currentlyWorking: false,
                  responsibilities: [],
                },
              ])
            }
          >
            Add work experience
          </AddButton>
        </div>
      )}

      {step === 4 && (
        <SectionCard title="Skills" description="Add each skill as an individual item.">
          <div className="space-y-3">
            {data.skills.map((skill, index) => (
              <div key={`skill-${index}`} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <ProfileInput
                    id={`profile-skill-${index}`}
                    label={`Skill ${index + 1}`}
                    value={skill}
                    onChange={(value) =>
                      updateField(
                        "skills",
                        data.skills.map((item, itemIndex) =>
                          itemIndex === index ? value : item,
                        ),
                      )
                    }
                    placeholder="e.g. Project management"
                  />
                </div>
                {data.skills.length > 1 && (
                  <RemoveButton
                    onClick={() =>
                      updateField(
                        "skills",
                        data.skills.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  />
                )}
              </div>
            ))}
            <AddButton onClick={() => updateField("skills", [...data.skills, ""])}>
              Add skill
            </AddButton>
          </div>
        </SectionCard>
      )}

      {step === 5 && (
        <div className="space-y-5">
          {data.awards.map((award, index) => (
            <SectionCard key={award.id} title={`Award or achievement ${index + 1}`}>
              <div className="mb-4 flex justify-end">
                <RemoveButton
                  onClick={() =>
                    updateField(
                      "awards",
                      data.awards.filter((item) => item.id !== award.id),
                    )
                  }
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileInput
                  id={`award-title-${award.id}`}
                  label="Award or Achievement"
                  value={award.title}
                  onChange={(value) =>
                    updateField(
                      "awards",
                      data.awards.map((item) =>
                        item.id === award.id ? { ...item, title: value } : item,
                      ),
                    )
                  }
                  placeholder="Recognition title"
                />
                <ProfileInput
                  id={`award-organization-${award.id}`}
                  label="Organisation"
                  value={award.organization}
                  onChange={(value) =>
                    updateField(
                      "awards",
                      data.awards.map((item) =>
                        item.id === award.id ? { ...item, organization: value } : item,
                      ),
                    )
                  }
                  placeholder="Awarding organisation"
                />
                <ProfileInput
                  id={`award-year-${award.id}`}
                  label="Year"
                  type="number"
                  value={award.year}
                  onChange={(value) =>
                    updateField(
                      "awards",
                      data.awards.map((item) =>
                        item.id === award.id ? { ...item, year: value } : item,
                      ),
                    )
                  }
                  placeholder="2024"
                />
              </div>
              <div className="mt-5">
                <ProfileTextarea
                  id={`award-description-${award.id}`}
                  label="Details"
                  value={award.description}
                  onChange={(value) =>
                    updateField(
                      "awards",
                      data.awards.map((item) =>
                        item.id === award.id ? { ...item, description: value } : item,
                      ),
                    )
                  }
                  placeholder="Add context about this achievement..."
                  rows={3}
                />
              </div>
            </SectionCard>
          ))}
          <AddButton
            onClick={() =>
              updateField("awards", [
                ...data.awards,
                {
                  id: createId(),
                  title: "",
                  organization: "",
                  year: "",
                  description: "",
                },
              ])
            }
          >
            Add award or achievement
          </AddButton>
        </div>
      )}

      {step === 6 && (
        <div className="space-y-5">
          <SectionCard title="Languages">
            <div className="space-y-4">
              {data.languages.map((language, index) => (
                <div
                  key={language.id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">
                      Language {index + 1}
                    </p>
                    <RemoveButton
                      onClick={() =>
                        updateField(
                          "languages",
                          data.languages.filter((item) => item.id !== language.id),
                        )
                      }
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProfileInput
                      id={`language-name-${language.id}`}
                      label="Language"
                      value={language.name}
                      onChange={(value) =>
                        updateField(
                          "languages",
                          data.languages.map((item) =>
                            item.id === language.id ? { ...item, name: value } : item,
                          ),
                        )
                      }
                      placeholder="English"
                    />
                    <div className="space-y-2">
                      <Label
                        htmlFor={`language-proficiency-${language.id}`}
                        className="text-sm font-semibold text-slate-800"
                      >
                        Proficiency
                      </Label>
                      <select
                        id={`language-proficiency-${language.id}`}
                        value={language.proficiency}
                        onChange={(event) =>
                          updateField(
                            "languages",
                            data.languages.map((item) =>
                              item.id === language.id
                                ? { ...item, proficiency: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#B85C38] focus:ring-2 focus:ring-[#B85C38]/15"
                      >
                        <option value="">Select proficiency</option>
                        <option value="Basic">Basic</option>
                        <option value="Conversational">Conversational</option>
                        <option value="Professional">Professional</option>
                        <option value="Fluent">Fluent</option>
                        <option value="Native">Native</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
              <AddButton
                onClick={() =>
                  updateField("languages", [
                    ...data.languages,
                    { id: createId(), name: "", proficiency: "" },
                  ])
                }
              >
                Add language
              </AddButton>
            </div>
          </SectionCard>

          <SectionCard title="Professional memberships">
            <div className="space-y-4">
              {data.memberships.map((membership, index) => (
                <div
                  key={membership.id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">
                      Membership {index + 1}
                    </p>
                    <RemoveButton
                      onClick={() =>
                        updateField(
                          "memberships",
                          data.memberships.filter((item) => item.id !== membership.id),
                        )
                      }
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProfileInput
                      id={`membership-name-${membership.id}`}
                      label="Membership"
                      value={membership.name}
                      onChange={(value) =>
                        updateField(
                          "memberships",
                          data.memberships.map((item) =>
                            item.id === membership.id ? { ...item, name: value } : item,
                          ),
                        )
                      }
                      placeholder="Professional membership"
                    />
                    <ProfileInput
                      id={`membership-organization-${membership.id}`}
                      label="Organisation"
                      value={membership.organization}
                      onChange={(value) =>
                        updateField(
                          "memberships",
                          data.memberships.map((item) =>
                            item.id === membership.id
                              ? { ...item, organization: value }
                              : item,
                          ),
                        )
                      }
                      placeholder="Professional association"
                    />
                  </div>
                  <div className="mt-4">
                    <ProfileInput
                      id={`membership-details-${membership.id}`}
                      label="Additional details"
                      value={membership.details}
                      onChange={(value) =>
                        updateField(
                          "memberships",
                          data.memberships.map((item) =>
                            item.id === membership.id
                              ? { ...item, details: value }
                              : item,
                          ),
                        )
                      }
                      placeholder="Membership number, grade, or other relevant details"
                    />
                  </div>
                </div>
              ))}
              <AddButton
                onClick={() =>
                  updateField("memberships", [
                    ...data.memberships,
                    { id: createId(), name: "", organization: "", details: "" },
                  ])
                }
              >
                Add membership
              </AddButton>
            </div>
          </SectionCard>
        </div>
      )}

      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          disabled={step === 0}
          onClick={() => onUpdateStep(step - 1)}
          className="min-h-11 rounded-xl border-slate-300 px-6"
        >
          Back
        </Button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="ghost"
            onClick={skipStep}
            className="min-h-11 rounded-xl px-6 text-slate-600"
          >
            Skip
          </Button>
          <Button
            type="button"
            onClick={continueStep}
            className="min-h-11 rounded-xl bg-[#B85C38] px-7 text-white hover:bg-[#9F482C]"
          >
            {isFinalStep ? "Review Profile" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReviewProfile({
  data,
  storageError,
  isSaving,
  onBack,
  onSave,
}: {
  data: ProfileData;
  storageError: string | null;
  isSaving: boolean;
  onBack: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mx-auto max-w-4xl">
      <StorageNotice error={storageError} />
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
          Final step
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Review your profile
        </h1>
        <p className="mt-2 text-slate-600">
          Check your information before saving. You can go back and make changes at any time.
        </p>
      </div>
      <ProfilePreview data={data} />
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-between">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onBack}
          className="min-h-11 rounded-xl border-slate-300 px-6"
        >
          Back to editing
        </Button>
        <Button
          type="button"
          disabled={isSaving}
          onClick={onSave}
          className="min-h-11 rounded-xl bg-[#B85C38] px-7 text-white hover:bg-[#9F482C]"
        >
          {isSaving ? "Saving..." : "Save Profile"}
        </Button>
      </div>
      <p className="mt-4 text-center text-xs leading-5 text-slate-500">
        This profile is saved to your PrepSure account. Account display-name syncing is not
        connected yet.
      </p>
    </div>
  );
}

function SavedProfile({
  data,
  storageError,
  onEdit,
}: {
  data: ProfileData;
  storageError: string | null;
  onEdit: () => void;
}) {
  return (
    <div className="mx-auto max-w-4xl">
      <StorageNotice error={storageError} />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
            Profile saved
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Your professional profile
          </h1>
          <p className="mt-2 text-slate-600">Preview your information or edit any section.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/interview-creation"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Create Interview
          </Link>
          <Button
            type="button"
            onClick={onEdit}
            className="min-h-11 rounded-xl bg-[#B85C38] px-6 text-white hover:bg-[#9F482C]"
          >
            Edit Profile
          </Button>
        </div>
      </div>
      <ProfilePreview data={data} />
      <p className="mt-4 text-center text-xs leading-5 text-slate-500">
        This profile is saved to your PrepSure account. Account display-name syncing is not
        connected yet.
      </p>
    </div>
  );
}
