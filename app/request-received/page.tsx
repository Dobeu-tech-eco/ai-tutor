import type { Metadata } from "next";
import Link from "next/link";
import { sessionFeeCopy } from "@/lib/session-price";

export const metadata: Metadata = {
  title: "Request received",
  robots: { index: false, follow: false },
};

export default function RequestReceivedPage() {
  return (
    <main id="main" className="followup">
      <a className="skip-link" href="#main">Skip to content</a>
      <p className="book-lead-in">Request received.</p>
      <h1>We’ve got it.</h1>
      <p className="followup-copy">{sessionFeeCopy("success")}</p>
      <h2>What happens next.</h2>
      <p className="followup-copy">
        You’ll get a confirmation email as well. Jeremy replies from his own address with a proposed time for the session. No payment is taken when you request a session, and none is taken on this page.
      </p>
      <p className="followup-copy">
        If you don’t see anything within a day, look in spam or promotions, then write to{" "}
        <a href="mailto:support@dobeu.net">support@dobeu.net</a>.
      </p>
      <Link href="/" className="ds-btn-primary">Back to Learn with Dobeu</Link>
    </main>
  );
}
