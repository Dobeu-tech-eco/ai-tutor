import type { Metadata } from "next";
import Link from "next/link";
import Followup from "@/components/Followup";
import { SESSION_CONTACT_EMAIL } from "@/lib/contact";

const ogImage = { url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Dobeu, one session" };

const description =
  "Your Learn with Dobeu session request is in. We’ll reach out within 2 business days of payment to set a time.";

export const metadata: Metadata = {
  title: "Request received",
  description,
  openGraph: {
    title: "Request received · Learn with Dobeu",
    description,
    url: "/request-received",
    siteName: "Learn with Dobeu",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Request received · Learn with Dobeu",
    description,
    images: [ogImage],
  },
  robots: { index: false, follow: false },
};

export default function RequestReceivedPage() {
  return (
    <Followup>
      <p className="book-lead-in">Request received.</p>
      <h1>Thanks — we&apos;ve got it.</h1>
      <p className="followup-copy">
        Your session is one 60-minute Learn with Dobeu session for $249, charged at booking. No other sessions or packages are included.
      </p>
      <p className="followup-copy">
        We&apos;ll reach out within 2 business days of payment to set your session time. If we can&apos;t find a time within 30 days, you&apos;ll get a full refund.
      </p>
      <p className="followup-copy">
        Cancel 24 or more hours before your session for a full refund. You get one free reschedule with 24 hours&apos; notice. If we cancel, you get a full refund. If you cancel with less than 24 hours&apos; notice, or don&apos;t show up, the fee isn&apos;t refunded.
      </p>
      <p className="followup-copy">
        Questions? Email <a href={`mailto:${SESSION_CONTACT_EMAIL}`}>{SESSION_CONTACT_EMAIL}</a>.
      </p>
      <p className="followup-copy"><a href="/terms">Session Terms</a></p>
      <Link href="/" className="ds-btn-primary">Back to Learn with Dobeu</Link>
    </Followup>
  );
}
