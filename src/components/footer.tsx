import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-foreground"
        >
          <Image src="/logo.svg" alt="" width={39} height={34} />
          <span>
            Prep<span className="text-primary">Sure</span>
          </span>
        </Link>
        <p>Prepare. Practise. Perform.</p>
        <p>© 2026 PrepSure. All rights reserved.</p>
      </div>
    </footer>
  );
}
