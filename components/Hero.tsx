import { BookCta } from "@/components/BookCta";
import HeroFlow from "@/components/HeroFlow";
import { sessionFeeCopy } from "@/lib/session-price";

export default function Hero() {
  return (
    <div className="hero-track" id="hero">
      <div className="hero-stick wrap">
        <div className="hero-copy">
          <h1>Set up a task you repeat with AI on the tools you already use, in one session.</h1>
          <div className="hero-rest">
            <p className="lede">
              Bring a task you repeat in your business, like drafting replies to customers. In a live, one-on-one online tutorial, we’ll set up a workflow together and you’ll practice using it.
            </p>
            <div>
              <BookCta />
            </div>
            <ul className="hero-note">
              <li>60 minutes, one on one. You don&apos;t need to be technical.</li>
              <li>{sessionFeeCopy("hero")}</li>
              <li>Cancel 24 or more hours before your session for a full refund.</li>
            </ul>
          </div>
        </div>
        <HeroFlow />
      </div>
    </div>
  );
}
