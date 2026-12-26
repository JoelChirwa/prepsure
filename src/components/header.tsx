
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, UserRound, X, LogOut } from "lucide-react";

import { useAuth } from "@/providers/auth-provider";
import {
  logoutUser,
  getAuthErrorMessage,
} from "@/lib/firebase/auth";

export function SiteHeader() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const isAuthenticated = !loading && !!user?.emailVerified;

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      await logoutUser();
      localStorage.removeItem("prepsure_active_vacancy_session");
      sessionStorage.removeItem("prepsure_active_vacancy_session");
      setMobileMenuOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        getAuthErrorMessage(error, "Unable to log out. Please try again.")
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1020]/95 text-white backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link
          href={isAuthenticated ? "/interview" : "/"}
          className="flex items-center gap-2"
        >
          <Image src="/logo.svg" alt="" width={39} height={34} />
          <span className="text-xl font-bold tracking-tight">
            Prep<span className="text-[#FFC19E]">Sure</span>
          </span>
        </Link>

        {loading ? (
          <div className="h-9 w-20 animate-pulse rounded-lg bg-white/10" />
        ) : isAuthenticated ? (
          <div className="flex items-center gap-3 sm:gap-5">
            <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
              <Link
                href="/interview-creation"
                className="transition hover:text-white"
              >
                Create Interview
              </Link>
              <Link
                href="/interview"
                className="transition hover:text-white"
              >
                Interview
              </Link>
            </nav>

            <Link
              href="/profile"
              aria-label="Open your profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-300/30 bg-violet-300/10 text-violet-100 transition hover:bg-violet-300/20"
            >
              <UserRound aria-hidden="true" size={19} />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50 sm:flex"
            >
              <LogOut size={17} />
              {loggingOut ? "Logging out..." : "Log out"}
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="authenticated-mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-lg border border-white/15 p-2 transition hover:bg-white/10 md:hidden"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        ) : user ? (
          <div className="flex items-center gap-3">
            <Link
              href="/verify-email"
              className="text-sm font-semibold text-violet-200 hover:text-white"
            >
              Verify email
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="text-sm font-semibold text-slate-300 hover:text-white disabled:opacity-50"
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        ) : (
          <>
            <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
              <a href="#how-it-works" className="transition hover:text-primary">
                How it works
              </a>
              <a href="#features" className="transition hover:text-primary">
                Features
              </a>
              <a href="#about" className="transition hover:text-primary">
                About PrepSure
              </a>
            </nav>

            <div className="hidden items-center gap-4 sm:flex">
              <Link
                href="/login"
                className="text-sm font-semibold transition hover:text-primary"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:opacity-90"
              >
                Get started
              </Link>
            </div>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-lg border border-white/15 p-2 transition hover:bg-white/10 sm:hidden"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </>
        )}
      </div>

      {logoutError && (
        <p role="alert" className="px-6 pb-3 text-right text-xs text-rose-300">
          {logoutError}
        </p>
      )}

      {isAuthenticated && mobileMenuOpen && (
        <nav
          id="authenticated-mobile-navigation"
          className="border-t border-white/10 bg-[#0B1020] px-6 py-5 md:hidden"
        >
          <div className="flex flex-col gap-5 text-sm font-medium text-slate-300">
            <Link
              href="/interview-creation"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-white"
            >
              Create Interview
            </Link>
            <Link
              href="/interview"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-white"
            >
              Interview
            </Link>
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-white"
            >
              Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 border-t border-white/10 pt-5 text-left font-semibold text-slate-300 hover:text-white disabled:opacity-50 sm:hidden"
            >
              <LogOut size={17} />
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </nav>
      )}

      {!loading && !user && mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-white/10 bg-[#0B1020] px-6 py-5 sm:hidden"
        >
          <div className="flex flex-col gap-5 text-sm font-medium text-slate-300">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-primary"
            >
              How it works
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-primary"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-primary"
            >
              About PrepSure
            </a>
            <div className="flex items-center gap-5 border-t border-white/10 pt-5">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="font-semibold text-white"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="font-semibold text-violet-300"
              >
                Get started
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
