import { BookCta } from "@/components/BookCta";
import HeroFlow from "@/components/HeroFlow";
import { sessionFeeCopy } from "@/lib/session-price";

export default function Hero() {
  return (
    <div className="hero-track" id="hero">
      <div className="hero-stick wrap">
        <div className="hero-copy">
          <h1>Start setting up AI on the tools you already use, in one session.</h1>
          <div className="hero-rest">
            <p className="lede">
              One live, online, 1-on-1 session. Bring the work you&apos;d love to hand off. We set it up together, live, on your real tools while you watch and learn.
            </p>
            <div>
              <BookCta />
            </div>
            <p className="hero-note">
              60 minutes, one on one. You don&apos;t need to be technical. {sessionFeeCopy("hero")}
            </p>
          </div>
        </div>
        <HeroFlow />
      </div>
    </div>
  );
}
