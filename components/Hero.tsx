import { ArrowRight, RotateCcw, Clock, TrendingDown, Repeat } from "lucide-react";
import { sessionFeeCopy } from "@/lib/session-price";

const DIVIDENDS = [
  { icon: Clock,        label: "Fewer hours on admin" },
  { icon: TrendingDown, label: "Leaner tool costs" },
  { icon: Repeat,       label: "Workflows that stick" },
];

export default function Hero() {
  return (
    <section
      id="top"
      style={{
        position: "relative",
        minHeight: "calc(100vh - 68px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "clamp(40px,7vh,86px) clamp(20px,5vw,80px) clamp(52px,8vh,96px)",
        overflow: "hidden",
      }}
    >
      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Badge */}
        <div
          className="anim-rise-1"
          style={{
            marginTop: 26,
            display: "inline-flex",
            alignItems: "center",
            gap: 9,
            background: "var(--bg-tint-amber)",
            border: "1px solid var(--border-default)",
            color: "var(--fg-heading)",
            font: "800 12px/1 var(--font-sans,Nunito,sans-serif)",
            letterSpacing: "0",
            textTransform: "none",
            padding: "8px 14px",
            borderRadius: "var(--radius-pill)",
          }}
        >
          <span
            className="anim-pulse"
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--brand-amber-warm)",
              display: "inline-block",
            }}
          />
          1-on-1 AI coaching &middot; no experience needed
        </div>

        {/* H1 */}
        <h1
          className="anim-rise-2"
          style={{
            margin: "22px 0 0",
            font: "800 clamp(34px,6.2vw,68px)/1.05 var(--font-sans,Nunito,sans-serif)",
            letterSpacing: "-0.025em",
            color: "var(--fg-heading)",
            maxWidth: "15ch",
          }}
        >
          Personalized 1-on-1 AI&nbsp;coaching.
        </h1>

        {/* Strikethrough lines */}
        <p
          style={{
            margin: "18px 0 0",
            font: "800 clamp(19px,3vw,32px)/1.25 var(--font-sans,Nunito,sans-serif)",
            letterSpacing: "-0.01em",
            maxWidth: "22ch",
          }}
        >
          <span
            className="anim-rise-3"
            style={{
              color: "var(--fg-muted)",
              textDecoration: "line-through",
              textDecorationColor: "var(--semantic-error,#E07A5F)",
              textDecorationThickness: 2,
            }}
          >
            Not a template.{" "}
          </span>
          <span
            className="anim-rise-4"
            style={{
              color: "var(--fg-muted)",
              textDecoration: "line-through",
              textDecorationColor: "var(--semantic-error,#E07A5F)",
              textDecorationThickness: 2,
            }}
          >
            Not one-size-fits-all.{" "}
          </span>
          <span
            className="anim-rise-5"
            style={{ color: "var(--brand-indigo-primary)" }}
          >
            Built around you.
          </span>
        </p>

        {/* Body copy */}
        <p
          className="anim-rise-6"
          style={{
            margin: "24px 0 0",
            font: "400 clamp(15px,1.9vw,19px)/1.6 var(--font-sans,Nunito,sans-serif)",
            color: "var(--fg-body)",
            maxWidth: "56ch",
          }}
        >
          One-size-fits-all is the wrong way to approach AI. Sit down with an
          expert, one on one, and set it up properly on the tools you already
          use — A setup built around your tools and work, so it&apos;s easier to keep using.
        </p>

        {/* CTA buttons */}
        <div className="mt-6 flex flex-col items-center gap-3.5 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-3">
            <a
              href="#book"
              aria-describedby="hero-session-fee"
              className="lift ds-btn-primary"
              style={{ font: "700 16px/1 var(--font-sans,Nunito,sans-serif)", padding: "15px 26px" }}
            >
              Request a 1-on-1 session <ArrowRight aria-hidden="true" style={{ width: 18, height: 18 }} />
            </a>
            <p
              id="hero-session-fee"
              className="max-w-xs text-sm leading-5"
              style={{ color: "var(--fg-body)" }}
            >
              {sessionFeeCopy("hero")}
            </p>
          </div>
          <a
            href="#how"
            className="anim-rise-8 ds-btn-ghost"
            style={{ font: "700 16px/1 var(--font-sans,Nunito,sans-serif)", padding: "15px 22px" }}
          >
            <RotateCcw aria-hidden="true" style={{ width: 17, height: 17 }} /> See how it works
          </a>
        </div>

        {/* Dividend pills */}
        <div
          className="anim-rise-7"
          style={{
            marginTop: 24,
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "center",
          }}
        >
          {DIVIDENDS.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="lift"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 9,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-pill)",
                padding: "9px 16px",
                font: "700 14px var(--font-sans,Nunito,sans-serif)",
                color: "var(--fg-heading)",
                boxShadow: "var(--shadow-xs)",
              }}
            >
              <Icon
                aria-hidden="true"
                style={{ width: 17, height: 17, color: "var(--action)", flexShrink: 0 }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Scroll cue */}
      <div
        style={{
          position: "absolute",
          bottom: 22,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          color: "var(--fg-muted)",
        }}
      >
        <span
          style={{
            font: "700 11px var(--font-sans,Nunito,sans-serif)",
            letterSpacing: "0",
            textTransform: "none",
          }}
        >
          See how
        </span>
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-drift"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </section>
  );
}
