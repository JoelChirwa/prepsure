
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";
import {
  getUserProfile,
  calculateProfileCompletion,
  type UserProfile,
} from "@/lib/firebase/profile";
import { buttonVariants } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { cn } from "@/lib/utils";
import {
  UserRound,
  Award,
  Languages,
  Users,
  Pencil,
  Upload,
} from "lucide-react";

const Section = ({
  title,
  icon: Icon,
  iconSrc,
  children,
}: {
  title: string;
  icon?: React.ElementType;
  iconSrc?: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-3xl border border-violet-100 bg-white/90 p-6 shadow-[0_18px_50px_rgba(36,24,80,0.06)] sm:p-8">
    <div className="mb-5 flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-violet-700">
        {iconSrc ? (
          <Image src={iconSrc} width={24} height={24} alt="" />
        ) : Icon ? (
          <Icon size={19} />
        ) : null}
      </div>
      <h2 className="font-semibold tracking-tight text-[#0B1020]">{title}</h2>
    </div>
    {children}
  </section>
);

const Empty = () => (
  <p className="text-sm text-slate-500">Not provided yet.</p>
);

const Info = ({
  label,
  value,
  iconSrc,
}: {
  label: string;
  value?: string;
  iconSrc?: string;
}) => (
  <div className="flex min-w-0 items-start gap-3 rounded-xl border border-violet-100/80 bg-[#F9F8FF] p-4">
    {iconSrc && (
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200/70 bg-white">
        <Image src={iconSrc} width={20} height={20} alt="" />
      </span>
    )}
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className={cn(
          "mt-1.5 wrap-break-word whitespace-pre-line text-sm leading-6",
          value?.trim() ? "text-slate-900" : "italic text-slate-400"
        )}
      >
        {value?.trim() || "Not provided"}
      </p>
    </div>
  </div>
);

export default function ProfilePage() {
  const { user, loading } = useAuth();

  const [profileResult, setProfileResult] = useState<{
    userId: string;
    profile: UserProfile | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (loading || !user) return;

    let cancelled = false;
    const userId = user.uid;

    async function loadProfile() {
      try {
        const profile = await getUserProfile(userId);
        if (!cancelled) {
          setProfileResult({ userId, profile, error: null });
        }
      } catch {
        if (!cancelled) {
          setProfileResult({
            userId,
            profile: null,
            error: "Unable to load your profile. Please try again.",
          });
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [user, loading]);

  const currentProfileResult =
    user && profileResult?.userId === user.uid ? profileResult : null;
  const profile = currentProfileResult?.profile ?? null;

  if (loading || (user && !currentProfileResult)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#F4E4DE] text-slate-600">
        <LoadingSpinner label="Loading your profile" />
        <p className="text-sm">Loading your profile...</p>
      </div>
    );
  }

  if (currentProfileResult?.error) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#F4E4DE] px-4">
        <p role="alert" className="text-sm text-rose-700">
          {currentProfileResult.error}
        </p>
      </div>
    );
  }

  const data = profile?.data;
  const completion = data
    ? calculateProfileCompletion(data)
    : 0;

  return (
    <div className="relative isolate flex-1 overflow-hidden bg-[#F4E4DE] text-[#0B1020]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: "radial-gradient(#B85C38 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-0 h-130 w-130 rounded-full bg-violet-300/30 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-130 h-105 w-105 rounded-full bg-[#FFC19E]/25 blur-[120px]"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">

        <div className="mb-10 flex flex-col items-center text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#0B1020] sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Manage your professional information for interview preparation.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/update-profile"
              className={cn(
                buttonVariants({
                  className:
                    "rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-400",
                })
              )}
            >
              {data ? <Pencil size={16} /> : <UserRound size={16} />}
              {data ? "Update Profile" : "Complete Profile"}
            </Link>
            {data && (
              <Link
                href="/interview-creation"
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    className:
                      "rounded-xl border-violet-200 bg-white text-violet-800 hover:bg-violet-50 hover:text-violet-900",
                  })
                )}
              >
                Create Interview
              </Link>
            )}
          </div>
        </div>

        {!data ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-violet-100 bg-white/90 p-7 shadow-[0_18px_50px_rgba(36,24,80,0.06)] sm:p-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-100 bg-violet-50">
                <Image src="/user.png" alt="" width={26} height={26} />
              </div>
              <h2 className="text-xl font-semibold text-[#0B1020]">
                Build your profile
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Add your personal information, education, work experience,
                skills and achievements.
              </p>
              <Link
                href="/update-profile"
                className={cn(
                  buttonVariants({
                    className:
                      "mt-6 rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-400",
                  })
                )}
              >
                Complete Profile
              </Link>
            </div>

            <div className="rounded-3xl border border-violet-100 bg-white/90 p-7 shadow-[0_18px_50px_rgba(36,24,80,0.06)] sm:p-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-100 bg-violet-50 text-violet-700">
                <Upload size={24} />
              </div>
              <h2 className="text-xl font-semibold text-[#0B1020]">
                Upload your CV
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Use your existing CV to help populate your candidate profile.
                You can review and edit the extracted information before saving.
              </p>
              <Link
                href="/update-profile"
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    className:
                      "mt-6 rounded-xl border-violet-200 bg-white text-violet-800 hover:bg-violet-50 hover:text-violet-900",
                  })
                )}
              >
                Upload CV
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-7 rounded-3xl border border-violet-100 bg-linear-to-br from-violet-100 via-white to-[#FFF1E9] p-6 shadow-[0_18px_50px_rgba(36,24,80,0.06)] sm:p-7">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-slate-600">Profile completion</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-[#0B1020]">
                    {completion}%
                  </p>
                </div>
                <div className="w-full max-w-md">
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-violet-200/70"
                    role="progressbar"
                    aria-label="Profile completion"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={completion}
                  >
                    <div
                      className="h-full rounded-full bg-linear-to-r from-violet-400 to-[#FFC19E] transition-all"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Complete more sections to improve your interview preparation.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <Section title="Personal Information" iconSrc="/user.png">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <Info label="Full name" value={data.fullName} />
                  <Info label="Gender" value={data.gender} />
                  <div className="sm:col-span-2 xl:col-span-3">
                    <Info
                      label="Professional summary"
                      value={data.summary}
                    />
                  </div>
                </div>
              </Section>

              <Section title="Contact Details" iconSrc="/email.png">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <Info
                    label="Email"
                    value={data.email || user?.email || ""}
                    iconSrc="/email.png"
                  />
                  <Info
                    label="Phone numbers"
                    value={data.phoneNumbers.filter(Boolean).join(", ")}
                    iconSrc="/phone-call.png"
                  />
                  <Info
                    label="District"
                    value={data.location}
                    iconSrc="/location-pin.png"
                  />
                  <Info
                    label="Address"
                    value={data.address}
                    iconSrc="/location-pin.png"
                  />
                  <Info
                    label="LinkedIn"
                    value={data.linkedin}
                    iconSrc="/linkedin.png"
                  />
                  <Info
                    label="Website"
                    value={data.website}
                    iconSrc="/web.png"
                  />
                </div>
              </Section>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Section title="Education" iconSrc="/graduation.png">
                {data.education.length ? (
                  <div className="space-y-5">
                    {data.education.map((item) => (
                      <div key={item.id} className="border-b border-violet-100 pb-4 last:border-0">
                        <h3 className="font-semibold text-slate-900">
                          {item.qualification}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.institution}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {[item.field, item.yearObtained].filter(Boolean).join(" • ")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : <Empty />}
              </Section>

              <Section title="Work Experience" iconSrc="/suitcase.png">
                {data.experience.length ? (
                  <div className="space-y-5">
                    {data.experience.map((item) => (
                      <div key={item.id} className="border-b border-violet-100 pb-4 last:border-0">
                        <h3 className="font-semibold text-slate-900">
                          {item.position}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.organization}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {[
                            item.startDate,
                            item.currentlyWorking ? "Present" : item.endDate,
                          ]
                            .filter(Boolean)
                            .join(" – ")}
                        </p>
                        {item.responsibilities.filter(Boolean).length > 0 && (
                          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                            {item.responsibilities.filter(Boolean).map((task, index) => (
                              <li key={index}>{task}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <Empty />}
              </Section>

              <Section title="Skills" icon={Award}>
                {data.skills.filter(Boolean).length ? (
                  <div className="flex flex-wrap gap-2">
                    {data.skills.filter(Boolean).map((skill, index) => (
                      <span key={index} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm text-violet-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : <Empty />}
              </Section>

              <Section title="Awards & Achievements" iconSrc="/star.svg">
                {data.awards.length ? (
                  <div className="space-y-4">
                    {data.awards.map((item) => (
                      <div key={item.id}>
                        <h3 className="font-semibold text-slate-900">{item.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{item.organization}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.year}</p>
                        {item.description && (
                          <p className="mt-2 text-sm text-slate-500">{item.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <Empty />}
              </Section>

              <Section title="Languages" icon={Languages}>
                {data.languages.length ? (
                  <div className="space-y-3">
                    {data.languages.map((item) => (
                      <div key={item.id} className="flex justify-between gap-4">
                        <span className="text-sm text-slate-900">{item.name}</span>
                        <span className="text-sm text-slate-500">{item.proficiency}</span>
                      </div>
                    ))}
                  </div>
                ) : <Empty />}
              </Section>

              <Section title="Professional Memberships" icon={Users}>
                {data.memberships.length ? (
                  <div className="space-y-4">
                    {data.memberships.map((item) => (
                      <div key={item.id}>
                        <h3 className="font-semibold text-slate-900">{item.name}</h3>
                        <p className="mt-1 text-sm text-slate-600">{item.organization}</p>
                        {item.details && (
                          <p className="mt-1 text-sm text-slate-500">{item.details}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <Empty />}
              </Section>

            </div>

            <div className="mt-8 flex justify-end">
              <Link
                href="/update-profile"
                className={cn(
                  buttonVariants({
                    className:
                      "rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-400",
                  })
                )}
              >
                <Pencil size={16} />
                Update Profile
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
