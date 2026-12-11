"use client";

import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SESSION_CONTACT_EMAIL } from "@/lib/contact";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface in logs/monitoring; digest links to Vercel's server-side log.
    console.error("app error boundary:", error);
  }, [error]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" className="followup">
        <p className="book-lead-in">Something went wrong.</p>
        <h1>We hit a snag.</h1>
        <p className="followup-copy">
          An unexpected error occurred. Try again — if it keeps happening,{" "}
          <a href={`mailto:${SESSION_CONTACT_EMAIL}`}>email us</a> and we&apos;ll sort it out.
        </p>
        <div className="cta-row">
          <button type="button" onClick={reset} className="ds-btn-primary">
            Try again
          </button>
          <a href="/" className="ds-btn-ghost">Back to home</a>
        </div>
      </main>
      <Footer />
    </>
  );
}
