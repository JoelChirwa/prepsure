
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/providers/auth-provider";

export default function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!user.emailVerified) {
      router.replace("/verify-email");
    }
  }, [user, loading, router]);

  if (loading || !user || !user.emailVerified) {
    return (
      <div className="flex min-h-[50vh] flex-1 flex-col items-center justify-center gap-4 bg-[#F4E4DE]">
        <LoadingSpinner label="Checking your account" />
        <p className="text-sm text-slate-500">
          Checking your account...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
