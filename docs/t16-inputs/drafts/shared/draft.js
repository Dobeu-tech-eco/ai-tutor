/* Draft-only: scroll header, header hairline, form states, price gate. */
(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  const state = params.get("state") || "empty";
  const showPrice = params.get("price") === "1";

  const copy = {
    hidden: {
      hero: "We'll reply within a day with a proposed time. No payment is taken when you request a session.",
      book: "Tell us a little about your work. We'll reply within a day with a proposed time. No payment is taken when you request a session.",
      success:
        "Jeremy will reach out within a day with a proposed time. Check your inbox — sometimes it lands in spam.",
    },
    shown: {
      hero: "One session, $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.",
      book: "Tell us a little about your work. One session is $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.",
      success:
        "Jeremy will reach out within a day with a proposed time. The session is $249; no payment is taken until we confirm the booking. Check your inbox — sometimes it lands in spam.",
    },
  };
  const pack = showPrice ? copy.shown : copy.hidden;
  document.querySelectorAll("[data-fee]").forEach((el) => {
    const slot = el.getAttribute("data-fee");
    if (pack[slot]) el.textContent = pack[slot];
  });
  document.documentElement.dataset.price = showPrice ? "shown" : "hidden";

  const header = document.querySelector(".site-header");
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const bands = document.querySelectorAll(".band, .hero");
  if (!reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    bands.forEach((el, i) => {
      el.classList.add("will-reveal");
      el.style.transitionDelay = Math.min(i, 4) * 80 + "ms";
      io.observe(el);
    });
  }

  const form = document.querySelector("form#book-form");
  if (!form) return;

  const fields = {
    name: form.querySelector("#name"),
    email: form.querySelector("#email"),
    work: form.querySelector("#work"),
  };
  const wrap = (el) => el && el.closest(".field");
  const setError = (el, on) => {
    const w = wrap(el);
    if (!w) return;
    w.classList.toggle("is-error", on);
    el.setAttribute("aria-invalid", on ? "true" : "false");
  };
  const validate = () => {
    const nameOk = fields.name.value.trim().length > 1;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim());
    const workOk = fields.work.value.trim().length > 8;
    setError(fields.name, !nameOk);
    setError(fields.email, !emailOk);
    setError(fields.work, !workOk);
    return nameOk && emailOk && workOk;
  };
  const showSuccess = (moveFocus) => {
    form.hidden = true;
    const request = document.querySelector("#book-request");
    if (request) request.hidden = true;
    const success = document.querySelector("#book-success");
    if (success) {
      success.hidden = false;
      if (moveFocus) success.focus();
    }
  };
  const setSending = (on) => {
    const btn = form.querySelector("button[type=submit]");
    if (!btn) return;
    btn.disabled = on;
    btn.classList.toggle("is-busy", on);
    btn.textContent = on ? "Sending…" : "Request a session";
    form.setAttribute("aria-busy", on ? "true" : "false");
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) {
      const first = form.querySelector(".field.is-error input, .field.is-error textarea");
      if (first) first.focus();
      return;
    }
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      showSuccess(true);
    }, reduced ? 0 : 700);
  });

  // Screenshot / review states
  if (state === "focus") {
    fields.name.focus();
    wrap(fields.name)?.classList.add("is-focused");
  } else if (state === "error") {
    setError(fields.name, true);
    setError(fields.email, true);
    setError(fields.work, true);
    fields.name.focus();
  } else if (state === "sending") {
    fields.name.value = "Alex Rivera";
    fields.email.value = "alex@example.com";
    fields.work.value = "Set up a weekly research digest from my inbox.";
    setSending(true);
  } else if (state === "success") {
    showSuccess(false);
  }
})();
