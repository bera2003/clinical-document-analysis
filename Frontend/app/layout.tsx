
import type React from "react"
import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { Stethoscope, Loader2 } from "lucide-react"

import "./globals.css"
import Navbar from "@/components/Navbar"
import { AuthProvider } from "@/context/AuthContext"
import Providers from "./providers"

export const metadata: Metadata = {
  title: {
    default: "Clinical NLP | Healthcare Intelligence Platform",
    template: "%s | Clinical NLP",
  },
  description:
    "Improving healthcare delivery through NLP-driven clinical documentation. Transform unstructured clinical documents into structured information using natural language processing.",
  applicationName: "Clinical NLP",
  keywords: [
    "Clinical NLP",
    "Healthcare AI",
    "Natural Language Processing",
    "Clinical Documentation",
    "Medical Entity Extraction",
    "Clinical Document Analysis",
    "Healthcare Intelligence",
  ],
  generator: "Next.js",
  openGraph: {
    title: "Clinical NLP | Healthcare Intelligence Platform",
    description:
      "Transforming clinical documentation into structured information through natural language processing.",
    siteName: "Clinical NLP",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Clinical NLP | Healthcare Intelligence Platform",
    description:
      "Intelligent clinical document analysis powered by natural language processing.",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`
          ${GeistSans.variable}
          ${GeistMono.variable}
          min-h-screen
          font-sans
          antialiased
          bg-slate-50
          text-slate-900
          dark:bg-slate-950
          dark:text-slate-100
          selection:bg-teal-500/20
          selection:text-teal-900
          dark:selection:text-teal-200
        `}
      >
        <Providers>
          <AuthProvider>

            {/* GLOBAL NAVIGATION */}
            <Navbar />

            {/* APPLICATION CONTENT */}
            <Suspense fallback={<GlobalLoading />}>
              {children}
            </Suspense>

            {/* VERCEL ANALYTICS */}
            <Analytics />

          </AuthProvider>
        </Providers>
      </body>
    </html>
  )
}

/* GLOBAL LOADING EXPERIENCE */

function GlobalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-slate-50 px-6 dark:bg-slate-950"
    >
      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/10 blur-[100px]" />

      <div className="relative flex flex-col items-center text-center">

        {/* BRAND LOGO */}
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-xl shadow-teal-500/20">
          <Stethoscope className="h-10 w-10" />
        </div>

        {/* BRAND NAME */}
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Clinical{" "}
          <span className="text-teal-600 dark:text-teal-400">
            NLP
          </span>
        </h2>

        <p className="mt-2 text-xs font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Healthcare Intelligence
        </p>

        {/* LOADING INDICATOR */}
        <Loader2 className="mt-8 h-7 w-7 animate-spin text-teal-500 motion-reduce:animate-none" />

        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Preparing your experience...
        </p>

      </div>
    </div>
  )
}
