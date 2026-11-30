import OverlapPlayback from "./OverlapPlayback";
import OverlapMark from "./OverlapMark";
import styles from "./overlap.module.css";

const BENEFITS = [
  {
    title: "Fewer hours on admin",
    detail: "Bring a recurring task, like drafting customer follow-ups, and look for parts of it you can stop writing from scratch.",
    tone: "violet",
  },
  {
    title: "Leaner tool costs",
    detail: "Start with the tools you already use. Draft the follow-up there before deciding whether you need another subscription.",
    tone: "amber",
  },
  {
    title: "Workflows that stick",
    detail: "Keep a repeatable draft-and-review process you can run and adjust yourself next time a customer needs a reply.",
    tone: "deep",
  },
];

export default function OverlapStory({ steps }: { steps: readonly { n: string; title: string; body: string }[] }) {
  return (
    <OverlapPlayback visual={<OverlapMark />}>
      <div className={styles.intro}>
        <p className="ds-eyebrow">The session story</p>
        <h3 id="overlap-heading">Bring one task. Build something you can reuse.</h3>
        <p>Here&apos;s what a customer follow-up might look like in a working session.</p>
      </div>
      <ol className={styles.sequence} aria-label="Possible benefits" role="list">
        {BENEFITS.map(({ title, detail, tone }, index) => (
          <li key={title} className={styles.beat} data-overlap-beat data-tone={tone}>
            <p className={styles.kicker}><span className={styles.dot} aria-hidden="true" /> Benefit {index + 1}</p>
            <h4>{title}</h4>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
      <h4 id="overlap-static-steps" className={styles.stepsHeading} tabIndex={-1}>What happens in the session</h4>
      <ol className={styles.sequence} aria-labelledby="overlap-static-steps" role="list">
        {steps.map(({ n, title, body }) => (
          <li key={n} className={styles.beat} data-overlap-beat>
            <p className={styles.kicker}>Step {n}</p>
            <h5>{title}</h5>
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <div className={styles.finish} data-overlap-beat>
        <p className={styles.kicker}>Take it into your work</p>
        <p className={styles.signoff}>Learn with Dobeu</p>
      </div>
    </OverlapPlayback>
  );
}
