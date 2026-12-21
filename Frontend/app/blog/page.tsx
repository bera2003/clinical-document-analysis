
"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Brain,
  HeartPulse,
  ShieldCheck,
  FileText,
  Search,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Sparkles,
  Activity,
  Database,
  Layers,
  X,
  Newspaper,
  Bookmark,
  CheckCircle2,
  Network,
} from "lucide-react";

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

/* ================= BLOG DATA ================= */

const featuredPost = {
  title: "How AI is Transforming Clinical Decision-Making",
  description:
    "Explore how artificial intelligence and natural language processing can help healthcare professionals organize complex clinical information and support informed decision-making.",
  slug: "ai-clinical-decision-making",
  category: "Artificial Intelligence",
  icon: Brain,
  gradient: "from-slate-950 via-teal-950 to-teal-700",
  preview:
    "Clinical documents contain valuable information that can be difficult to review manually. Artificial intelligence and natural language processing offer approaches to identifying relevant entities, organizing information and supporting clinical document review. Human oversight remains essential when interpreting AI-generated results.",
};

const posts = [
  {
    title: "The Future of AI in Healthcare",
    description:
      "A look into emerging technologies shaping the next generation of healthcare innovation.",
    slug: "future-of-ai",
    category: "Artificial Intelligence",
    icon: HeartPulse,
    gradient: "from-slate-950 via-blue-950 to-cyan-700",
    preview:
      "Artificial intelligence is opening new opportunities in healthcare information management, clinical research and digital workflows. Responsible development and careful evaluation are important as these technologies continue to evolve.",
  },
  {
    title: "Why Clinical Data Needs Structure",
    description:
      "Understanding the importance of transforming unstructured clinical notes into meaningful information.",
    slug: "clinical-data-structure",
    category: "Clinical NLP",
    icon: Database,
    gradient: "from-slate-950 via-teal-950 to-emerald-700",
    preview:
      "Clinical notes often contain important information in unstructured text. Natural language processing can help identify supported entities and organize information into formats that are easier to search, review and analyze.",
  },
  {
    title: "Security in Healthcare AI",
    description:
      "Exploring responsible practices for protecting sensitive healthcare information.",
    slug: "security-in-healthcare",
    category: "Security & Privacy",
    icon: ShieldCheck,
    gradient: "from-slate-950 via-violet-950 to-indigo-700",
    preview:
      "Healthcare AI applications require careful attention to privacy, authentication, access management and responsible data handling. Security controls should be evaluated before processing sensitive clinical information.",
  },
];

const categories = [
  "All Articles",
  "Artificial Intelligence",
  "Clinical NLP",
  "Security & Privacy",
];

type Article = typeof featuredPost | (typeof posts)[number];

const allPosts: Article[] = [featuredPost, ...posts];

/* ================= MAIN BLOG PAGE ================= */

