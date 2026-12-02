const STARTS = [
  {
    title: "Help with the admin that eats your week",
    body: "We start with the drafting, research and admin that eat your week, and aim to hand some of it off from the first session.",
  },
  {
    title: "A closer look at the tools you already pay for",
    body: "Where it makes sense, we look for subscriptions and manual steps an AI workflow could replace, so you can judge the cost difference yourself.",
  },
  {
    title: "Workflows built around your tools",
    body: "A well set-up workflow is easier to improve as you use it and as tools get better.",
  },
] as const;

export default function WhoItsFor() {
  return (
    <section className="band" id="starting-points" aria-labelledby="start-h">
      <div className="wrap split">
        <div className="band-head rv">
          <h2 id="start-h">Where we can start</h2>
          <p className="muted prose">
            You don&apos;t need to be technical. The session is 60 minutes, focused on the work you&apos;d love to hand off.
          </p>
        </div>
        <ol className="steps">
          {STARTS.map((item) => (
            <li className="rv" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
