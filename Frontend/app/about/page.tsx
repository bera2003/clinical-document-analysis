
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Brain,
  HeartPulse,
  ShieldCheck,
  Target,
  Eye,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Database,
  Code2,
  BarChart3,
  Activity,
  Layers,
  GraduationCap,
  Users,
  Lightbulb,
  CheckCircle2,
  BookOpen,
  Network,
  Heart,
  Mail,
} from "lucide-react";

/* ================= CORE PRINCIPLES ================= */

const principles = [
  {
    icon: ShieldCheck,
    title: "Security First",
    description:
      "Prioritizing responsible data handling, account protection and confidentiality throughout clinical documentation workflows.",
    color:
      "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
  },
  {
    icon: HeartPulse,
    title: "Built for Impact",
    description:
      "Developing practical technology that addresses the challenges of unstructured clinical documentation.",
    color:
      "bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400",
  },
  {
    icon: Lightbulb,
    title: "Innovation Driven",
    description:
      "Exploring natural language processing and modern software technologies to improve clinical information management.",
    color:
      "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  },
  {
    icon: Users,
    title: "Human-Centered Design",
    description:
      "Creating intuitive and accessible interfaces that make complex clinical information easier to explore.",
    color:
      "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  },
  {
    icon: Brain,
    title: "Responsible AI",
    description:
      "Using artificial intelligence as an assistive technology while recognizing the importance of human review.",
    color:
      "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
  },
  {
    icon: Layers,
    title: "Continuous Improvement",
    description:
      "Refining the platform through research, development, testing and thoughtful design improvements.",
    color:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-950 dark:text-cyan-400",
  },
];

/* ================= DEVELOPMENT JOURNEY ================= */

const journey = [
  {
    phase: "Research",
    title: "Understanding the challenge",
    icon: BookOpen,
    description:
      "Exploring the difficulties associated with lengthy, unstructured clinical documents and identifying opportunities for natural language processing.",
    points: [
      "Problem identification",
      "Clinical documentation research",
      "NLP methodology",
    ],
  },
  {
    phase: "Development",
    title: "Building the foundation",
    icon: Code2,
    description:
      "Developing the CliniQ application architecture with a modern frontend, Python backend, authentication and relational database.",
    points: [
      "Frontend development",
      "Backend API architecture",
      "Database integration",
    ],
  },
  {
    phase: "Intelligence",
    title: "Transforming clinical information",
    icon: Brain,
    description:
      "Implementing natural language processing to identify supported entities, organize extracted information and generate structured clinical summaries.",
    points: [
      "Clinical text processing",
      "Entity extraction",
      "Structured information",
    ],
  },
  {
    phase: "Experience",
    title: "Creating a better workspace",
    icon: Sparkles,
    description:
      "Improving the CliniQ experience with interactive dashboards, responsive interfaces, FHIR-based EHR integration, analytics and theme customization.",
    points: [
      "Clinical dashboard",
      "EHR integration and analytics",
      "Light and dark themes",
    ],
  },
];

/* ================= TECHNOLOGY STACK ================= */

const technologies = [
  {
    name: "Next.js",
    short: "N",
    role: "Frontend Framework",
  },
  {
    name: "React",
    short: "R",
    role: "User Interface",
  },
  {
    name: "TypeScript",
    short: "TS",
    role: "Application Development",
  },
  {
    name: "Tailwind CSS",
    short: "TW",
    role: "Responsive Design",
  },
  {
    name: "Python",
    short: "PY",
    role: "Processing Logic",
  },
  {
    name: "FastAPI",
    short: "FA",
    role: "Backend Services",
  },
  {
    name: "spaCy",
    short: "SP",
    role: "Natural Language Processing",
  },
  {
    name: "MySQL",
    short: "SQL",
    role: "Database Management",
  },
];

/* ================= MAIN ABOUT PAGE ================= */

export default function About() {
  const reduceMotion = useReducedMotion();

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-28">

        {/* BACKGROUND GRID */}

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* ANIMATED BACKGROUND GLOW */}

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, 50, 0],
                  y: [0, 30, 0],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
        />

        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        {/* DECORATIVE RINGS */}

        <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full border border-white/5" />

        <div className="pointer-events-none absolute -right-24 top-12 h-[400px] w-[400px] rounded-full border border-white/5" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <motion.div
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >

            {/* ================= CLINIQ HERO BRAND ================= */}

            <div className="mb-7 flex items-center gap-4">

              <BrandIcon size="large" priority />

              <div>

                <p className="text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">

                  Clini<span className="text-teal-300">Q</span>

                </p>

                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-teal-100/70">

                  Clinical NLP

                </p>

              </div>

            </div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">

              <HeartPulse className="h-4 w-4" />

              ABOUT CLINIQ

            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">

              Transforming healthcare with

              <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

                Intelligent AI.

              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">

              We believe valuable clinical information should not
              remain hidden inside complex documents. CliniQ explores
              how artificial intelligence can make healthcare
              information more structured, accessible and meaningful.

            </p>

            {/* ================= HERO ACTIONS ================= */}

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#our-story"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 motion-reduce:transform-none"
              >

                Discover Our Story

                <ArrowRight className="h-4 w-4" />

              </a>

              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                Explore Platform

                <ArrowUpRight className="h-4 w-4" />

              </Link>

            </div>

            {/* PROJECT CAPABILITIES */}

            <div className="mt-8 flex flex-wrap gap-5 text-xs text-teal-100/70">

              {[
                "Healthcare Innovation",
                "Natural Language Processing",
                "Responsible AI",
              ].map((item) => (

                <span
                  key={item}
                  className="flex items-center gap-2"
                >

                  <CheckCircle2 className="h-4 w-4 text-teal-300" />

                  {item}

                </span>

              ))}

            </div>

          </motion.div>

          {/* ================= HEALTHCARE ILLUSTRATION ================= */}

          <HealthcareIllustration />

        </div>

      </section>

      {/* ================= PROJECT HIGHLIGHTS ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: GraduationCap,
              title: "Research Driven",
              desc: "Academic innovation",
            },
            {
              icon: Brain,
              title: "AI Powered",
              desc: "Natural language processing",
            },
            {
              icon: HeartPulse,
              title: "Healthcare Focused",
              desc: "Clinical documentation",
            },
            {
              icon: Code2,
              title: "Modern Technology",
              desc: "Full-stack architecture",
            },
          ].map((item) => (

            <div
              key={item.title}
              className="flex items-center gap-3"
            >

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                <item.icon className="h-6 w-6" />

              </div>

              <div>

                <h3 className="text-sm font-bold">

                  {item.title}

                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                  {item.desc}

                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* ================= OUR STORY ================= */}

      <section
        id="our-story"
        className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-24"
      >

        <motion.div
          initial={{
            opacity: 0,
            y: reduceMotion ? 0 : 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
          }}
        >

          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <BookOpen className="h-4 w-4" />

            Our Story

          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

            Turning complex clinical text into

            <span className="mt-2 block text-teal-600 dark:text-teal-400">

              meaningful information.

            </span>

          </h2>

          <p className="mt-6 text-base leading-relaxed text-slate-500 dark:text-slate-400">

            Healthcare generates significant amounts of unstructured
            information through clinical notes, medical documents and
            patient records. Reviewing these documents manually can
            require considerable time and effort.

          </p>

          <p className="mt-4 text-base leading-relaxed text-slate-500 dark:text-slate-400">

            CliniQ was developed as an academic project to explore
            how natural language processing can transform clinical
            text into structured entities and useful information
            through an intuitive digital workspace.

          </p>

          <p className="mt-4 text-base leading-relaxed text-slate-500 dark:text-slate-400">

            The platform brings together clinical document
            management, entity extraction, clinical summaries,
            interactive analytics and synthetic electronic
            health record integration.

          </p>

          <div className="mt-7 space-y-4">

            {[
              "Simplify complex clinical documentation.",
              "Identify supported medical and clinical entities.",
              "Explore synthetic EHR data through FHIR integration.",
              "Present structured information through interactive dashboards.",
              "Explore responsible applications of AI in healthcare.",
            ].map((item) => (

              <div
                key={item}
                className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300"
              >

                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />

                {item}

              </div>

            ))}

          </div>

        </motion.div>

        {/* ================= ACADEMIC PROJECT CARD ================= */}

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-7 text-white sm:p-10">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/20 blur-[90px]" />

          <div className="relative">

            {/* CLINIQ ACADEMIC BRAND */}

            <div className="mb-7 flex items-center justify-between gap-4">

              <div className="flex items-center gap-3">

                <BrandIcon size="medium" />

                <div>

                  <p className="text-2xl font-extrabold leading-none tracking-tight">

                    Clini<span className="text-teal-300">Q</span>

                  </p>

                  <p className="mt-1.5 text-[10px] uppercase tracking-widest text-teal-100/60">

                    Clinical NLP

                  </p>

                </div>

              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">

                <GraduationCap className="h-6 w-6 text-teal-300" />

              </div>

            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal-300">

              Academic Research Project

            </p>

            {/* OFFICIAL PROJECT TITLE */}

            <h3 className="text-2xl font-bold leading-snug sm:text-3xl">

              Improving Healthcare Delivery Through NLP-Driven Clinical Documentation

            </h3>

            <p className="mt-5 text-sm leading-relaxed text-teal-100/70">

              An interdisciplinary project combining artificial
              intelligence, software engineering and healthcare
              information management.

            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">

              {[
                {
                  icon: Brain,
                  title: "Artificial Intelligence",
                },
                {
                  icon: FileText,
                  title: "Clinical Documents",
                },
                {
                  icon: Database,
                  title: "Structured Data",
                },
                {
                  icon: BarChart3,
                  title: "Data Analytics",
                },
              ].map((item) => (

                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >

                  <item.icon className="mb-3 h-6 w-6 text-teal-300" />

                  <p className="text-xs font-semibold">

                    {item.title}

                  </p>

                </div>

              ))}

            </div>

            <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-teal-100/60">

              <GraduationCap className="h-5 w-5 shrink-0 text-teal-300" />

              Research • Development • Innovation

            </div>

          </div>

        </div>

      </section>

      {/* ================= MISSION AND VISION ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Our Purpose"
            title="Driven by a meaningful mission"
            description="Exploring the intersection of healthcare, artificial intelligence and modern software development through CliniQ."
          />

          <div className="grid gap-6 md:grid-cols-2">

            {[
              {
                icon: Target,
                title: "Our Mission",
                description:
                  "To develop intelligent tools that simplify clinical documentation and make unstructured healthcare information easier to understand, organize and explore.",
                points: [
                  "Simplify clinical information management",
                  "Reduce repetitive document review",
                  "Support structured information extraction",
                ],
              },
              {
                icon: Eye,
                title: "Our Vision",
                description:
                  "To contribute towards a future where responsible artificial intelligence supports accessible, efficient and information-driven healthcare workflows.",
                points: [
                  "Encourage responsible healthcare AI",
                  "Explore intelligent digital workflows",
                  "Support human-centered innovation",
                ],
              },
            ].map((item) => (

              <motion.article
                key={item.title}
                whileHover={
                  reduceMotion ? undefined : { y: -5 }
                }
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-8 transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-950"
              >

                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-cyan-500" />

                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                  <item.icon className="h-8 w-8" />

                </div>

                <h3 className="text-2xl font-bold">

                  {item.title}

                </h3>

                <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                  {item.description}

                </p>

                <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">

                  {item.points.map((point) => (

                    <div
                      key={point}
                      className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300"
                    >

                      <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-500" />

                      {point}

                    </div>

                  ))}

                </div>

              </motion.article>

            ))}

          </div>

        </div>

      </section>

      {/* ================= CORE PRINCIPLES ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">

        <SectionHeading
          label="What We Believe"
          title="Our core principles"
          description="The values that guide the design, development and research behind CliniQ."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {principles.map((item, index) => (

            <motion.article
              key={item.title}
              initial={{
                opacity: 0,
                y: reduceMotion ? 0 : 15,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : index * 0.06,
              }}
              whileHover={
                reduceMotion ? undefined : { y: -5 }
              }
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >

              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 transition-opacity group-hover:opacity-100" />

              <div
                className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${item.color}`}
              >

                <item.icon className="h-7 w-7" />

              </div>

              <h3 className="text-xl font-bold">

                {item.title}

              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                {item.description}

              </p>

            </motion.article>

          ))}

        </div>

      </section>

      {/* ================= PROJECT DEVELOPMENT JOURNEY ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Our Development Journey"
            title="From an idea to intelligent innovation"
            description="Explore the research and development stages behind the CliniQ project."
          />

          <DevelopmentJourney />

        </div>

      </section>

      {/* ================= TECHNOLOGY STACK ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">

        <SectionHeading
          label="Powered by Technology"
          title="Modern tools. Meaningful innovation."
          description="Combining modern web development, backend engineering and natural language processing technologies."
        />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

          {technologies.map((item) => (

            <motion.div
              key={item.name}
              whileHover={
                reduceMotion ? undefined : { y: -5 }
              }
              className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-lg font-bold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                {item.short}

              </div>

              <h3 className="font-bold">

                {item.name}

              </h3>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                {item.role}

              </p>

            </motion.div>

          ))}

        </div>

        <div className="mt-8 text-center">

          <Link
            href="/integrations"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-teal-600 transition-colors hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:text-teal-400"
          >

            Explore Our Architecture

            <ArrowRight className="h-4 w-4" />

          </Link>

        </div>

      </section>

      {/* ================= RESEARCH AND DEVELOPMENT ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-8 text-white sm:p-10">

            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal-400/20 blur-[80px]" />

            <div className="relative">

              <GraduationCap className="mb-6 h-12 w-12 text-teal-300" />

              <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">

                Research & Development

              </p>

              <h3 className="mt-3 text-3xl font-bold">

                Built through curiosity, collaboration and innovation.

              </h3>

              <p className="mt-5 text-sm leading-relaxed text-teal-100/70">

                CliniQ brings together academic learning and
                practical software development to explore
                intelligent solutions for clinical documentation.

              </p>

              <div className="mt-7 space-y-3">

                {[
                  {
                    icon: BookOpen,
                    title: "Academic Research",
                    desc: "Exploring clinical NLP methodologies",
                  },
                  {
                    icon: Code2,
                    title: "Software Development",
                    desc: "Building full-stack application components",
                  },
                  {
                    icon: Users,
                    title: "Collaborative Learning",
                    desc: "Combining research and technical knowledge",
                  },
                ].map((item) => (

                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4"
                  >

                    <item.icon className="h-6 w-6 shrink-0 text-teal-300" />

                    <div>

                      <h4 className="text-sm font-semibold">

                        {item.title}

                      </h4>

                      <p className="mt-1 text-xs text-teal-100/60">

                        {item.desc}

                      </p>

                    </div>

                  </div>

                ))}

              </div>

            </div>

          </div>

          {/* ================= RESPONSIBLE INNOVATION ================= */}

          <div>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <Heart className="h-4 w-4" />

              Responsible Innovation

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

              Technology designed to

              <span className="mt-2 block text-teal-600 dark:text-teal-400">

                support human understanding.

              </span>

            </h2>

            <p className="mt-5 text-base leading-relaxed text-slate-500 dark:text-slate-400">

              Artificial intelligence offers exciting opportunities
              to improve how clinical information is organized
              and explored. However, responsible innovation
              requires careful evaluation, privacy awareness
              and appropriate human oversight.

            </p>

            <div className="mt-7 space-y-4">

              {[
                "Encourage human review of extracted clinical information.",
                "Recognize the limitations of automated NLP systems.",
                "Prioritize responsible handling of sensitive information.",
                "Use fictional and synthetic patient data for demonstration.",
                "Support research and continuous technical improvement.",
              ].map((item) => (

                <div
                  key={item}
                  className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300"
                >

                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />

                  {item}

                </div>

              ))}

            </div>

            {/* ================= ACADEMIC DISCLAIMER ================= */}

            <div className="mt-7 rounded-2xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900 dark:bg-teal-950/30">

              <div className="flex items-start gap-3">

                <ShieldCheck className="h-6 w-6 shrink-0 text-teal-600 dark:text-teal-400" />

                <div>

                  <h3 className="text-sm font-bold text-teal-800 dark:text-teal-300">

                    Research and educational purpose

                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-teal-700 dark:text-teal-400">

                    CliniQ is an academic application and is not
                    intended to replace professional medical advice,
                    diagnosis or clinical judgment.

                    Please use fictional or synthetic clinical
                    documents for demonstration.

                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ================= CALL TO ACTION ================= */}

      <section className="px-6 py-16 lg:py-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white sm:px-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[80px]" />

          <div className="relative">

            {/* ================= CLINIQ CTA LOGO ================= */}

            <motion.div
              whileHover={
                reduceMotion
                  ? undefined
                  : { scale: 1.05, rotate: 4 }
              }
              className="relative mx-auto mb-6 w-fit"
            >

              <div className="absolute -inset-2 rounded-[28px] border border-white/20" />

              <BrandIcon size="large" />

            </motion.div>

            <p className="mb-5 text-3xl font-extrabold tracking-tight">

              Clini<span className="text-teal-300">Q</span>

            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">

              Building the future of clinical intelligence.

            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-teal-100/70 sm:text-base">

              Discover how CliniQ combines modern technology
              and natural language processing to make clinical
              documentation more accessible and structured.

            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                Get Started

                <ArrowRight className="h-4 w-4" />

              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                <Mail className="h-4 w-4" />

                Contact Us

              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ================= PAGE FOOTER ================= */}

      <PageFooter />

    </main>
  );
}

