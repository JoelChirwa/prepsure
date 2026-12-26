"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  loginUser,
  getAuthErrorMessage,
} from "@/lib/firebase/auth";
import {
  getUserProfile,
  calculateProfileCompletion,
} from "@/lib/firebase/profile";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await loginUser(email, password);

      if (!user.emailVerified) {
        router.replace("/verify-email");
        return;
      }

      try {
        const profile = await getUserProfile(user.uid);

        if (!profile) {
          router.replace("/profile");
          return;
        }

        const completion = calculateProfileCompletion(profile.data);

        if (completion > 40) {
          router.replace("/interview-creation");
        } else {
          router.replace("/update-profile");
        }
      } catch {
        router.replace("/profile");
      }
    } catch (loginError) {
      setError(
        getAuthErrorMessage(
          loginError,
          "Unable to sign in. Please try again."
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <main className="flex flex-1 items-center bg-[#FAF8F5] px-4 py-12">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#A34D30]"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Back to home
          </Link>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-center text-sm font-bold uppercase tracking-[0.16em] text-[#B85C38]">
              Welcome back
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Log in to PrepSure</h1>
            <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-11 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="text-right">
                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-[#A34D30] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              {error && (
                <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-xl bg-[#B85C38] text-white hover:bg-[#9F482C]"
              >
                {submitting ? "Signing in..." : "Log in"}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-600">
              Do not have an account?{" "}
              <Link href="/register" className="font-semibold text-[#A34D30]">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}