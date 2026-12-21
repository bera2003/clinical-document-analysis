
import type React from "react";
import type { Metadata, Viewport } from "next";

import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";

import "./globals.css";

import Navbar from "@/components/Navbar";
import PageLoader from "@/components/PageLoader";

import { AuthProvider } from "@/context/AuthContext";
import Providers from "./providers";

/* ================= APPLICATION METADATA ================= */

export const metadata: Metadata = {
  title: {
    default: "CliniQ | Clinical NLP",
    template: "%s | CliniQ",
  },

  description:
    "CliniQ improves healthcare delivery through NLP-driven clinical documentation, transforming unstructured clinical documents into structured and meaningful information.",

  applicationName: "CliniQ",

  keywords: [
    "CliniQ",
    "Clinical NLP",
    "Healthcare AI",
    "Natural Language Processing",
    "Clinical Documentation",
    "Medical Entity Extraction",
    "Clinical Document Analysis",
    "Healthcare Intelligence",
    "Electronic Health Records",
    "FHIR Integration",
    "Clinical Summary",
  ],

  generator: "Next.js",

  /* ================= APPLICATION ICON ================= */

  icons: {
    icon: [
      {
        url: "/cliniq-logo.webp",
        type: "image/webp",
      },
    ],

    shortcut: "/cliniq-logo.webp",
  },

  /* ================= OPEN GRAPH ================= */

  openGraph: {
    title: "CliniQ | Clinical NLP & Healthcare Intelligence",

    description:
      "Transform clinical documents into structured healthcare information through natural language processing, clinical summaries and interactive analytics.",

    siteName: "CliniQ",

    type: "website",
  },

  /* ================= TWITTER METADATA ================= */

  twitter: {
    card: "summary",

    title: "CliniQ | Clinical NLP",

    description:
      "Intelligent clinical document analysis powered by natural language processing.",
  },
};

/* ================= VIEWPORT CONFIGURATION ================= */

export const viewport: Viewport = {
  width: "device-width",

  initialScale: 1,

  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "#f8fafc",
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: "#020617",
    },
  ],
};

/* ================= ROOT LAYOUT ================= */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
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

        {/* ================= GLOBAL PROVIDERS ================= */}

        <Providers>

          <AuthProvider>

            {/* ================= GLOBAL NAVIGATION ================= */}

            <Navbar />

            {/* ================= APPLICATION CONTENT ================= */}

            <Suspense
              fallback={
                <PageLoader message="Preparing your experience..." />
              }
            >

              {children}

            </Suspense>

            {/* ================= VERCEL ANALYTICS ================= */}

            <Analytics />

          </AuthProvider>

        </Providers>

      </body>

    </html>
  );
}
