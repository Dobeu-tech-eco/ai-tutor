"use client";

import { useRef, useState } from "react";
import { SESSION_CONTACT_EMAIL } from "@/lib/contact";
import { track, POSTHOG_EVENTS } from "@/lib/analytics";
import { sessionPaymentLink } from "@/lib/payment-link";
import {
  CHECKBOX_AFTER_TERMS,
  CHECKBOX_BEFORE_TERMS,
  CHECKBOX_TERMS_LABEL,
  PRICE_LINE,
  SESSION_TERMS_URL,
} from "@/lib/session-price";

type FieldKey = "name" | "email" | "goal" | "agree";

const FIELD_ERRORS: Record<FieldKey, string> = {
  name: "Enter your name.",
  email: "Enter an email address like name@example.com.",
  goal: "Tell us what you'd like AI to do for you.",
  agree: "Tick the box to agree to the Session Terms.",
};

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fieldErrors(values: { name: string; email: string; goal: string; agree: boolean }) {
  const errors: Partial<Record<FieldKey, string>> = {};
  if (!values.name.trim()) errors.name = FIELD_ERRORS.name;
  if (!EMAIL_OK.test(values.email.trim())) errors.email = FIELD_ERRORS.email;
  if (!values.goal.trim()) errors.goal = FIELD_ERRORS.goal;
  if (!values.agree) errors.agree = FIELD_ERRORS.agree;
  return errors;
}