/* ================= REUSABLE CLINIQ LOGO ================= */

function BrandIcon({
  size = "medium",
  priority = false,
}: {
  size?: "small" | "medium" | "large";
  priority?: boolean;
}) {
  const sizes = {
    small: {
      container: "h-9 w-9 rounded-lg",
      image: "h-[84px] w-[84px]",
      dimension: 84,
    },
    medium: {
      container: "h-12 w-12 rounded-xl",
      image: "h-[112px] w-[112px]",
      dimension: 112,
    },
    large: {
      container: "h-20 w-20 rounded-2xl",
      image: "h-[186px] w-[186px]",
      dimension: 186,
    },
  };

  const currentSize = sizes[size];

  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-teal-100 bg-white shadow-lg shadow-teal-500/10 dark:border-slate-700 ${currentSize.container}`}
    >

      <Image
        src="/cliniq-logo.webp"
        alt=""
        width={currentSize.dimension}
        height={currentSize.dimension}
        priority={priority}
        className={`pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-[52%] -translate-y-[38%] object-contain ${currentSize.image}`}
      />

    </div>
  );
}

/* ================= SECTION HEADING ================= */

function SectionHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: reduceMotion ? 0 : 15,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
      }}
      className="mx-auto mb-12 max-w-3xl text-center"
    >

      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

        <Sparkles className="h-3.5 w-3.5" />

        {label}

      </div>

      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

        {title}

      </h2>

      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">

        {description}

      </p>

    </motion.div>
  );
}

/* ================= ANIMATED HEALTHCARE ILLUSTRATION ================= */

function HealthcareIllustration() {
  const reduceMotion = useReducedMotion();

  const nodes = [
    {
      icon: FileText,
      label: "Clinical Text",
      x: 50,
      y: 12,
    },
    {
      icon: HeartPulse,
      label: "Healthcare",
      x: 85,
      y: 32,
    },
    {
      icon: BarChart3,
      label: "Analytics",
      x: 85,
      y: 73,
    },
    {
      icon: Database,
      label: "Structured Data",
      x: 50,
      y: 90,
    },
    {
      icon: ShieldCheck,
      label: "Protection",
      x: 15,
      y: 73,
    },
    {
      icon: Code2,
      label: "Technology",
      x: 15,
      y: 32,
    },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[480px]">

      <div className="relative aspect-square w-full">

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/20 blur-[80px]" />

        {/* ================= NETWORK CONNECTIONS ================= */}

        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >

          <circle
            cx="50"
            cy="50"
            r="23"
            fill="none"
            stroke="#5eead4"
            strokeWidth="0.25"
            opacity="0.3"
          />

          <circle
            cx="50"
            cy="50"
            r="34"
            fill="none"
            stroke="#5eead4"
            strokeWidth="0.25"
            strokeDasharray="1 1.5"
            opacity="0.3"
          />

          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#5eead4"
            strokeWidth="0.15"
            opacity="0.2"
          />

          {nodes.map((node) => (

            <g key={node.label}>

              <line
                x1="50"
                y1="50"
                x2={node.x}
                y2={node.y}
                stroke="#5eead4"
                strokeWidth="0.35"
                strokeDasharray="1 1.5"
                opacity="0.5"
              />

              {!reduceMotion && (

                <motion.circle
                  r="0.7"
                  fill="#99f6e4"
                  initial={{
                    cx: node.x,
                    cy: node.y,
                  }}
                  animate={{
                    cx: [node.x, 50],
                    cy: [node.y, 50],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />

              )}

            </g>

          ))}

        </svg>

        {/* ================= CENTRAL CLINIQ LOGO ================= */}

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">

          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.06, 1] }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative flex h-28 w-28 flex-col items-center justify-center rounded-3xl border border-teal-300/40 bg-gradient-to-br from-teal-700 to-teal-950 shadow-2xl shadow-teal-500/30 sm:h-36 sm:w-36"
          >

            <div className="pointer-events-none absolute -inset-2 rounded-[32px] border border-teal-300/20" />

            {/* OFFICIAL LOGO */}

            <BrandIcon size="medium" priority />

            <span className="mt-3 text-lg font-extrabold leading-none tracking-tight text-white sm:text-xl">

              Clini<span className="text-teal-300">Q</span>

            </span>

            <span className="mt-1.5 text-[9px] font-medium uppercase tracking-widest text-teal-100/70">

              Clinical NLP

            </span>

          </motion.div>

        </div>

        {/* ================= FLOATING HEALTHCARE NODES ================= */}

        {nodes.map((node, index) => (

          <div
            key={node.label}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
            }}
          >

            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -5, 0] }
              }
              transition={{
                duration: 3 + index * 0.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-16 w-[72px] flex-col items-center justify-center rounded-xl border border-teal-300/25 bg-slate-900/90 text-teal-300 shadow-xl backdrop-blur-xl sm:h-20 sm:w-24"
            >

              <node.icon className="h-6 w-6 sm:h-7 sm:w-7" />

              <span className="mt-2 text-center text-[9px] font-medium text-teal-100/80 sm:text-[10px]">

                {node.label}

              </span>

            </motion.div>

          </div>

        ))}

      </div>

      {/* ================= ILLUSTRATION CAPABILITIES ================= */}

      <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">

        {[
          {
            icon: Brain,
            label: "Intelligence",
          },
          {
            icon: HeartPulse,
            label: "Healthcare",
          },
          {
            icon: Network,
            label: "Innovation",
          },
        ].map((item) => (

          <div
            key={item.label}
            className="flex flex-col items-center gap-2"
          >

            <item.icon className="h-5 w-5 text-teal-300" />

            <span className="text-[10px] text-teal-100/70 sm:text-xs">

              {item.label}

            </span>

          </div>

        ))}

      </div>

      <p className="mt-4 text-center text-[11px] text-teal-100/50">

        Conceptual CliniQ healthcare AI architecture

      </p>

    </div>
  );
}

/* ================= INTERACTIVE DEVELOPMENT JOURNEY ================= */

function DevelopmentJourney() {
  const [activeStep, setActiveStep] = useState(0);

  const reduceMotion = useReducedMotion();

  const current = journey[activeStep];

  const ActiveIcon = current.icon;

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950 sm:p-8">

      {/* ================= DEVELOPMENT PHASES ================= */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {journey.map((item, index) => (

          <button
            key={item.phase}
            type="button"
            aria-pressed={activeStep === index}
            onClick={() => setActiveStep(index)}
            className={`relative rounded-2xl border p-5 text-left transition-all ${
              activeStep === index
                ? "border-teal-400 bg-teal-50 shadow-md dark:border-teal-700 dark:bg-teal-950/50"
                : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900"
            }`}
          >

            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                activeStep === index
                  ? "bg-teal-600 text-white"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >

              <item.icon className="h-6 w-6" />

            </div>

            <h3 className="text-sm font-bold">

              {item.phase}

            </h3>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

              Phase {index + 1}

            </p>

          </button>

        ))}

      </div>

      {/* ================= PROGRESS INDICATOR ================= */}

      <div className="my-6 grid grid-cols-4 gap-2">

        {journey.map((item, index) => (

          <div
            key={item.phase}
            className={`h-1.5 rounded-full transition-colors ${
              index <= activeStep
                ? "bg-teal-500"
                : "bg-slate-200 dark:bg-slate-800"
            }`}
          />

        ))}

      </div>

      {/* ================= ACTIVE DEVELOPMENT PHASE ================= */}

      <AnimatePresence mode="wait">

        <motion.div
          key={activeStep}
          initial={{
            opacity: 0,
            x: reduceMotion ? 0 : 10,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          exit={{
            opacity: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.2,
          }}
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
        >

          <div className="flex flex-wrap items-start gap-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <ActiveIcon className="h-8 w-8" />

            </div>

            <div className="min-w-[160px] flex-1">

              <p className="mb-2 text-xs font-semibold text-teal-600 dark:text-teal-400">

                PHASE {activeStep + 1} OF {journey.length}

              </p>

              <h3 className="text-xl font-bold sm:text-2xl">

                {current.title}

              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                {current.description}

              </p>

              <div className="mt-5 flex flex-wrap gap-2">

                {current.points.map((point) => (

                  <span
                    key={point}
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-400"
                  >

                    <CheckCircle2 className="h-3.5 w-3.5" />

                    {point}

                  </span>

                ))}

              </div>

            </div>

          </div>

          {/* ================= JOURNEY NAVIGATION ================= */}

          <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">

            <button
              type="button"
              disabled={activeStep === 0}
              onClick={() =>
                setActiveStep((previous) =>
                  Math.max(0, previous - 1)
                )
              }
              className="rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
            >

              Previous Phase

            </button>

            <button
              type="button"
              onClick={() =>
                setActiveStep(
                  (previous) =>
                    (previous + 1) % journey.length
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-xs font-semibold text-white hover:bg-teal-700"
            >

              {activeStep === journey.length - 1
                ? "Restart Journey"
                : "Next Phase"}

              <ArrowRight className="h-4 w-4" />

            </button>

          </div>

        </motion.div>

      </AnimatePresence>

      <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">

        An overview of the CliniQ development process.

      </p>

    </div>
  );
}

/* ================= PREMIUM CLINIQ FOOTER ================= */

function PageFooter() {
  const groups = [
    {
      title: "Product",
      links: [
        ["Features", "/features"],
        ["Security", "/security"],
        ["Documentation", "/docs"],
        ["Integrations", "/integrations"],
      ],
    },
    {
      title: "Company",
      links: [
        ["About Us", "/about"],
        ["Contact", "/contact"],
        ["Blog", "/blog"],
      ],
    },
    {
      title: "Legal",
      links: [
        ["Privacy Policy", "/privacy"],
        ["Terms of Service", "/terms"],
        ["HIPAA Information", "/hipaa"],
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">

      <div className="mx-auto max-w-7xl px-6 py-12">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">

          {/* ================= FOOTER BRAND ================= */}

          <div className="lg:col-span-2">

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="group flex w-fit items-center gap-3"
            >

              <div className="transition-transform duration-300 group-hover:scale-105">

                <BrandIcon size="medium" />

              </div>

              <div>

                <p className="text-2xl font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">

                  Clini<span className="text-teal-600 dark:text-teal-400">Q</span>

                </p>

                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">

                  Clinical NLP

                </p>

              </div>

            </Link>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">

              Transforming clinical documentation into structured
              information through natural language processing.

            </p>

            <div className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-400">

              <Brain className="h-4 w-4" />

              Healthcare meets Artificial Intelligence

            </div>

          </div>

          {/* ================= FOOTER NAVIGATION ================= */}

          {groups.map((group) => (

            <div key={group.title}>

              <h4 className="mb-4 text-sm font-bold">

                {group.title}

              </h4>

              <div className="space-y-3">

                {group.links.map(([label, href]) => (

                  <Link
                    key={href}
                    href={href}
                    className="block text-sm text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                  >

                    {label}

                  </Link>

                ))}

              </div>

            </div>

          ))}

        </div>

        {/* ================= COPYRIGHT ================= */}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>

            © {new Date().getFullYear()} CliniQ.
            All rights reserved.

          </p>

          <div className="flex items-center gap-2">

            <Activity className="h-4 w-4 text-teal-500" />

            Healthcare Intelligence Platform

          </div>

        </div>

      </div>

    </footer>
  );
}
