import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" className="followup">
        <p className="book-lead-in">404.</p>
        <h1>This page isn’t here.</h1>
        <p className="followup-copy">
          The link may be old or mistyped. You can go back to Learn with Dobeu, or request a session from there.
        </p>
        <div className="cta-row">
          <Link href="/" className="ds-btn-primary">Back to home</Link>
          <Link href="/#book" className="ds-btn-ghost">Request a session</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
