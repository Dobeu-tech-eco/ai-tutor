const STEPS = [
  {
    when: "Before",
    title: "Tell us what you want AI to do",
    body: "Describe your business and the work that eats your time. We come prepared with a plan for your tools and goals.",
  },
  {
    when: "For 60 minutes",
    title: "We set it up together, live",
    body: "A hands-on 1-on-1 working session on your actual tools: choosing the right AI tools, connecting your apps, and building a first workflow while you watch and learn.",
  },
  {
    when: "After",
    title: "You leave with what we set up",
    body: "What we set up, a short playbook, and next steps.",
  },
] as const;

export default function HowItWorks() {
  return (
    <section className="band" aria-labelledby="session-h">
      <div className="wrap split">
        <div className="band-head rv">
          <h2 id="session-h">What happens in the session</h2>
          <p className="muted prose">Three steps, one session.</p>
        </div>
        <div>
          <ol className="steps">
            {STEPS.map((step) => (
              <li className="rv" key={step.when}>
                <span className="when">{step.when}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="goal rv">Our goal for session one: at least one AI workflow set up on your real tools.</p>
        </div>
      </div>
    </section>
  );
}
