"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, UserRound, X } from "lucide-react";

type SiteHeaderProps = {
  isAuthenticated?: boolean;
};

export function SiteHeader({ isAuthenticated = false }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1020]/95 text-white backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.svg" alt="" width={39} height={34} />
          <span className="text-xl font-bold tracking-tight">
            Prep<span className="text-[#FFC19E]">Sure</span>
          </span>
        </Link>

        {isAuthenticated ? (
          <Link
            href="/profile"
            aria-label="Open your profile"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-300/30 bg-violet-300/10 text-violet-100"
          >
            <UserRound aria-hidden="true" size={19} />
          </Link>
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
                Get started <ArrowRight size={16} />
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

      {!isAuthenticated && mobileMenuOpen && (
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
            <div className="flex gap-5 border-t border-white/10 pt-5">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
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
