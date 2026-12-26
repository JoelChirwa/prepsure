"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  resetUserPassword,
  getAuthErrorMessage,
} from "@/lib/firebase/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSent(false);
    setSubmitting(true);

    try {
      await resetUserPassword(email);
      setSent(true);
    } catch (resetError) {
      setError(
        getAuthErrorMessage(
          resetError,
          "Unable to send a password reset email. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <main className="flex flex-1 items-center bg-[#FAF8F5] px-4 py-12">
        <section className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-center text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
            Account recovery
          </p>
          <h1 className="mt-2 text-center text-3xl font-bold tracking-tight text-slate-900">
            Forgot your password?
          </h1>
          <p className="mt-3 text-center text-sm leading-6 text-slate-600">
            Enter the email address linked to your account and we’ll send you a password reset
            link.
          </p>

          <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </p>
            )}
            {sent && (
              <p
                role="status"
                className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                If an account exists for that email, a password reset link has been sent. Check
                your inbox.
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-[#B85C38] text-white hover:bg-[#9F482C]"
            >
              {submitting ? "Sending..." : "Send reset link"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Remember your password?{" "}
            <Link href="/login" className="font-semibold text-[#A34D30]">
              Back to log in
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
