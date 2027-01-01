
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vikash-portfolio-9k33.vercel.app"),

  title: {
    default: "Vikash Gupta | Official Portfolio",
    template: "%s | Vikash Gupta",
  },

  description:
    "Welcome to the official portfolio of Vikash Gupta. Explore his professional journey, skills, projects, achievements, certifications and experience.",

  applicationName: "Vikash Gupta Portfolio",

  keywords: [
    "Vikash Gupta",
    "Vikash Gupta Portfolio",
    "Vikash Gupta NavGurukul",
    "Vikash Gupta Projects",
    "Vikash Gupta Skills",
    "Vikash Gupta Experience",
    "Vikash Gupta Computer Operator",
    "Official Portfolio of Vikash Gupta",
  ],

  authors: [{ name: "Vikash Gupta" }],
  creator: "Vikash Gupta",
  publisher: "Vikash Gupta",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Vikash Gupta | Official Portfolio",
    description:
      "Explore Vikash Gupta's skills, projects, professional journey, achievements and certifications.",
    url: "https://vikash-portfolio-9k33.vercel.app",
    siteName: "Vikash Gupta Portfolio",
    type: "website",
    locale: "en_IN",
  },

  twitter: {
    card: "summary_large_image",
    title: "Vikash Gupta | Official Portfolio",
    description:
      "Explore Vikash Gupta's portfolio, projects, skills and achievements.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
