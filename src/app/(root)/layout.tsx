
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/header";
import { SiteFooter } from "@/components/footer";

export default function RootGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
