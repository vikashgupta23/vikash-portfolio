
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
    images: [
      {
        url: "/profile.webp",
        width: 800,
        height: 800,
        alt: "Vikash Gupta",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Vikash Gupta | Official Portfolio",
    description:
      "Explore Vikash Gupta's portfolio, projects, skills and achievements.",
    images: ["/profile.webp"],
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

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",

  name: "Vikash Gupta",

  url: "https://vikash-portfolio-9k33.vercel.app",

  image: "https://vikash-portfolio-9k33.vercel.app/profile.webp",

  description:
    "Official portfolio of Vikash Gupta showcasing his skills, projects, achievements and professional journey.",

  sameAs: [
    "https://github.com/vikashgupta23",
    "https://www.linkedin.com/in/vikash-gupta-navgurukul/",
  ],

  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": "https://vikash-portfolio-9k33.vercel.app",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
