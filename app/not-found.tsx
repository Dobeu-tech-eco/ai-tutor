import type { Metadata } from "next";
import Link from "next/link";
import Followup from "@/components/Followup";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This Learn with Dobeu page isn’t here. Go back home or request a session.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <Followup>
      <p className="book-lead-in">404.</p>
      <h1>This page isn’t here.</h1>
      <p className="followup-copy">
        The link may be old or mistyped. You can go back to Learn with Dobeu, or request a session from there.
      </p>
      <div className="cta-row">
        <Link href="/" className="ds-btn-primary">Back to home</Link>
        <Link href="/#book" className="ds-btn-ghost">Request a session</Link>
      </div>
    </Followup>
  );
}
