
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  resendVerificationEmail,
  getAuthErrorMessage,
} from "@/lib/firebase/auth";
import { useAuth } from "@/providers/auth-provider";

export default function VerifyEmailPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);

  const checkInProgress = useRef(false);

  const checkVerification = useCallback(async () => {
    if (!user || checkInProgress.current) return;

    checkInProgress.current = true;
    setChecking(true);
    setError("");

    try {
      const refreshedUser = await refreshUser();

      if (refreshedUser?.emailVerified) {
        router.replace("/profile");
      }
    } catch (verificationError) {
      setError(
        getAuthErrorMessage(
          verificationError,
          "Unable to check your verification status. Please try again."
        )
      );
    } finally {
      checkInProgress.current = false;
      setChecking(false);
    }
  }, [user, refreshUser, router]);

  // Check automatically and periodically for email verification.
  useEffect(() => {
    if (loading || !user) return;

    const initialCheck = window.setTimeout(() => {
      void checkVerification();
    }, 0);

    const interval = window.setInterval(() => {
      void checkVerification();
    }, 5000);

    const handleFocus = () => {
      void checkVerification();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkVerification();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearTimeout(initialCheck);
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [loading, user, checkVerification]);

  async function handleResend() {
    if (!user) return;

    setMessage("");
    setError("");
    setResending(true);

    try {
      await resendVerificationEmail(user);
      setMessage("A new verification email has been sent. Please check your inbox.");
    } catch (resendError) {
      setError(
        getAuthErrorMessage(
          resendError,
          "Unable to resend the verification email. Please try again."
        )
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="flex flex-1 items-center bg-[#FAF8F5] px-4 py-12">
      <section className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B85C38]/10 text-[#A34D30]">
          <MailCheck aria-hidden="true" size={32} />
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
          Verify your email
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Check your inbox
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {loading
            ? "Checking your account..."
            : user
              ? `We sent a verification link to ${user.email ?? "your email address"}. Verify your email to continue.`
              : "Sign in or create an account to request an email verification link."}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-left text-sm text-rose-700"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-left text-sm text-emerald-800"
          >
            {message}
          </p>
        )}

        {user ? (
          <div className="mt-7 space-y-3">
            <div
              role="status"
              className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600"
            >
              {checking
                ? "Checking your verification status..."
                : "Waiting for email verification. This page will continue checking automatically."}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleResend}
              disabled={resending || loading}
              className="h-11 w-full rounded-xl border-slate-300"
            >
              {resending ? "Sending..." : "Resend verification email"}
            </Button>
          </div>
        ) : !loading ? (
          <div className="mt-7 flex flex-col gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#B85C38] px-4 text-sm font-medium text-white transition hover:bg-[#9F482C]"
            >
              Log in
            </Link>

            <Link
              href="/register"
              className="text-sm font-semibold text-[#A34D30]"
            >
              Create an account
            </Link>
          </div>
        ) : null}
      </section>
    </main>
  );
}
