"use client";

import { useEffect, useRef, useState } from "react";
import { SESSION_CONTACT_EMAIL } from "@/lib/contact";
import { track, POSTHOG_EVENTS } from "@/lib/analytics";
import { sessionPaymentLink } from "@/lib/payment-link";
import {
  CHECKBOX_AFTER_TERMS,
  CHECKBOX_BEFORE_TERMS,
  CHECKBOX_TERMS_LABEL,
  PRICE_LINE,
  SESSION_TERMS_URL,
  sessionFeeCopy,
} from "@/lib/session-price";

type FieldKey = "name" | "email" | "goal" | "agree";

const FIELD_ERRORS: Record<FieldKey, string> = {
  name: "Enter your name.",
  email: "Enter an email address like name@example.com.",
  goal: "Tell us what you'd like AI to do for you.",
  agree: "Tick the box to agree to the Session Terms.",
};

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Give up on a request that never answers, so the visitor can try again. */
const REQUEST_TIMEOUT_MS = 20_000;

/** Still here this long after checkout should have opened: free the button. */
const LEAVE_TIMEOUT_MS = 10_000;

function fieldErrors(values: { name: string; email: string; goal: string; agree: boolean }) {
  const errors: Partial<Record<FieldKey, string>> = {};
  if (!values.name.trim()) errors.name = FIELD_ERRORS.name;
  if (!EMAIL_OK.test(values.email.trim())) errors.email = FIELD_ERRORS.email;
  if (!values.goal.trim()) errors.goal = FIELD_ERRORS.goal;
  if (!values.agree) errors.agree = FIELD_ERRORS.agree;
  return errors;
}

/** The endpoint's window is five minutes. A wait over an hour is not believable. */
const LONGEST_WAIT_SEC = 3600;

/** How long to wait after a 429, from the reply or else its Retry-After header. */
export function waitTime(fromBody: unknown, fromHeader: string | null) {
  const seconds = [fromBody, Number(fromHeader ?? undefined)].find(
    (value): value is number => typeof value === "number" && value > 0 && value <= LONGEST_WAIT_SEC,
  );
  if (seconds === undefined) return "a few minutes";
  const minutes = Math.ceil(seconds / 60);
  return minutes === 1 ? "about 1 minute" : `about ${minutes} minutes`;
}

/**
 * A random version 4 UUID, or nothing where the browser cannot make one. The request
 * then goes without an id, as before. randomUUID is missing outside secure pages.
 */
export function newAttemptId(source: Partial<Crypto> | undefined = globalThis.crypto) {
  if (source?.randomUUID) return source.randomUUID();
  if (!source?.getRandomValues) return undefined;
  const hex = Array.from(source.getRandomValues(new Uint8Array(16)), (byte, i) => {
    const value = i === 6 ? (byte & 0x0f) | 0x40 : i === 8 ? (byte & 0x3f) | 0x80 : byte;
    return value.toString(16).padStart(2, "0");
  }).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}

/** Fields the server refused, in the shape the form already shows. */
async function rejectedFields(res: Response) {
  const errors: Partial<Record<FieldKey, string>> = {};
  if (res.status !== 400) return errors;
  const body = (await res.json().catch(() => null)) as { details?: Record<string, unknown> } | null;
  for (const key of ["name", "email", "goal"] as const) {
    if (body?.details?.[key]) errors[key] = FIELD_ERRORS[key];
  }
  return errors;
}

