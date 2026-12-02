"use client";

export function BookCta() {
  return (
    <a
      className="cta block-sm"
      href="#book"
      data-cta="hero"
      data-book-cta=""
      onClick={() => {
        window.requestAnimationFrame(() => document.getElementById("book")?.focus({ preventScroll: true }));
      }}
    >
      Book a session <span className="arrow" aria-hidden="true">→</span>
    </a>
  );
}
