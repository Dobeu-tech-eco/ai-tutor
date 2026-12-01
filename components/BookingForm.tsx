"use client";

import { useEffect, useRef, useState } from "react";
import {
  CHECKBOX_AFTER_TERMS,
  CHECKBOX_BEFORE_TERMS,
  CHECKBOX_TERMS_LABEL,
  PRICE_LINE,
  SESSION_TERMS_URL,
  sessionFeeCopy,
} from "@/lib/session-price";
import { sessionPaymentLink } from "@/lib/payment-link";

type Status = "idle" | "sending" | "done" | "error";
type PreviewState = "empty" | "focus" | "error" | "sending" | "success" | null;

type FieldErrors = {
  name?: string;
  email?: string;
  goal?: string;
};

const FIELD_ERRORS: Required<FieldErrors> = {
  name: "Please enter your name.",
  email: "Enter a valid email so we can propose a time.",
  goal: "Tell us a little about the work — a sentence is enough.",
};

function validate(values: { name: string; email: string; goal: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = FIELD_ERRORS.name;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = FIELD_ERRORS.email;
  if (!values.goal.trim()) errors.goal = FIELD_ERRORS.goal;
  return errors;
}

export default function BookingForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [agreed, setAgreed] = useState(false);
  const [preview, setPreview] = useState<PreviewState>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const goalRef = useRef<HTMLTextAreaElement>(null);
  const agreeRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const paymentLink = sessionPaymentLink();

  useEffect(() => {
    const state = new URLSearchParams(window.location.search).get("state");
    if (
      state === "empty" ||
      state === "focus" ||
      state === "error" ||
      state === "sending" ||
      state === "success"
    ) {
      setPreview(state);
      if (state === "error") setErrors(FIELD_ERRORS);
      if (state === "sending") setStatus("sending");
      if (state === "success") setStatus("done");
    }
  }, []);

  useEffect(() => {
    if (preview === "focus") nameRef.current?.focus();
    if (preview === "success" || status === "done") successRef.current?.focus();
  }, [preview, status]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      goal: String(data.get("goal") ?? ""),
    };
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstInvalid = nextErrors.name ? nameRef : nextErrors.email ? emailRef : nextErrors.goal ? goalRef : null;
    if (firstInvalid) {
      setStatus("idle");
      firstInvalid.current?.focus();
      return;
    }

    setStatus("sending");
    setMessage("");
    const payload = {
      ...values,
      company: String(data.get("company") ?? ""),
    };

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Could not submit. Please try again.");
      setStatus("done");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage((err as Error).message);
    }
  }

  if (status === "done") {
    return (
      <div id="book-success" className="book-success" tabIndex={-1} ref={successRef}>
        <p className="book-lead-in">Request received.</p>
        <h3>Request received</h3>
        <p>{sessionFeeCopy("success")}</p>
        <button type="button" className="ds-btn-ghost" onClick={() => { setStatus("idle"); setPreview(null); }}>
          Request a 1-on-1 session
        </button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <>
    <form id="book-form" className="book-form" onSubmit={onSubmit} noValidate>
      <div className={errors.name ? "field is-error" : "field"}>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          ref={nameRef}
          type="text"
          autoComplete="name"
          required
          disabled={sending}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-err" : undefined}
        />
        <p className="err" id="name-err">{errors.name}</p>
      </div>

      <div className={errors.email ? "field is-error" : "field"}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          ref={emailRef}
          type="email"
          autoComplete="email"
          required
          disabled={sending}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-err" : undefined}
        />
        <p className="err" id="email-err">{errors.email}</p>
      </div>

      <div className={errors.goal ? "field is-error" : "field"}>
        <label htmlFor="goal">What would you like AI to do for you?</label>
        <textarea
          id="goal"
          name="goal"
          ref={goalRef}
          required
          rows={4}
          disabled={sending}
          placeholder="A weekly research digest, a cleaner inbox, a first draft that sounds like you…"
          aria-invalid={errors.goal ? true : undefined}
          aria-describedby={errors.goal ? "goal-err" : undefined}
        />
        <p className="err" id="goal-err">{errors.goal}</p>
      </div>

      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {status === "error" && message ? (
        <p role="alert" className="form-alert">{message}</p>
      ) : null}

      <div className="pay-row">
        <button
          type="submit"
          className="ds-btn-primary"
          data-book-cta=""
          data-final-cta=""
          disabled={sending}
          aria-busy={sending}
        >
          {sending ? "Sending…" : "Request a session"}
        </button>
        <p className="book-micro">You must be 18 or older. We do not knowingly collect information from children.</p>
      </div>
      <p className="book-micro">We’ll only use this to reply about your session. No payment is taken on this form.</p>

      <p className="price-line">
        <span>{PRICE_LINE}</span>{" "}
        <a href={SESSION_TERMS_URL}>Session terms</a>
      </p>
      <div className="pay-row">
        <a
          className="ds-btn-primary"
          href={paymentLink}
          data-analytics="pay_link"
          aria-disabled={agreed ? undefined : true}
          onClick={(event) => {
            if (agreed) return;
            event.preventDefault();
            agreeRef.current?.focus();
          }}
        >
          Pay for this session
        </a>
        <label className="agree" htmlFor="session-terms">
          <input
            id="session-terms"
            ref={agreeRef}
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>
            {CHECKBOX_BEFORE_TERMS}
            <a href={SESSION_TERMS_URL}>{CHECKBOX_TERMS_LABEL}</a>
            {CHECKBOX_AFTER_TERMS}
          </span>
        </label>
      </div>
    </form>
    <p className="book-micro">
      We use your details only to schedule your session. See our{" "}
      <a href="https://dobeu.net/privacy">Privacy Policy</a>.
    </p>
    </>
  );
}
