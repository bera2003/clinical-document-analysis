
"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Mail,
  MessageSquare,
  Send,
  Users,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  User,
  CheckCircle2,
  ShieldCheck,
  Headphones,
  Sparkles,
  Code2,
  BookOpen,
  Activity,
  AlertCircle,
  HelpCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

/* ================= API CONFIGURATION ================= */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://clinical-document-analysis.onrender.com"
).replace(/\/+$/, "");

const MAX_MESSAGE_LENGTH = 2000;
const MAX_SUBJECT_LENGTH = 150;

/* ================= CLINIQ BRAND ICON ================= */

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

/* ================= CONTACT CONFIGURATION ================= */

const contactOptions = [
  {
    icon: Headphones,
    title: "General Support",
    description:
      "Have questions about CliniQ or your clinical workspace?",
    category: "General Inquiry",
    action: "Contact Support",
  },
  {
    icon: Users,
    title: "Partnerships",
    description:
      "Explore research, collaboration and integration opportunities with CliniQ.",
    category: "Research & Collaboration",
    action: "Start a Conversation",
  },
];

const categories = [
  "General Inquiry",
  "Technical Support",
  "Account Assistance",
  "API & Integrations",
  "Research & Collaboration",
  "Feature Request",
  "Other",
];

/* ================= FAQ DATA ================= */

const faqs = [
  {
    question: "How can I get started with CliniQ?",
    answer:
      "Create an account using the signup page, sign in to your clinical workspace and upload a supported fictional or de-identified clinical document to explore the available NLP capabilities.",
  },
  {
    question: "How can I reset my password?",
    answer:
      "Visit the login page and select Forgot Password. Enter your registered email address to request password reset instructions.",
  },
  {
    question: "Where can I find the API documentation?",
    answer:
      "Visit the Documentation page to explore the CliniQ application architecture, authentication requirements and available API request examples.",
  },
  {
    question: "Can I request a new feature?",
    answer:
      "Yes. Select Feature Request in the contact form and describe the functionality you would like to see in CliniQ.",
  },
  {
    question: "Can I collaborate on the CliniQ project?",
    answer:
      "Use the Research & Collaboration category to describe your academic, technical or research interests.",
  },
  {
    question: "Does the contact form send emails automatically?",
    answer:
      "Yes. Your message is submitted through the CliniQ contact API and forwarded to the project team through our email service. You do not need to open a separate email application.",
  },
  {
    question: "Do I need an account to contact CliniQ?",
    answer:
      "No. You can submit an inquiry directly from the contact form without creating an account or signing in.",
  },
  {
    question: "How will I receive a response?",
    answer:
      "The CliniQ team can respond using the email address you provide. Response times depend on availability and the nature of your inquiry.",
  },
  {
    question: "Should I include patient information in my message?",
    answer:
      "No. Please avoid sharing identifiable patient information, medical records, passwords, access tokens or other sensitive information through the contact form.",
  },
];

/* ================= FORM CONFIGURATION ================= */

