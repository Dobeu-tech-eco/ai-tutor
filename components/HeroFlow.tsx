import { Mark } from "@/components/Mark";

const STEPS = [
  ["A client email lands in your inbox", "The tools you already use"],
  ["AI drafts a reply", "Prompted with your notes and past replies"],
  ["You review and edit", "You keep the judgment"],
  ["You send it", "Nothing goes out without you"],
] as const;

export default function HeroFlow() {
  return (
    <figure className="hero-visual" aria-labelledby="flow-cap">
      <figcaption className="flow-cap" id="flow-cap">
        An example workflow. Yours is built around your tools.
      </figcaption>
      <div className="flow" id="flow">
        <svg className="flow-route" viewBox="0 0 100 320" preserveAspectRatio="none" aria-hidden="true">
          <path d="M46 40 C46 70 60 90 60 120" />
          <path d="M60 120 C60 150 46 170 46 200" />
          <path d="M46 200 C46 230 60 250 60 280" />
        </svg>
        <div className="flow-art" aria-hidden="true">
          <div className="flow-mark"><Mark size={104} workflow /></div>
          <svg className="flow-discs" viewBox="0 0 500 500">
            <circle cx="250" cy="250" r="40" fill="var(--mark-violet)" />
            <circle cx="250" cy="250" r="34" fill="var(--mark-deep)" />
            <circle cx="250" cy="250" r="46" fill="var(--mark-amber)" />
          </svg>
        </div>
        <ol className="flow-labels" role="list">
          {STEPS.map(([title, detail]) => (
            <li key={title}>
              <span className="node" aria-hidden="true" />
              <span className="txt">
                {title}
                <small>{detail}</small>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
