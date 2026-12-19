
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/footer";
import { SiteHeader } from "@/components/header";
import {
  ArrowRight,
  FileText,
  Mic2,
  BrainCircuit,
  Users,
  BarChart3,
  Target,
  MessageSquareText,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: FileText,
    title: "Upload your documents",
    description:
      "Upload the job vacancy and your CV. PrepSure analyses both to understand the role and your experience.",
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "Meet your AI panel",
    description:
      "Enter a realistic interview with three AI panelists, each with a distinct professional role and personality.",
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Understand your performance",
    description:
      "Receive a detailed report showing your strengths, areas for improvement and interview readiness.",
  },
];

const benefits = [
  {
    icon: Target,
    title: "Tailored to your role",
    description: "Questions shaped by your CV and the job description.",
  },
  {
    icon: Users,
    title: "Realistic panel practice",
    description:
      "Practise with three interviewers and realistic follow-up questions.",
  },
  {
    icon: MessageSquareText,
    title: "Natural conversations",
    description:
      "Answer in your own words while the panel responds to what you say.",
  },
  {
    icon: BarChart3,
    title: "Clear next steps",
    description: "See what went well and what to improve next.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen overflow-hidden bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1020] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "radial-gradient(#A78BFA 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-32 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-40 h-[350px] w-[350px] rounded-full bg-indigo-500/10 blur-[100px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-12 lg:px-8 lg:pb-32 lg:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-sm font-medium text-violet-200">
              <Image src="/star.svg" alt="" width={16} height={16} />
              AI interview practice tailored to your next role
            </div>

            <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Practice the interview
              <span className="block text-violet-300">before it happens.</span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-300">
              PrepSure uses your CV and the job description to create a
              realistic panel interview, then gives you focused feedback to
              strengthen your answers.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-4 font-semibold text-white shadow-xl shadow-primary/20 transition hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300 motion-reduce:transition-none"
              >
                Start practising <ArrowRight size={18} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-7 py-4 font-semibold text-white transition hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300 motion-reduce:transition-none"
              >
                Explore how it works
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Interview preview */}
      <section
        aria-labelledby="interview-preview-heading"
        className="relative isolate overflow-hidden border-b border-white/10 bg-[#0B1020] px-6 py-24 text-white lg:px-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.10]"
          style={{
            backgroundImage:
              "radial-gradient(#A78BFA 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-20 -z-10 h-96 w-96 rounded-full bg-violet-600/15 blur-[120px]"
        />

        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-300">
              Inside PrepSure
            </p>
            <h2
              id="interview-preview-heading"
              className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              See what a PrepSure session looks like.
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              A sample panel conversation, designed to mirror the structure of
              an interview.
            </p>
          </div>

          <div className="relative mx-auto mt-12 w-full max-w-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-5 rounded-[2rem] bg-violet-500/15 blur-3xl"
            />

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101426] p-6 text-white shadow-2xl sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <p className="text-sm font-semibold">Panel interview</p>
                <span className="flex items-center gap-2 rounded-full bg-violet-400/10 px-3 py-1.5 text-xs font-medium text-violet-200">
                  <span className="h-2 w-2 rounded-full bg-violet-300" />
                  Sample session
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-8 sm:gap-4">
                {[
                  {
                    image: "/panelist-1.jpg",
                    name: "James Carter",
                    role: "Chairperson",
                  },
                  {
                    image: "/panelist-3.jpg",
                    name: "Angela Brooks",
                    role: "Technical",
                  },
                  {
                    image: "/panelist-2.jpg",
                    name: "Olivia Bennett",
                    role: "HR specialist",
                  },
                ].map((person, index) => (
                  <div
                    key={person.name}
                    className={`relative isolate flex aspect-[3/4] min-w-0 items-end overflow-hidden rounded-2xl border shadow-lg ${
                      index === 0
                        ? "border-violet-300"
                        : "border-white/10"
                    }`}
                  >
                    <Image
                      src={person.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 30vw, 200px"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                    />
                    <div className="relative z-10 w-full p-1.5 text-center sm:p-4">
                      <p className="text-[10px] font-semibold leading-tight text-white sm:text-sm sm:leading-normal">
                        {person.name}
                      </p>
                      <p className="mt-1 text-[8px] leading-tight text-slate-200 sm:text-[10px] sm:leading-normal">
                        {person.role}
                      </p>
                      {index === 0 && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-violet-300/20 px-1.5 py-1 text-[8px] font-semibold text-violet-100 sm:mt-3 sm:gap-1.5 sm:px-2.5 sm:text-[9px]">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-300" />
                          Speaking
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-violet-300">
                  <Mic2 size={15} />
                  JAMES CARTER · PANEL CHAIRPERSON
                </div>
                <p className="text-sm leading-7 text-slate-200">
                  "Welcome. Thank you for joining us today. To begin, could
                  you please introduce yourself and tell us a little about
                  your professional background?"
                </p>
                <div className="mt-5 flex items-center gap-1.5">
                  {[12, 20, 28, 16, 24, 32, 18, 26, 14, 22, 30, 16].map(
                    (height, index) => (
                      <span
                        key={index}
                        className="w-1 rounded-full bg-primary"
                        style={{ height }}
                      />
                    )
                  )}
                  <span className="ml-2 text-xs text-slate-400">
                    AI panel speaking
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
                <span>Tailored to your CV and target role</span>
                <span>PrepSure AI</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-y border-[#E8C9BD] bg-[#F4E4DE] py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Simple process
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              From application to interview confidence
            </h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              Everything starts with the job you're pursuing. PrepSure
              builds a preparation experience around it.
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="rounded-2xl border bg-card p-8 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon size={23} />
                    </div>
                    <span className="text-sm font-bold text-muted-foreground/50">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-7 text-xl font-bold">{step.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              More than practice questions
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Why Use PrepSure
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="feature-card flex min-h-64 flex-col items-center rounded-2xl border bg-card px-6 py-8 text-center"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon size={34} strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold tracking-tight">
                    {benefit.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="about" className="px-6 pb-24 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[#E8C9BD] bg-[#F4E4DE] px-8 py-16 text-center text-foreground sm:px-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Walk into your next interview ready.
            </h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              Practise with your CV and target role, then use focused feedback
              to strengthen your answers.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-4 font-semibold text-white transition hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none"
            >
              Get started with PrepSure <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      </main>
      <SiteFooter />
    </>
  );
}