const initialForm = {
  name: "",
  email: "",
  category: "General Inquiry",
  subject: "",
  message: "",
  website: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

/* ================= MAIN CONTACT PAGE ================= */

export default function Contact() {
  const reduceMotion = useReducedMotion();

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submissionLock = useRef(false);

  const subjectLimit =
    MAX_SUBJECT_LENGTH - `[${form.category}] `.length;

  /* ================= UPDATE FORM FIELD ================= */

  const updateField = (
    field: keyof typeof initialForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess(false);
  };

  /* ================= CONTACT CATEGORY SHORTCUT ================= */

  const selectContactCategory = (category: string) => {
    if (submissionLock.current) return;

    updateField("category", category);

    document.getElementById("message-form")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });

    document.getElementById("contact-name")?.focus({
      preventScroll: true,
    });
  };

  /* ================= FORM SUBMISSION ================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submissionLock.current) return;

    setError("");
    setSuccess(false);

    const name = form.name.trim();
    const email = form.email.trim();
    const subjectText = form.subject.trim();
    const message = form.message.trim();

    /* REQUIRED FIELD VALIDATION */

    if (!name || !email || !subjectText || !message) {
      setError("Please complete all required fields.");
      return;
    }

    if (name.length < 2 || name.length > 100) {
      setError("Please enter a valid full name.");
      return;
    }

    /* EMAIL VALIDATION */

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    /* SUBJECT VALIDATION */

    if (subjectText.length < 3) {
      setError(
        "Please enter a subject containing at least 3 characters."
      );
      return;
    }

    const subject = `[${form.category}] ${subjectText}`;

    if (subject.length > MAX_SUBJECT_LENGTH) {
      setError(
        `Please keep your subject within ${subjectLimit} characters for the selected category.`
      );
      return;
    }

    /* MESSAGE VALIDATION */

    if (message.length < 10) {
      setError(
        "Please enter a message containing at least 10 characters."
      );
      return;
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      setError(
        `Your message must not exceed ${MAX_MESSAGE_LENGTH} characters.`
      );
      return;
    }

    /* BASIC HONEYPOT CHECK */

    if (form.website.trim()) {
      setError("Invalid contact submission.");
      return;
    }

    /* PREVENT DUPLICATE SUBMISSIONS */

    submissionLock.current = true;
    setIsSubmitting(true);

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, 90000);

    try {
      /* SEND REQUEST TO FASTAPI BACKEND */

      const response = await fetch(
        `${API_URL}/api/contact`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            subject,
            message,
            website: form.website,
          }),
          signal: controller.signal,
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => null);

      /* HANDLE RATE LIMIT */

      if (response.status === 429) {
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Too many requests. Please try again later."
        );
      }

      /* HANDLE VALIDATION ERRORS */

      if (response.status === 422) {
        throw new Error(
          "Please check your name, email, subject and message."
        );
      }

      /* HANDLE API ERRORS */

      if (!response.ok || data?.success !== true) {
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Unable to send your message. Please try again later."
        );
      }

      /* SUCCESS */

      setForm({ ...initialForm });
      setSuccess(true);

    } catch (error) {

      if (controller.signal.aborted) {
        setError(
          "The server took too long to respond. Your message may have been submitted. Please wait before trying again."
        );
      } else if (error instanceof TypeError) {
        setError(
          "Unable to connect to CliniQ. Check your internet connection and try again."
        );
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."
        );
      }

    } finally {

      window.clearTimeout(timeoutId);

      submissionLock.current = false;
      setIsSubmitting(false);

    }
  };

  /* ================= RESET FORM ================= */

  const resetForm = () => {
    if (submissionLock.current) return;

    setForm({ ...initialForm });
    setError("");
    setSuccess(false);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-28">

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { x: [0, 50, 0], y: [0, 30, 0] }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
        />

        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <motion.div
            initial={{
              opacity: reduceMotion ? 1 : 0,
              y: reduceMotion ? 0 : 20,
            }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="group mb-8 flex w-fit items-center gap-4"
            >
              <div className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none">
                <BrandIcon size="large" priority />
              </div>

              <div>
                <p className="text-4xl font-extrabold leading-none tracking-tight text-white">
                  Clini<span className="text-teal-300">Q</span>
                </p>

                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                  Clinical NLP
                </p>
              </div>
            </Link>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">
              <MessageSquare className="h-4 w-4" />
              CONNECT WITH CLINIQ
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              Great ideas begin with

              <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">
                a conversation.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">
              Have questions about CliniQ? Explore our
              platform, discuss research opportunities or
              share your ideas for intelligent healthcare
              documentation.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#contact-form"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold text-white shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 motion-reduce:transform-none"
              >
                Get in Touch

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href="#faq"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                <HelpCircle className="h-4 w-4" />
                Explore FAQs
              </a>

            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-xs text-teal-100/70">

              {[
                "Platform Support",
                "Research Collaboration",
                "Developer Resources",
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

          <ContactIllustration />

        </div>
      </section>

      {/* ================= QUICK SUPPORT STRIP ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: Headphones,
              title: "Platform Support",
              desc: "Application assistance",
            },
            {
              icon: Code2,
              title: "Developer Help",
              desc: "API documentation",
            },
            {
              icon: Users,
              title: "Collaboration",
              desc: "Research opportunities",
            },
            {
              icon: ShieldCheck,
              title: "Privacy Awareness",
              desc: "Responsible communication",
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

      {/* ================= CONTACT INFORMATION AND FORM ================= */}

      <section
        id="contact-form"
        className="mx-auto grid max-w-7xl scroll-mt-24 items-start gap-12 px-6 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:py-24"
      >

        {/* CONTACT INFORMATION */}

        <motion.div
          initial={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : 20,
          }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
          }}
        >

          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">
            <Mail className="h-4 w-4" />
            Contact Information
          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            We would love to

            <span className="mt-2 block text-teal-600 dark:text-teal-400">
              hear from you.
            </span>
          </h2>

          <p className="mt-5 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
            Whether you are exploring CliniQ, looking for
            technical guidance or interested in collaboration,
            choose the appropriate contact option below.
          </p>

          <div className="mt-8 space-y-4">

            {contactOptions.map((item) => (
              <ContactCard
                key={item.title}
                item={item}
                disabled={isSubmitting}
                onSelect={() =>
                  selectContactCategory(item.category)
                }
              />
            ))}

          </div>

          {/* RESPONSE INFORMATION */}

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">

            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950 dark:text-cyan-400">
                <MessageSquare className="h-6 w-6" />
              </div>

              <div>
                <h3 className="font-bold">
                  Response Information
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Our team can reply directly to the email
                  address you provide. Response times may
                  vary depending on availability and the
                  nature of your inquiry.
                </p>
              </div>

            </div>
          </div>

          {/* PRIVACY INFORMATION */}

          <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900 dark:bg-teal-950/30">

            <div className="flex items-start gap-3">

              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-teal-600 dark:text-teal-400" />

              <div>

                <h3 className="text-sm font-bold text-teal-800 dark:text-teal-300">
                  Your privacy matters
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-teal-700 dark:text-teal-400">
                  Please do not include identifiable patient
                  records, passwords, authentication tokens
                  or confidential medical information in
                  your message.
                </p>

                <Link
                  href="/privacy"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                >
                  Privacy Information
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

              </div>
            </div>
          </div>

        </motion.div>

        {/* ================= CONTACT FORM ================= */}

        <motion.div
          id="message-form"
          initial={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : 20,
          }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
          }}
          className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-9"
        >

          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-500" />

          {/* CONTACT FORM BRANDING */}

          <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-6 dark:border-slate-800">

            <BrandIcon size="medium" />

            <div>

              <h3 className="text-xl font-extrabold leading-none tracking-tight">
                Clini
                <span className="text-teal-600 dark:text-teal-400">
                  Q
                </span>
              </h3>

              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                Contact & Support
              </p>

            </div>

          </div>

          <div className="mb-7">

            <h2 className="text-2xl font-bold tracking-tight">
              Send us a message
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Complete the form below to send your inquiry
              directly to the CliniQ team.
            </p>

          </div>

          <form
            onSubmit={handleSubmit}
            aria-busy={isSubmitting}
            className="space-y-5"
          >

            {/* HIDDEN SPAM PROTECTION FIELD */}

            <div
              aria-hidden="true"
              className="hidden"
            >
              <label htmlFor="contact-website">
                Website
              </label>

              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) =>
                  updateField("website", event.target.value)
                }
              />
            </div>

            {/* FULL NAME AND EMAIL */}

            <div className="grid gap-5 sm:grid-cols-2">

              <div>

                <label
                  htmlFor="contact-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Full Name{" "}
                  <span className="text-teal-500">*</span>
                </label>

                <div className="relative">

                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    disabled={isSubmitting}
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    className={`${inputClass} pl-11 pr-4`}
                  />

                </div>
              </div>

              <div>

                <label
                  htmlFor="contact-email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email Address{" "}
                  <span className="text-teal-500">*</span>
                </label>

                <div className="relative">

                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    disabled={isSubmitting}
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    className={`${inputClass} pl-11 pr-4`}
                  />

                </div>
              </div>

            </div>

            {/* INQUIRY CATEGORY */}

            <div>

              <label
                htmlFor="contact-category"
                className="mb-2 block text-sm font-semibold"
              >
                Inquiry Category
              </label>

              <div className="relative">

                <select
                  id="contact-category"
                  name="category"
                  value={form.category}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className={`${inputClass} cursor-pointer appearance-none pl-4 pr-10`}
                >

                  {categories.map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}

                </select>

                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              </div>
            </div>

            {/* SUBJECT */}

            <div>

              <label
                htmlFor="contact-subject"
                className="mb-2 block text-sm font-semibold"
              >
                Subject{" "}
                <span className="text-teal-500">*</span>
              </label>

              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                minLength={3}
                maxLength={subjectLimit}
                disabled={isSubmitting}
                aria-describedby="subject-help"
                placeholder="What would you like to discuss?"
                value={form.subject}
                onChange={(event) =>
                  updateField("subject", event.target.value)
                }
                className={`${inputClass} px-4`}
              />

              <p
                id="subject-help"
                className={`mt-2 text-right text-[11px] ${
                  form.subject.length > subjectLimit
                    ? "text-rose-500"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {form.subject.length}/{subjectLimit}
              </p>

            </div>

            {/* MESSAGE */}

            <div>

              <label
                htmlFor="contact-message"
                className="mb-2 block text-sm font-semibold"
              >
                Your Message{" "}
                <span className="text-teal-500">*</span>
              </label>

              <textarea
                id="contact-message"
                name="message"
                rows={6}
                required
                minLength={10}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={isSubmitting}
                aria-describedby="contact-message-help"
                placeholder="Tell us more about your question, feedback or collaboration idea..."
                value={form.message}
                onChange={(event) =>
                  updateField("message", event.target.value)
                }
                className={`${inputClass} resize-y px-4`}
              />

              <div
                id="contact-message-help"
                className="mt-2 flex justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400"
              >

                <span>Minimum 10 characters</span>

                <span
                  className={
                    form.message.length >= 1900
                      ? "text-amber-500"
                      : ""
                  }
                >
                  {form.message.length}/{MAX_MESSAGE_LENGTH}
                </span>

              </div>
            </div>

            {/* ================= FORM FEEDBACK ================= */}

            <AnimatePresence initial={false}>

              {/* SENDING STATUS */}

              {isSubmitting && (

                <motion.div
                  key="sending"
                  role="status"
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : -5,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                  className="rounded-xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-950/30"
                >

                  <div className="flex items-start gap-3">

                    <Loader2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />

                    <div>
                      <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">
                        Sending your message...
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-teal-700 dark:text-teal-400">
                        Please wait while we submit your
                        inquiry to the CliniQ team.
                      </p>
                    </div>

                  </div>

                  <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-teal-200 dark:bg-teal-900">

                    <motion.div
                      animate={
                        reduceMotion
                          ? undefined
                          : { x: ["-100%", "350%"] }
                      }
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="h-full w-1/3 rounded-full bg-teal-500"
                    />

                  </div>

                </motion.div>

              )}

              {/* ERROR STATUS */}

              {error && (

                <motion.div
                  key="error"
                  role="alert"
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : -5,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                  className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
                >

                  <AlertCircle className="h-5 w-5 shrink-0" />

                  <div>

                    <h3 className="text-sm font-bold">
                      Unable to submit message
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed">
                      {error}
                    </p>

                    <p className="mt-2 text-xs">
                      Your form information has been retained.
                    </p>

                  </div>

                </motion.div>

              )}

              {/* SUCCESS STATUS */}

              {success && (

                <motion.div
                  key="success"
                  role="status"
                  initial={{
                    opacity: 0,
                    scale: reduceMotion ? 1 : 0.98,
                    y: reduceMotion ? 0 : 8,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.3,
                  }}
                  className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900 dark:bg-emerald-950/40"
                >

                  <motion.div
                    initial={{
                      scale: reduceMotion ? 1 : 0.7,
                    }}
                    animate={{ scale: 1 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.3,
                    }}
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400"
                  >

                    <CheckCircle2 className="h-9 w-9" />

                  </motion.div>

                  <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-300">
                    Message Submitted Successfully!
                  </h3>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-emerald-700 dark:text-emerald-400">
                    Thank you for contacting CliniQ.
                    Your inquiry has been accepted by our
                    email service.
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-emerald-600 dark:text-emerald-500">
                    Our team can respond using your
                    submitted email address.
                  </p>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-400"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Send Another Message
                  </button>

                </motion.div>

              )}

            </AnimatePresence>

            {/* ================= SUBMIT BUTTON ================= */}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >

              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 motion-safe:animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />

                  {error ? "Try Sending Again" : "Send Message"}

                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}

            </button>

            {/* CLEAR FORM BUTTON */}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={resetForm}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >

              <RefreshCw className="h-3.5 w-3.5" />
              Clear Form

            </button>

            {/* FORM PRIVACY NOTICE */}

            <div className="flex items-start justify-center gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-950 dark:text-slate-400">

              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />

              <p>
                Your contact information and message are
                submitted to our backend and email service
                to process your inquiry. Please do not
                include sensitive clinical information.{" "}

                <Link
                  href="/privacy"
                  className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >
                  Privacy Policy
                </Link>
              </p>

            </div>

          </form>

        </motion.div>

      </section>

      {/* ================= HELPFUL RESOURCES ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Helpful Resources"
            title="Find the information you need"
            description="Explore CliniQ features, technical documentation and account assistance."
          />

          <div className="grid gap-6 md:grid-cols-3">

            {[
              {
                icon: BookOpen,
                title: "API Documentation",
                description:
                  "Explore the application endpoints, authentication and developer request examples.",
                href: "/docs",
                link: "View Documentation",
              },
              {
                icon: Sparkles,
                title: "Platform Features",
                description:
                  "Discover clinical entity extraction, document processing and interactive analytics.",
                href: "/features",
                link: "Explore Features",
              },
              {
                icon: ShieldCheck,
                title: "Account Assistance",
                description:
                  "Request password reset instructions if you are having trouble accessing your CliniQ account.",
                href: "/forgot-password",
                link: "Recover Account",
              },
            ].map((item) => (

              <motion.article
                key={item.title}
                whileHover={
                  reduceMotion ? undefined : { y: -5 }
                }
                className="group rounded-2xl border border-slate-200 bg-slate-50 p-7 transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-950"
              >

                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                  <item.icon className="h-7 w-7" />
                </div>

                <h3 className="text-lg font-bold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>

                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >
                  {item.link}

                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                </Link>

              </motion.article>

            ))}

          </div>
        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}

      <section
        id="faq"
        className="mx-auto max-w-3xl scroll-mt-24 px-6 py-20 lg:py-24"
      >

        <SectionHeading
          label="Frequently Asked Questions"
          title="How can we help?"
          description="Find answers to common questions about CliniQ, account access and collaboration."
        />

        <ContactFAQ />

      </section>

      {/* ================= COLLABORATION CTA ================= */}

      <section className="px-6 pb-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white sm:px-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[80px]" />

          <div className="relative">

            <div className="mb-8 flex flex-col items-center">

              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, -5, 0] }
                }
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <BrandIcon size="large" />
              </motion.div>

              <p className="mt-4 text-3xl font-extrabold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-100/70">
                Clinical NLP
              </p>

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Innovate. Collaborate. Transform.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-teal-100/70 sm:text-base">
              Explore opportunities with CliniQ to advance
              clinical documentation through artificial
              intelligence, academic research and modern
              software development.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >
                Learn About Us
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/integrations"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                Explore Integrations
                <ArrowUpRight className="h-4 w-4" />
              </Link>

            </div>

          </div>
        </div>
      </section>

      <PageFooter />

    </main>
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
        opacity: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 15,
      }}
      whileInView={{ opacity: 1, y: 0 }}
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

/* ================= ANIMATED CONTACT ILLUSTRATION ================= */

function ContactIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[440px]">

      <div
        aria-hidden="true"
        className="relative aspect-square"
      >

        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/20 blur-[80px]" />

        {/* OUTER ANIMATED RING */}

        <motion.div
          animate={
            reduceMotion ? undefined : { rotate: 360 }
          }
          transition={{
            duration: 40,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-[12%] rounded-full border border-dashed border-teal-300/25"
        >
          <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-teal-300 shadow-[0_0_15px_#5eead4]" />
        </motion.div>

        <div className="absolute inset-[22%] rounded-full border border-teal-300/20" />

        {/* CENTRAL CLINIQ LOGO */}

        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">

          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.05, 1] }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative flex h-32 w-32 flex-col items-center justify-center rounded-3xl border border-teal-300/40 bg-gradient-to-br from-teal-600/30 to-teal-800/50 shadow-2xl shadow-teal-500/20 backdrop-blur-xl sm:h-40 sm:w-40"
          >

            <BrandIcon size="large" />

            <span className="mt-2 text-lg font-extrabold tracking-tight text-white">
              Clini<span className="text-teal-300">Q</span>
            </span>

            <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl border border-teal-300/30 bg-teal-600 text-white shadow-xl">

              <MessageSquare className="h-5 w-5" />

            </div>

          </motion.div>

        </div>

        {/* FLOATING CONTACT ICONS */}

        {[
          {
            icon: Mail,
            label: "Email",
            position: "left-1/2 top-[10%]",
          },
          {
            icon: Headphones,
            label: "Support",
            position: "left-[86%] top-1/2",
          },
          {
            icon: Users,
            label: "Collaboration",
            position: "left-1/2 top-[90%]",
          },
          {
            icon: Code2,
            label: "Developers",
            position: "left-[14%] top-1/2",
          },
        ].map((item, index) => (

          <div
            key={item.label}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${item.position}`}
          >

            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -6, 0] }
              }
              transition={{
                duration: 3 + index * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-14 w-[70px] flex-col items-center justify-center rounded-2xl border border-teal-300/25 bg-slate-900/90 text-teal-300 shadow-xl backdrop-blur-xl sm:h-20 sm:w-24"
            >

              <item.icon className="h-6 w-6 sm:h-7 sm:w-7" />

              <span className="mt-2 text-[8px] text-teal-100/80 sm:text-[10px]">
                {item.label}
              </span>

            </motion.div>

          </div>

        ))}

      </div>

      {/* CLINIQ INFORMATION CARD */}

      <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">

        <div className="flex items-center gap-4">

          <BrandIcon size="medium" />

          <div>

            <h3 className="text-lg font-bold tracking-tight">
              Clini<span className="text-teal-300">Q</span>
            </h3>

            <p className="mt-1 text-xs text-teal-100/60">
              Connecting healthcare, technology and innovation.
            </p>

          </div>
        </div>
      </div>

    </div>
  );
}

