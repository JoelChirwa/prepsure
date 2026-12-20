import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function InterviewCreationSuccessPage() {
  return (
    <main className="flex flex-1 items-center bg-background px-5 py-12 font-sans sm:px-8">
      <section className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 aria-hidden="true" className="h-9 w-9" />
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
          Interview creation successful
        </h1>

        <p className="mt-3 text-slate-600">
          Your vacancy has been saved and your five-hour interview preparation
          session is ready.
        </p>

        <Link
          href="/interview"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-8 font-semibold uppercase text-white shadow-md shadow-primary/15 transition hover:bg-primary/90"
        >
          Go to Interview
          <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
