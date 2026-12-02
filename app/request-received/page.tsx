import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Request received",
  robots: { index: false, follow: false },
};

export default function RequestReceivedPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" className="followup">
        <p className="book-lead-in">Request received.</p>
        <h1>Thanks — we&apos;ve got it.</h1>
        <p className="followup-copy">
          Your session is one 60-minute Learn with Dobeu session for $249, charged at booking. No other sessions or packages are included.
        </p>
        <p className="followup-copy">
          We&apos;ll reach out within 2 business days to set your session time. If we can&apos;t find a time within 30 days, you&apos;ll get a full refund.
        </p>
        <p className="followup-copy">
          Questions? Email <a href="mailto:jeremyw@dobeu.net">jeremyw@dobeu.net</a>.
        </p>
        <p className="followup-copy"><Link href="/terms">Session Terms</Link></p>
        <Link href="/" className="ds-btn-primary">Back to Learn with Dobeu</Link>
      </main>
      <Footer />
    </>
  );
}
