"use client";

export function BookCta() {
  return (
    <a
      className="cta block-sm"
      href="#book"
      data-cta="hero"
      data-book-cta=""
      onClick={() => {
        const book = document.getElementById("book");
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(() => book?.focus({ preventScroll: true }), reduce ? 0 : 400);
      }}
    >
      Book a session <span className="arrow" aria-hidden="true">→</span>
    </a>
  );
}
