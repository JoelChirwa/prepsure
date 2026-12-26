
import Image from "next/image";
import Link from "next/link";
import { HomeGate } from "@/components/home-gate";
import {
  ArrowRight,
  FileText,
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
    <HomeGate>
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
              Everything starts with the job you&apos;re pursuing. PrepSure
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
    </HomeGate>
  );
}
