import type { Metadata } from "next";
import { Nunito, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import { isTutorV2Enabled } from "@/lib/tutor-flags";
import { Analytics } from "@/components/Analytics";
import { CookieBanner } from "@/components/CookieBanner";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "700"],
});

const siteUrl = "https://tutor.dobeu.net";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Learn with Dobeu \u2014 1-on-1 help setting up AI for your business",
    template: "%s \u00b7 Learn with Dobeu",
  },
  description:
    "Personalized 1-on-1 coaching on putting AI to work: pick the right tools, build real automations, and learn workflows that stick. Request a 1-on-1 session.",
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
    title: "Learn with Dobeu \u2014 1-on-1 help setting up AI",
    description:
      "Hands-on, personalized coaching on setting up AI for your business. We build it together on your actual stack. Request a 1-on-1 session.",
    url: siteUrl,
    siteName: "Learn with Dobeu",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Dobeu, one session" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Learn with Dobeu \u2014 1-on-1 help setting up AI",
    description:
      "Hands-on, personalized coaching on setting up AI for your business. We build it together on your actual stack. Request a 1-on-1 session.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Dobeu, one session" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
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