export default function BookingForm() {
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [busy, setBusy] = useState(false);
  const [alertOn, setAlertOn] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const goalRef = useRef<HTMLTextAreaElement>(null);
  const agreeRef = useRef<HTMLInputElement>(null);
  const payRef = useRef<HTMLButtonElement>(null);

  function clearIfValid(key: FieldKey, values: { name: string; email: string; goal: string; agree: boolean }) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = fieldErrors(values);
      if (next[key]) return current;
      const copy = { ...current };
      delete copy[key];
      return copy;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setAlertOn(false);
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      goal: String(data.get("goal") ?? ""),
      agree: agreeRef.current?.checked ?? false,
    };
    const next = fieldErrors(values);
    setErrors(next);
    const first = (
      [
        ["name", nameRef],
        ["email", emailRef],
        ["goal", goalRef],
        ["agree", agreeRef],
      ] as const
    ).find(([key]) => next[key]);
    if (first) {
      first[1].current?.focus();
      return;
    }

    track(POSTHOG_EVENTS.click_pay_link, { location: "book_form" });
    setBusy(true);
    const email = values.email.trim();
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email,
          goal: values.goal,
          company: String(data.get("company") ?? ""),
        }),
      });
      if (!res.ok) throw new Error("booking failed");
      const url = new URL(sessionPaymentLink());
      url.searchParams.set("prefilled_email", email);
      window.location.assign(url.toString());
    } catch {
      setBusy(false);
      setAlertOn(true);
      payRef.current?.focus();
    }
  }

  return (
    <section className="band" id="book" aria-labelledby="book-h" tabIndex={-1}>
      <div className="wrap book-grid">
        <div className="band-head rv">
          <h2 id="book-h">Book your session</h2>
          <p className="muted prose">
            Tell us a little about your work, then pay to confirm. We&apos;ll contact you within 2 business days of payment to set a time.
          </p>
        </div>
        <div>
          <form id="book-form" onSubmit={onSubmit} noValidate>
            <div className={errors.name ? "field invalid" : "field"} id="f-name">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                ref={nameRef}
                type="text"
                autoComplete="name"
                required
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "name-err" : undefined}
                onInput={(event) =>
                  clearIfValid("name", {
                    name: event.currentTarget.value,
                    email: emailRef.current?.value ?? "",
                    goal: goalRef.current?.value ?? "",
                    agree: agreeRef.current?.checked ?? false,
                  })
                }
              />
              <p className="err" id="name-err" role="alert" hidden={!errors.name}>
                {FIELD_ERRORS.name}
              </p>
            </div>

            <div className={errors.email ? "field invalid" : "field"} id="f-email">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                ref={emailRef}
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "email-hint email-err" : "email-hint"}
                onInput={(event) =>
                  clearIfValid("email", {
                    name: nameRef.current?.value ?? "",
                    email: event.currentTarget.value,
                    goal: goalRef.current?.value ?? "",
                    agree: agreeRef.current?.checked ?? false,
                  })
                }
              />
              <p className="hint" id="email-hint">
                We&apos;ll use this to set a time.
              </p>
              <p className="err" id="email-err" role="alert" hidden={!errors.email}>
                {FIELD_ERRORS.email}
              </p>
            </div>

            <div className={errors.goal ? "field invalid" : "field"} id="f-goal">
              <label htmlFor="goal">What would you like AI to do for you?</label>
              <textarea
                id="goal"
                name="goal"
                ref={goalRef}
                required
                aria-invalid={errors.goal ? true : undefined}
                aria-describedby={errors.goal ? "goal-err" : undefined}
                onInput={(event) =>
                  clearIfValid("goal", {
                    name: nameRef.current?.value ?? "",
                    email: emailRef.current?.value ?? "",
                    goal: event.currentTarget.value,
                    agree: agreeRef.current?.checked ?? false,
                  })
                }
              />
              <p className="err" id="goal-err" role="alert" hidden={!errors.goal}>
                {FIELD_ERRORS.goal}
              </p>
            </div>

            <div className="hp" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className={errors.agree ? "agree invalid" : "agree"} id="f-agree">
              <input
                id="agree"
                name="agree"
                ref={agreeRef}
                type="checkbox"
                required
                aria-invalid={errors.agree ? true : undefined}
                aria-describedby={errors.agree ? "agree-err" : undefined}
                onChange={(event) =>
                  clearIfValid("agree", {
                    name: nameRef.current?.value ?? "",
                    email: emailRef.current?.value ?? "",
                    goal: goalRef.current?.value ?? "",
                    agree: event.currentTarget.checked,
                  })
                }
              />
              <label htmlFor="agree">
                {CHECKBOX_BEFORE_TERMS}
                <a href={SESSION_TERMS_URL} target="_blank" rel="noopener">
                  {CHECKBOX_TERMS_LABEL}
                  <span className="vh"> (opens in a new tab)</span>
                </a>
                {CHECKBOX_AFTER_TERMS}
              </label>
              <p className="err" id="agree-err" role="alert" hidden={!errors.agree}>
                {FIELD_ERRORS.agree}
              </p>
            </div>

            {alertOn ? (
              <div className="form-alert show" id="form-alert" role="alert">
                <span aria-hidden="true">!</span>
                <span>
                  We couldn&apos;t send your details. Please try again, or email{" "}
                  <a href={`mailto:${SESSION_CONTACT_EMAIL}`}>{SESSION_CONTACT_EMAIL}</a>.
                </span>
              </div>
            ) : null}

            <p className="price" id="price-line">
              <b>{PRICE_LINE.slice(0, 4)}</b>
              {PRICE_LINE.slice(4)}
              {" · "}
              <a href={SESSION_TERMS_URL} target="_blank" rel="noopener">
                Session Terms
                <span className="vh"> (opens in a new tab)</span>
              </a>
            </p>
            <div>
              <button
                ref={payRef}
                className="cta block-sm"
                type="submit"
                id="pay"
                data-final-cta=""
                aria-describedby="price-line"
                aria-busy={busy || undefined}
                aria-disabled={busy || undefined}
              >
                <span className="spin" aria-hidden="true" />
                <span className="lbl">{busy ? "Opening checkout…" : "Continue to payment"}</span>{" "}
                <span className="arrow" aria-hidden="true">→</span>
              </button>
            </div>
            <p className="notice">You must be 18 or older. We do not knowingly collect information from children.</p>
            <p className="vh" id="live" aria-live="polite">
              {busy ? "Sending your details, then opening checkout." : ""}
            </p>
          </form>
          <p className="notice">
            We use your details only to schedule your session.{" "}
            <span className="keep">
              See our <a href="https://dobeu.net/privacy">Privacy Policy</a>.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
