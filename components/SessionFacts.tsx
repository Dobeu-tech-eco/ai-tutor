const FACTS = [
  {
    term: "Scheduling",
    detail:
      "We'll contact you within 2 business days of payment to set a time. If we can't schedule within 30 days, you get a full refund.",
  },
  {
    term: "Cancelling and rescheduling",
    detail:
      "Cancel 24 or more hours before your session for a full refund. You get one free reschedule with 24 hours' notice. If we cancel, you get a full refund. If you cancel with less than 24 hours' notice, or don't show up, the fee isn't refunded.",
  },
  {
    term: "Your accounts",
    detail: "Don't share passwords; use screen share instead.",
  },
  {
    term: "Recording",
    detail: "We record only if you agree at the start of the session.",
  },
  {
    term: "Results",
    detail:
      "This is education, and we don't promise any particular time or cost savings. AI output can be wrong, so check it before you rely on it.",
  },
] as const;

export default function SessionFacts() {
  return (
    <section className="band" id="before-booking" aria-labelledby="terms-h">
      <div className="wrap split">
        <div className="band-head rv">
          <h2 id="terms-h">Before you book</h2>
        </div>
        <dl className="facts">
          {FACTS.map((fact) => (
            <div className="rv" key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
