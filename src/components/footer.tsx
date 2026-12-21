import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl grid-cols-1 justify-items-center gap-4 px-5 py-8 text-center text-sm text-muted-foreground sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:justify-items-stretch sm:gap-6 sm:text-left lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-foreground"
        >
          <Image src="/logo.svg" alt="" width={39} height={34} />
          <span>
            Prep<span className="text-[#A34D30]">Sure</span>
          </span>
        </Link>
        <p className="sm:text-center">Prepare. Practise. Perform.</p>
        <p className="sm:text-right">© 2026 PrepSure. All rights reserved.</p>
      </div>
    </footer>
  );
}