/* ================= CONTACT INFORMATION CARD ================= */

function ContactCard({
  item,
  onSelect,
  disabled = false,
}: {
  item: (typeof contactOptions)[number];
  onSelect: () => void;
  disabled?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const Icon = item.icon;

  return (
    <motion.article
      whileHover={
        reduceMotion ? undefined : { y: -3 }
      }
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="flex items-start gap-4">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

          <Icon className="h-6 w-6" />

        </div>

        <div className="min-w-0 flex-1">

          <h3 className="font-bold">
            {item.title}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {item.description}
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={onSelect}
            className="group mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-teal-400"
          >

            {item.action}

            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

          </button>

        </div>

      </div>

    </motion.article>
  );
}

/* ================= FAQ ACCORDION ================= */

function ContactFAQ() {
  const [openIndex, setOpenIndex] =
    useState<number | null>(0);

  const reduceMotion = useReducedMotion();

  return (
    <div className="space-y-3">

      {faqs.map((faq, index) => (

        <div
          key={faq.question}
          className={`overflow-hidden rounded-2xl border transition-colors ${
            openIndex === index
              ? "border-teal-300 bg-teal-50/30 dark:border-teal-800 dark:bg-teal-950/20"
              : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          }`}
        >

          <button
            type="button"
            aria-expanded={openIndex === index}
            aria-controls={`contact-faq-${index}`}
            onClick={() =>
              setOpenIndex((previous) =>
                previous === index ? null : index
              )
            }
            className="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-semibold sm:text-base"
          >

            {faq.question}

            <ChevronDown
              className={`h-5 w-5 shrink-0 text-teal-500 transition-transform ${
                openIndex === index ? "rotate-180" : ""
              }`}
            />

          </button>

          <div id={`contact-faq-${index}`}>

            <AnimatePresence initial={false}>

              {openIndex === index && (

                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                  }}
                  className="overflow-hidden"
                >

                  <p className="px-5 pb-5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {faq.answer}
                  </p>

                </motion.div>

              )}

            </AnimatePresence>

          </div>

        </div>

      ))}

    </div>
  );
}

/* ================= PAGE FOOTER ================= */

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

          <div className="lg:col-span-2">

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="group flex w-fit items-center gap-3"
            >

              <div className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none">
                <BrandIcon size="medium" />
              </div>

              <div>

                <h3 className="text-xl font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">

                  Clini
                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>

                </h3>

                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Clinical NLP
                </p>

              </div>

            </Link>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Transforming clinical documentation into
              structured information through natural
              language processing and intelligent analytics.
            </p>

          </div>

          {/* FOOTER LINKS */}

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

        {/* FOOTER BOTTOM */}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>
            © {new Date().getFullYear()} CliniQ.
            All rights reserved.
          </p>

          <div className="flex items-center gap-2">

            <Activity className="h-4 w-4 text-teal-500" />

            <span>
              Healthcare Intelligence Platform
            </span>

          </div>

        </div>

      </div>

    </footer>
  );
}
