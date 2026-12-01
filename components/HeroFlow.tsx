const STEPS = [
  ["A client email lands in your inbox", "The tools you already use"],
  ["AI drafts a reply", "Prompted with your notes and past replies"],
  ["You review and edit", "You keep the judgment"],
  ["You send it", "Nothing goes out without you"],
] as const;

export default function HeroFlow() {
  return (
    <figure className="hero-visual depth" aria-labelledby="flow-cap">
      <figcaption className="flow-cap" id="flow-cap">
        An example workflow. Yours is built around your tools.
      </figcaption>
      <ol className="flow" id="flow">
        {STEPS.map(([title, detail]) => (
          <li key={title}>
            <span className="node">
              <i />
            </span>
            <span className="rail" />
            <span className="line" />
            <span className="txt depth">
              {title}
              <small>{detail}</small>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