export default function BookingForm() {
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [busy, setBusy] = useState(false);
  // What the alert asks the visitor to do, or nothing while there is no alert.
  const [advice, setAdvice] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const goalRef = useRef<HTMLTextAreaElement>(null);
  const agreeRef = useRef<HTMLInputElement>(null);
  const payRef = useRef<HTMLButtonElement>(null);
  // The attempt that owns the form. State updates after a render, so the ref also
  // stops a second submit in the same tick, and late replies can tell they are stale.
  const sending = useRef<AbortController | null>(null);
  // One id for as long as the details are unchanged, so a retry is not a second request.
  const attempt = useRef<{ details: string; id: string | undefined } | null>(null);

  // Back from checkout can restore this page exactly as it was left, still busy.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      sending.current?.abort();
      sending.current = null;
      setBusy(false);
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  function showErrors(next: Partial<Record<FieldKey, string>>) {
    setErrors(next);
    const first = (
      [
        ["name", nameRef],
        ["email", emailRef],
        ["goal", goalRef],
        ["agree", agreeRef],
      ] as const
    ).find(([key]) => next[key]);
    first?.[1].current?.focus();
    return Boolean(first);
  }

  function clearIfValid(key: FieldKey) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = fieldErrors({
        name: nameRef.current?.value ?? "",
        email: emailRef.current?.value ?? "",
        goal: goalRef.current?.value ?? "",
        agree: agreeRef.current?.checked ?? false,
      });
      if (next[key]) return current;
      const copy = { ...current };
      delete copy[key];
      return copy;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    setAdvice(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      goal: String(data.get("goal") ?? ""),
      agree: agreeRef.current?.checked ?? false,
    };
    if (showErrors(fieldErrors(values))) return;

    track(POSTHOG_EVENTS.click_pay_link, { location: "book_form" });
    const request = new AbortController();
    sending.current = request;
    setBusy(true);
    const email = values.email.trim();
    const details = JSON.stringify([values.name.trim(), email, values.goal.trim()]);
    if (attempt.current?.details !== details) attempt.current = { details, id: newAttemptId() };
    const attemptId = attempt.current.id;
    /** Frees the form, unless a newer attempt already owns it. */
    function release() {
      if (sending.current !== request) return false;
      sending.current = null;
      setBusy(false);
      return true;
    }
    const timeout = window.setTimeout(() => request.abort(), REQUEST_TIMEOUT_MS);
    let failureAdvice = "try again";
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email,
          goal: values.goal,
          company: String(data.get("leave-blank") ?? ""),
          attemptId,
        }),
        signal: request.signal,
      });
      if (!res.ok) {
        const rejected = await rejectedFields(res);
        if (Object.keys(rejected).length > 0) {
          if (release()) showErrors(rejected);
          return;
        }
        if (res.status === 429) {
          const body = (await res.json().catch(() => null)) as { retryAfterSec?: unknown } | null;
          const wait = waitTime(body?.retryAfterSec, res.headers.get("Retry-After"));
          failureAdvice = `wait ${wait}, then try again`;
        }
        throw new Error("booking failed");
      }
      // Only a confirmed reply means the notice went out. Never take payment without it.
      const reply = (await res.json().catch(() => null)) as { ok?: unknown; reference?: unknown } | null;
      if (reply?.ok !== true) throw new Error("booking not confirmed");
      if (sending.current !== request) return;
      const { reference } = reply;
      const url = new URL(sessionPaymentLink());
      url.searchParams.set("prefilled_email", email);
      // The buyer can change the email at Stripe. The reference still ties the
      // payment to the request, and checkout opens without one if it is missing.
      if (typeof reference === "string" && /^[A-Za-z0-9_-]{1,200}$/.test(reference)) {
        url.searchParams.set("client_reference_id", reference);
      }
      window.location.assign(url.toString());
      // The visitor can stop the page from leaving. No event reports that.
      window.setTimeout(release, LEAVE_TIMEOUT_MS);
    } catch {
      if (!release()) return;
      setAdvice(failureAdvice);
      payRef.current?.focus();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  return (
    <section className="band" id="book" aria-labelledby="book-h" tabIndex={-1}>
      <div className="wrap book-grid">
        <div className="band-head rv">
          <h2 id="book-h">Book your session</h2>
          <p className="muted prose">
            {sessionFeeCopy("book")}
          </p>
        </div>
        <div>
          <form id="book-form" onSubmit={onSubmit} noValidate>
            <div className={errors.name ? "field invalid" : "field"} id="f-name">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                maxLength={120}
                ref={nameRef}
                type="text"
                autoComplete="name"
                required
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "name-err" : undefined}
                onInput={() => clearIfValid("name")}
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
                maxLength={254}
                ref={emailRef}
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "email-hint email-err" : "email-hint"}
                onInput={() => clearIfValid("email")}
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
                maxLength={2000}
                ref={goalRef}
                required
                aria-invalid={errors.goal ? true : undefined}
                aria-describedby={errors.goal ? "goal-err" : undefined}
                onInput={() => clearIfValid("goal")}
              />
              <p className="err" id="goal-err" role="alert" hidden={!errors.goal}>
                {FIELD_ERRORS.goal}
              </p>
            </div>

            <div className="hp" aria-hidden="true">
              {/* Named so autofill has nothing to match. A filled value drops the request. */}
              <label htmlFor="leave-blank">Leave this blank</label>
              <input id="leave-blank" name="leave-blank" type="text" tabIndex={-1} autoComplete="off" />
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
                onChange={() => clearIfValid("agree")}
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

            {advice ? (
              <div className="form-alert show" id="form-alert" role="alert">
                <span aria-hidden="true">!</span>
                <span>
                  We couldn&apos;t send your details. Please {advice}, or email{" "}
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
            We use your details to answer your request, and to schedule and deliver your session.{" "}
            <span className="keep">
              See our <a href="https://dobeu.net/privacy">Privacy Policy</a>.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
