import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import WhoItsFor from "@/components/WhoItsFor";
import BookingForm from "@/components/BookingForm";
import Footer from "@/components/Footer";
import { isTutorOverlapEnabled } from "@/lib/tutor-flags";
import { sessionFeeCopy } from "@/lib/session-price";

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#book">Skip to booking</a>
      <Navbar />
      <main id="main">
        <Hero />
        <HowItWorks showOverlap={isTutorOverlapEnabled()} />
        <WhoItsFor />

        {/* ── Booking section ── */}
        <section
          id="book"
          style={{
            background: "var(--bg-secondary)",
            borderTop: "1px solid var(--border-default)",
            padding: "clamp(56px,9vw,104px) clamp(20px,5vw,80px)",
          }}
          aria-labelledby="book-heading"
          tabIndex={-1}
        >
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <span className="ds-eyebrow">
                Session request
              </span>
              <h2
                id="book-heading"
                style={{
                  margin: "12px 0 0",
                  font: "800 clamp(26px,4vw,40px)/1.12 var(--font-sans,Nunito,sans-serif)",
                  letterSpacing: "-0.02em",
                  color: "var(--fg-heading)",
                }}
              >
                Request a 1-on-1 session
              </h2>
              <p
                style={{
                  margin: "12px auto 0",
                  font: "400 clamp(15px,1.8vw,18px)/1.6 var(--font-sans,Nunito,sans-serif)",
                  color: "var(--fg-body)",
                  maxWidth: "44ch",
                }}
              >
                {sessionFeeCopy("book")}
              </p>
            </div>
            <BookingForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
