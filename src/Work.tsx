import s from "./Work.module.css";

const groups: {
  who: string;
  aim: string;
  items: { name?: string; title: string; text: string }[];
}[] = [
  {
    who: "AI labs",
    aim: "Build models that can follow a patient over time.",
    items: [
      {
        name: "Atheon Data",
        title: "Learn from the same patient, visit after visit",
        text: "Linked notes, scans, labs, treatments and outcomes across repeat visits.",
      },
      {
        name: "Atheon Environments",
        title: "Train on decisions, not only answers",
        text: "RL tasks with defined observations, actions and rewards as each new record arrives.",
      },
      {
        name: "Atheon Evals",
        title: "Find failures a final score hides",
        text: "Test a model at each point in a history and trace every wrong answer to the evidence it had that day.",
      },
    ],
  },
  {
    who: "Healthcare AI teams",
    aim: "Know how a model behaves before patients depend on it.",
    items: [
      {
        title: "Test on patients it hasn’t seen",
        text: "Request cases from a different hospital, time period or device type.",
      },
      {
        title: "Understand what went wrong",
        text: "See whether the model missed a record, jumped ahead or ignored new evidence.",
      },
      {
        title: "Compare versions before you switch",
        text: "Run both on the same records in the same order, and see what improved and what broke.",
      },
    ],
  },
];

export function Work() {
  return (
    <section
      id="labs"
      tabIndex={-1}
      className={s.work}
      aria-labelledby="work-title"
    >
      <div className={s.inner}>
        <h2 id="work-title" className={s.label}>
          What we do
        </h2>
        <p className={s.lead}>
          We build evaluations, RL environments and longitudinal datasets to
          make medical AI safer and more reliable across a patient’s whole
          history.
        </p>
        <h2 className={s.label}>Who we work with</h2>
        <div className={s.groups}>
          {groups.map(({ who, aim, items }) => (
            <article key={who}>
              <h3 className={s.who}>{who}</h3>
              <p className={s.aim}>{aim}</p>
              {items.map(({ name, title, text }) => (
                <div key={title}>
                  {name && <small>{name}</small>}
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              ))}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
