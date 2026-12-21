
import Image from "next/image";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  FileText,
  Newspaper,
  Sparkles,
  Activity,
} from "lucide-react";

import { blogPosts } from "../blogData";

/* ================= CLINIQ BRAND ICON ================= */

function BrandIcon({
  size = "medium",
}: {
  size?: "small" | "medium" | "large";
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
        className={`pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-[52%] -translate-y-[38%] object-contain ${currentSize.image}`}
      />
    </div>
  );
}

/* ================= BLOG ARTICLE PAGE ================= */

export default function BlogPost({
  params,
}: {
  params: { slug: string };
}) {
  const post = blogPosts.find(
    (item) => item.slug === params.slug
  );

  /* ================= ARTICLE NOT FOUND ================= */

  if (!post) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-6 py-24 text-slate-900 dark:bg-slate-950 dark:text-white">

        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">

          <div className="mb-8 flex flex-col items-center">

            <BrandIcon size="large" />

            <h2 className="mt-4 text-2xl font-bold tracking-tight">
              Clini
              <span className="text-teal-600 dark:text-teal-400">
                Q
              </span>
            </h2>

            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Clinical NLP
            </p>

          </div>

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <FileText className="h-8 w-8" />

          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Article not found
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            The article you are looking for may be unavailable
            or the requested link may be incorrect.
          </p>

          <Link
            href="/blog"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >

            <ArrowLeft className="h-4 w-4" />

            Back to CliniQ Blog

          </Link>

        </div>

      </main>
    );
  }

  /* ================= RELATED ARTICLES ================= */

  const relatedPosts = blogPosts
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3);

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= ARTICLE HERO ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-28">

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]" />

        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="relative mx-auto max-w-5xl">

          {/* BREADCRUMB */}

          <nav
            aria-label="Breadcrumb"
            className="mb-9 flex flex-wrap items-center gap-2 text-xs text-teal-100/60"
          >

            <Link
              href="/"
              className="transition-colors hover:text-white"
            >
              Home
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <Link
              href="/blog"
              className="transition-colors hover:text-white"
            >
              Blog
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <span className="text-teal-300">
              Article
            </span>

          </nav>

          {/* CLINIQ BRAND */}

          <Link
            href="/"
            aria-label="CliniQ homepage"
            className="mb-8 inline-flex items-center gap-4"
          >

            <BrandIcon size="large" />

            <div>

              <p className="text-3xl font-bold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                Clinical NLP
              </p>

            </div>

          </Link>

          <div className="mb-6 flex w-fit items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">

            <Newspaper className="h-4 w-4" />

            CLINIQ INSIGHTS

          </div>

          {/* ARTICLE TITLE */}

          <h1 className="max-w-5xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">

            {post.title}

          </h1>

          {/* ARTICLE AUTHOR BRANDING */}

          <div className="mt-8 flex flex-wrap items-center gap-4">

            <BrandIcon size="medium" />

            <div>

              <p className="text-sm font-bold">

                Clini<span className="text-teal-300">Q</span>{" "}
                Team

              </p>

              <p className="mt-1 text-xs text-teal-100/60">
                Clinical NLP · Healthcare Intelligence
              </p>

            </div>

          </div>

          <Link
            href="/blog"
            className="group mt-9 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
          >

            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

            Back to All Articles

          </Link>

        </div>

      </section>

      {/* ================= ARTICLE CONTENT ================= */}

      <section className="mx-auto max-w-5xl px-6 py-12 lg:py-16">

        <article className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10 lg:p-14">

          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-500" />

          <div className="mb-8 flex items-center gap-3 border-b border-slate-200 pb-6 dark:border-slate-800">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <BookOpen className="h-5 w-5" />

            </div>

            <div>

              <h2 className="text-sm font-bold">
                Article Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                CliniQ Knowledge Hub
              </p>

            </div>

          </div>

          {/* EXISTING ARTICLE CONTENT */}

          <div className="whitespace-pre-line break-words text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-9">

            {post.content}

          </div>

          {/* ARTICLE FOOTER */}

          <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-slate-200 pt-7 dark:border-slate-800">

            <div className="flex items-center gap-3">

              <BrandIcon size="medium" />

              <div>

                <p className="text-sm font-bold">

                  Clini

                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>{" "}

                  Insights

                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Healthcare, AI and clinical documentation
                </p>

              </div>

            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-teal-600 transition-colors hover:border-teal-400 dark:border-slate-700 dark:text-teal-400"
            >

              <ArrowLeft className="h-4 w-4" />

              All Articles

            </Link>

          </div>

        </article>

      </section>

      {/* ================= RELATED ARTICLES ================= */}

      {relatedPosts.length > 0 && (

        <section className="border-y border-slate-200 bg-white px-6 py-16 dark:border-slate-800 dark:bg-slate-900/50">

          <div className="mx-auto max-w-7xl">

            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">

              <div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
                  CliniQ Knowledge Hub
                </p>

                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Continue exploring
                </h2>

              </div>

              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400"
              >

                View All Articles

                <ArrowRight className="h-4 w-4" />

              </Link>

            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {relatedPosts.map((item) => (

                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950 motion-reduce:transform-none"
                >

                  <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800">

                    <div className="absolute h-32 w-32 rounded-full border border-white/10" />

                    <div className="absolute h-44 w-44 rounded-full border border-dashed border-white/10" />

                    <div className="absolute h-28 w-28 rounded-full bg-teal-400/20 blur-[50px]" />

                    <div className="relative">

                      <BrandIcon size="large" />

                    </div>

                    <Sparkles className="absolute right-6 top-6 h-6 w-6 text-teal-300/40" />

                    <Activity className="absolute bottom-6 left-6 h-7 w-7 text-teal-300/40" />

                  </div>

                  <div className="p-6">

                    <p className="mb-3 text-xs font-semibold text-teal-600 dark:text-teal-400">
                      CliniQ Insights
                    </p>

                    <h3 className="text-xl font-bold leading-snug">
                      {item.title}
                    </h3>

                    <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400">

                      Read Article

                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                    </div>

                  </div>

                </Link>

              ))}

            </div>

          </div>

        </section>

      )}

      {/* ================= CALL TO ACTION ================= */}

      <section className="px-6 py-16 lg:py-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-14 text-center text-white sm:px-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[80px]" />

          <div className="relative">

            <div className="mb-7 flex flex-col items-center">

              <BrandIcon size="large" />

              <p className="mt-4 text-3xl font-bold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                Clinical NLP
              </p>

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Discover clinical intelligence with CliniQ.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-teal-100/70">
              Explore natural language processing, clinical entity
              extraction and intelligent document analysis through
              our clinical workspace.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                Get Started

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </Link>

              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                Explore Features

                <ArrowUpRight className="h-4 w-4" />

              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ================= FOOTER ================= */}

      <PageFooter />

    </main>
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
              className="flex w-fit items-center gap-3"
            >

              <BrandIcon size="medium" />

              <div>

                <h3 className="text-2xl font-bold tracking-tight">

                  Clini

                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>

                </h3>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Clinical NLP
                </p>

              </div>

            </Link>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Transforming clinical documentation into structured
              information through natural language processing.
            </p>

          </div>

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

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>
            © {new Date().getFullYear()} CliniQ. All rights reserved.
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
