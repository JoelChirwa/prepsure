"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/providers/auth-provider";

export function HomeGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const isAuthenticated = !loading && !!user?.emailVerified;

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/interview");
    }
  }, [isAuthenticated, router]);

  if (loading || isAuthenticated) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-background px-4 py-16">
        <LoadingSpinner
          label={
            isAuthenticated
              ? "Opening your interview page"
              : "Loading PrepSure"
          }
        />
        <p className="text-sm text-muted-foreground">
          {isAuthenticated
            ? "Redirecting to your interview..."
            : "Checking your session..."}
        </p>
      </main>
    );
  }

  return <>{children}</>;
}