export default function Blog() {
  const reduceMotion = useReducedMotion();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Articles");

  const [preview, setPreview] = useState<Article | null>(null);

  const [saved, setSaved] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  /* ================= FILTER ARTICLES ================= */

  const filteredPosts = allPosts.filter((post) => {
    const matchesCategory =
      category === "All Articles" || post.category === category;

    const matchesSearch =
      `${post.title} ${post.description} ${post.category}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesSaved =
      !showSaved || saved.includes(post.slug);

    return matchesCategory && matchesSearch && matchesSaved;
  });

  /* ================= BOOKMARK ARTICLE ================= */

  const toggleSave = (slug: string) => {
    setSaved((previous) =>
      previous.includes(slug)
        ? previous.filter((item) => item !== slug)
        : [...previous, slug]
    );
  };

  /* ================= CLEAR FILTERS ================= */

  const clearFilters = () => {
    setSearch("");
    setCategory("All Articles");
    setShowSaved(false);
  };

  /* ================= OPEN AND CLOSE PREVIEW ================= */

  const openPreview = (post: Article) => {
    setPreview(post);
  };

  const closePreview = () => {
    setPreview(null);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-28">

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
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
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
          >

            {/* CLINIQ BRAND */}

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="mb-8 inline-flex items-center gap-4"
            >
              <BrandIcon size="large" priority />

              <div>

                <p className="text-3xl font-bold tracking-tight text-white">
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

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

              Ideas shaping the future of

              <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">
                Healthcare AI.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">
              Explore research, innovations and perspectives at the
              intersection of artificial intelligence, clinical
              documentation and modern healthcare technology.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#articles"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 motion-reduce:transform-none"
              >
                Explore Articles
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href="#featured"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                <BookOpen className="h-4 w-4" />
                Featured Article
              </a>

            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-xs text-teal-100/70">

              {[
                "AI Innovation",
                "Clinical Research",
                "Healthcare Technology",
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

          <BlogIllustration />

        </div>

      </section>

      {/* ================= BLOG OVERVIEW ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: Newspaper,
              title: `${allPosts.length} Articles`,
              desc: "Explore our collection",
            },
            {
              icon: Layers,
              title: `${categories.length - 1} Categories`,
              desc: "Specialized topics",
            },
            {
              icon: Brain,
              title: "AI & NLP",
              desc: "Intelligent technology",
            },
            {
              icon: HeartPulse,
              title: "Healthcare",
              desc: "Clinical perspectives",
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

      {/* ================= FEATURED ARTICLE ================= */}

      <section
        id="featured"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 lg:py-24"
      >

        <div className="mb-8">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <Sparkles className="h-4 w-4" />

            Editor&apos;s Selection

          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Featured Article
          </h2>

        </div>

        <motion.article
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
          className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-2"
        >

          <ArticleArtwork post={featuredPost} large />

          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">

            <div className="mb-5 flex flex-wrap items-center gap-3">

              <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                Featured
              </span>

              <span className="text-xs text-slate-500 dark:text-slate-400">
                {featuredPost.category}
              </span>

            </div>

            <h3 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {featuredPost.title}
            </h3>

            <p className="mt-5 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
              {featuredPost.description}
            </p>

            {/* ARTICLE AUTHOR */}

            <div className="mt-6 flex items-center gap-3">

              <BrandIcon size="medium" />

              <div>

                <p className="text-sm font-bold">
                  Clini
                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>{" "}
                  Team
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Clinical NLP · Healthcare Intelligence
                </p>

              </div>

            </div>

            <div className="mt-8 flex flex-wrap gap-3">

              <Link
                href={`/blog/${featuredPost.slug}`}
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-3.5 text-sm font-semibold text-white hover:brightness-110"
              >
                Read Full Article
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              {/* WORKING FEATURED ARTICLE PREVIEW */}

              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => openPreview(featuredPost)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold transition-colors hover:border-teal-400 hover:bg-teal-50 dark:border-slate-700 dark:hover:bg-teal-950"
              >
                <BookOpen className="h-4 w-4 text-teal-500" />
                Quick Preview
              </button>

            </div>

          </div>

        </motion.article>

      </section>

      {/* ================= ARTICLE COLLECTION ================= */}

      <section
        id="articles"
        className="scroll-mt-24 border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-10 max-w-3xl text-center">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <BookOpen className="h-4 w-4" />

              CliniQ Knowledge Hub

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Explore our latest insights
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
              Discover perspectives on clinical NLP, artificial
              intelligence and responsible healthcare technology.
            </p>

          </div>

          {/* SEARCH AND FILTERS */}

          <div className="mb-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

              <div className="relative flex-1">

                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  aria-label="Search articles"
                  placeholder="Search articles, topics or keywords..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 dark:border-slate-700 dark:bg-slate-900"
                />

              </div>

              <button
                type="button"
                aria-pressed={showSaved}
                onClick={() =>
                  setShowSaved((previous) => !previous)
                }
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors ${
                  showSaved
                    ? "border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400"
                    : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                }`}
              >

                <Bookmark className="h-4 w-4" />

                Saved ({saved.length})

              </button>

            </div>

            <div className="mt-5 flex flex-wrap gap-2">

              {categories.map((item) => (

                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                    category === item
                      ? "bg-teal-600 text-white shadow-md"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >

                  {item}

                </button>

              ))}

            </div>

          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <p
              aria-live="polite"
              className="text-sm text-slate-500 dark:text-slate-400"
            >
              Showing {filteredPosts.length} of {allPosts.length} articles
            </p>

            {(search ||
              category !== "All Articles" ||
              showSaved) && (

              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400"
              >

                <X className="h-4 w-4" />

                Clear Filters

              </button>

            )}

          </div>

          {/* ================= BLOG CARDS ================= */}

          {filteredPosts.length > 0 ? (

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              <AnimatePresence>

                {filteredPosts.map((post) => (

                  <motion.article
                    layout={!reduceMotion}
                    key={post.slug}
                    initial={{
                      opacity: 0,
                      y: reduceMotion ? 0 : 15,
                    }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    whileHover={
                      reduceMotion
                        ? undefined
                        : { y: -5 }
                    }
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                    }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                  >

                    <div className="relative">

                      <ArticleArtwork post={post} />

                      <button
                        type="button"
                        aria-label={
                          saved.includes(post.slug)
                            ? "Remove bookmark"
                            : "Bookmark article"
                        }
                        aria-pressed={saved.includes(post.slug)}
                        onClick={() => toggleSave(post.slug)}
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/40 text-white backdrop-blur-md transition-colors hover:bg-teal-600"
                      >

                        <Bookmark
                          className={`h-5 w-5 ${
                            saved.includes(post.slug)
                              ? "fill-teal-300 text-teal-300"
                              : ""
                          }`}
                        />

                      </button>

                    </div>

                    <div className="flex flex-1 flex-col p-6">

                      <div className="mb-4">

                        <span className="rounded-full bg-teal-50 px-3 py-1.5 text-[11px] font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                          {post.category}
                        </span>

                      </div>

                      <h3 className="text-xl font-bold leading-snug">
                        {post.title}
                      </h3>

                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                        {post.description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">

                        <Link
                          href={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-2 text-sm font-bold text-teal-600 dark:text-teal-400"
                        >

                          Read Article

                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                        </Link>

                        {/* WORKING ARTICLE PREVIEW BUTTON */}

                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={() => openPreview(post)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-600 dark:border-slate-700 dark:hover:bg-teal-950 dark:hover:text-teal-400"
                        >

                          <BookOpen className="h-3.5 w-3.5" />

                          Preview

                        </button>

                      </div>

                    </div>

                  </motion.article>

                ))}

              </AnimatePresence>

            </div>

          ) : (

            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-950">

              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                {showSaved ? (
                  <Bookmark className="h-8 w-8" />
                ) : (
                  <Search className="h-8 w-8" />
                )}

              </div>

              <h3 className="text-xl font-bold">

                {showSaved
                  ? "No matching saved articles"
                  : "No articles found"}

              </h3>

              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Try changing your search or selecting another category.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
              >

                Explore All Articles

              </button>

            </div>

          )}

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Bookmarks are available during your current page session.
          </p>

        </div>

      </section>

      {/* ================= EXPLORE TOPICS ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">

        <div className="mx-auto mb-10 max-w-3xl text-center">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <Layers className="h-4 w-4" />

            Explore by Topic

          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Discover what interests you
          </h2>

        </div>

        <div className="grid gap-6 md:grid-cols-3">

          {[
            {
              icon: Brain,
              title: "Artificial Intelligence",
              desc:
                "Explore the role of intelligent systems in modern healthcare.",
              color:
                "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
            },
            {
              icon: FileText,
              title: "Clinical NLP",
              desc:
                "Understand clinical text processing and structured information.",
              color:
                "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
            },
            {
              icon: ShieldCheck,
              title: "Security & Privacy",
              desc:
                "Explore responsible data handling and healthcare information protection.",
              color:
                "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400",
            },
          ].map((item) => {

            const count = allPosts.filter(
              (post) => post.category === item.title
            ).length;

            return (

              <motion.a
                key={item.title}
                href="#articles"
                onClick={() => {
                  setCategory(item.title);
                  setSearch("");
                  setShowSaved(false);
                }}
                whileHover={
                  reduceMotion
                    ? undefined
                    : { y: -5 }
                }
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
              >

                <div
                  className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${item.color}`}
                >

                  <item.icon className="h-7 w-7" />

                </div>

                <h3 className="text-lg font-bold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>

                <div className="mt-5 flex items-center justify-between text-sm font-semibold text-teal-600 dark:text-teal-400">

                  <span>
                    {count} {count === 1 ? "Article" : "Articles"}
                  </span>

                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                </div>

              </motion.a>

            );
          })}

        </div>

      </section>

      {/* ================= CALL TO ACTION ================= */}

      <section className="px-6 pb-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white sm:px-12">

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

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Turn knowledge into intelligent workflows.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-teal-100/70 sm:text-base">
              Go beyond reading about clinical NLP. Discover how
              CliniQ transforms clinical documents into structured
              information through natural language processing.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                Get Started with CliniQ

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

      <PageFooter />

      {/* ================= ARTICLE PREVIEW MODAL ================= */}

      {preview && (

        <ArticlePreviewModal
          key={preview.slug}
          post={preview}
          onClose={closePreview}
          isSaved={saved.includes(preview.slug)}
          onToggleSave={() => toggleSave(preview.slug)}
        />

      )}

    </main>
  );
}

/* ================= WORKING ARTICLE PREVIEW MODAL ================= */

function ArticlePreviewModal({
  post,
  onClose,
  isSaved,
  onToggleSave,
}: {
  post: Article;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: () => void;
}) {
  const reduceMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDialogElement>(null);

  /* OPEN NATIVE MODAL AND LOCK BACKGROUND SCROLL */

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="article-preview-title"
      aria-describedby="article-preview-description"
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-4xl overflow-y-auto rounded-3xl border-0 bg-transparent p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm dark:text-white"
    >

      <motion.div
        initial={{
          opacity: 0,
          scale: reduceMotion ? 1 : 0.95,
          y: reduceMotion ? 0 : 20,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
          ease: "easeOut",
        }}
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
      >

        {/* MODAL HEADER */}

        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">

          <div className="flex min-w-0 items-center gap-3">

            <BrandIcon size="medium" />

            <div>

              <p className="text-sm font-bold sm:text-base">

                Clini
                <span className="text-teal-600 dark:text-teal-400">
                  Q
                </span>{" "}

                Article Preview

              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Clinical NLP · Knowledge Hub
              </p>

            </div>

          </div>

          <button
            type="button"
            aria-label="Close article preview"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >

            <X className="h-5 w-5" />

          </button>

        </div>

        {/* MODAL CONTENT */}

        <div className="grid lg:grid-cols-[0.85fr_1.15fr]">

          <ArticleArtwork post={post} large />

          <div className="flex flex-col justify-center p-6 sm:p-8">

            <div className="mb-4 flex flex-wrap items-center gap-2">

              <span className="rounded-full bg-teal-50 px-3 py-1.5 text-[11px] font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                {post.category}
              </span>

              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">

                <BookOpen className="h-3.5 w-3.5" />

                Quick Preview

              </span>

            </div>

            <h2
              id="article-preview-title"
              className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
            >

              {post.title}

            </h2>

            <p
              id="article-preview-description"
              className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-300 sm:leading-8"
            >

              {post.preview}

            </p>

            {/* AUTHOR INFORMATION */}

            <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">

              <BrandIcon size="small" />

              <div>

                <p className="text-xs font-semibold">

                  Clini
                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>{" "}

                  Team

                </p>

                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  Healthcare Intelligence
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* MODAL FOOTER */}

        <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950 sm:flex-row sm:items-center sm:justify-between sm:px-6">

          <button
            type="button"
            aria-pressed={isSaved}
            onClick={onToggleSave}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
              isSaved
                ? "border-teal-300 bg-teal-50 text-teal-600 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-400"
                : "border-slate-200 bg-white text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >

            <Bookmark
              className={`h-4 w-4 ${
                isSaved ? "fill-current" : ""
              }`}
            />

            {isSaved ? "Article Saved" : "Save Article"}

          </button>

          <Link
            href={`/blog/${post.slug}`}
            onClick={onClose}
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/15 transition-all hover:brightness-110"
          >

            Continue Reading

            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

          </Link>

        </div>

      </motion.div>

    </dialog>
  );
}

/* ================= ANIMATED BLOG ILLUSTRATION ================= */

function BlogIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[460px]">

      <div className="absolute inset-10 rounded-full bg-teal-500/20 blur-[90px]" />

      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -8, 0] }
        }
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative rounded-3xl border border-white/15 bg-white/5 p-6 shadow-2xl backdrop-blur-xl"
      >

        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-5">

          <div className="flex items-center gap-3">

            <BrandIcon size="medium" />

            <div>

              <p className="text-sm font-bold">
                Clini<span className="text-teal-300">Q</span>{" "}
                Insights
              </p>

              <p className="mt-1 text-xs text-teal-100/60">
                Knowledge & Innovation
              </p>

            </div>

          </div>

          <BookOpen className="h-5 w-5 text-teal-300" />

        </div>

        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-teal-300/20 bg-gradient-to-br from-slate-950 to-teal-800">

          <div className="absolute h-36 w-36 rounded-full border border-teal-300/20" />

          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { rotate: 360 }
            }
            transition={{
              duration: 35,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute h-44 w-44 rounded-full border border-dashed border-teal-300/20"
          />

          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.08, 1] }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="flex h-24 w-24 items-center justify-center rounded-3xl border border-teal-300/30 bg-teal-500/20 shadow-xl shadow-teal-500/20"
          >

            <Brain className="h-14 w-14 text-teal-200" />

          </motion.div>

          <HeartPulse className="absolute left-6 top-6 h-7 w-7 text-teal-300/60" />

          <Network className="absolute bottom-6 right-6 h-7 w-7 text-teal-300/60" />

        </div>

        <div className="mt-5">

          <span className="rounded-full bg-teal-400/15 px-3 py-1 text-[10px] font-semibold text-teal-300">
            Featured Article
          </span>

          <h3 className="mt-3 text-lg font-bold">
            The intersection of AI and healthcare.
          </h3>

          <div className="mt-3 space-y-2">

            <div className="h-2 w-full rounded-full bg-white/10" />

            <div className="h-2 w-4/5 rounded-full bg-white/10" />

            <div className="h-2 w-3/5 rounded-full bg-white/10" />

          </div>

        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">

          {[
            { icon: Brain, label: "AI" },
            { icon: FileText, label: "NLP" },
            { icon: ShieldCheck, label: "Privacy" },
          ].map((item) => (

            <div
              key={item.label}
              className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3"
            >

              <item.icon className="h-6 w-6 text-teal-300" />

              <span className="text-xs text-teal-100/70">
                {item.label}
              </span>

            </div>

          ))}

        </div>

      </motion.div>

    </div>
  );
}

