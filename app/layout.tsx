import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./landing.css";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import { isTutorV2Enabled } from "@/lib/tutor-flags";
import { Analytics } from "@/components/Analytics";
import { CookieBanner } from "@/components/CookieBanner";

const inter = localFont({
  src: [{ path: "./fonts/inter-latin-wght.woff2", weight: "100 900", style: "normal" }],
  display: "swap",
  variable: "--font-inter",
  preload: true,
  adjustFontFallback: "Arial",
});

const MOTION_GATE_SCRIPT =
  'try{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("m")}catch(e){}';

const siteUrl = "https://tutor.dobeu.net";
const title = "Learn with Dobeu: a 1-on-1 session to set up AI on your tools";
const description =
  "One live, online, 1-on-1 session to set up AI workflows on the tools you already use.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s · Learn with Dobeu",
  },
  description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  alternates: { canonical: siteUrl },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "Learn with Dobeu",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Dobeu, one session" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Dobeu, one session" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MOTION_GATE_SCRIPT }} />
      </head>
      <body
        className="font-sans"
        {...(isTutorV2Enabled() ? { "data-tutor-v2": "on" } : {})}
      >
        {children}
        <Analytics />
        <CookieBanner />
      </body>
    </html>
  );
}
