import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./tokens.css";
import "./landing.css";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/structured-data";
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

const title = "Learn with Dobeu: a 1-on-1 session to set up a task you repeat";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s · Learn with Dobeu",
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Dobeu, one session" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE_DESCRIPTION,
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