/* ================= CUSTOM ARTICLE ARTWORK ================= */

function ArticleArtwork({
  post,
  large = false,
}: {
  post: Article;
  large?: boolean;
}) {
  const Icon = post.icon;
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${post.gradient} ${
        large
          ? "min-h-[220px] sm:min-h-[300px] lg:min-h-[380px]"
          : "h-52"
      }`}
    >

      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="absolute h-52 w-52 rounded-full border border-white/10" />

      <div className="absolute h-64 w-64 rounded-full border border-dashed border-white/10" />

      <div className="absolute h-80 w-80 rounded-full border border-white/5" />

      <div className="absolute h-40 w-40 rounded-full bg-cyan-400/20 blur-[65px]" />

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
        className={`relative flex items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur-xl ${
          large
            ? "h-28 w-28 sm:h-36 sm:w-36"
            : "h-24 w-24"
        }`}
      >

        <Icon
          className={`${
            large
              ? "h-16 w-16 sm:h-20 sm:w-20"
              : "h-12 w-12"
          } text-teal-100`}
        />

      </motion.div>

      {/* CLINIQ ARTICLE BRANDING */}

      <div className="absolute bottom-4 left-4 flex items-center gap-2">

        <BrandIcon size="small" />

        <div>

          <p className="text-sm font-bold tracking-tight text-white">
            Clini<span className="text-teal-300">Q</span>
          </p>

          <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.15em] text-white/60">
            Clinical NLP
          </p>

        </div>

      </div>

      <Sparkles className="absolute right-8 top-8 h-6 w-6 text-white/20" />

      <Activity className="absolute bottom-8 right-8 h-8 w-8 text-white/20" />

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

            <span>Healthcare Intelligence Platform</span>

          </div>

        </div>

      </div>

    </footer>
  );
}
