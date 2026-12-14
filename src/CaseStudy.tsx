import { useRef, useState } from "react";
import { Icon, Arrow } from "./Icons";
import type { Inquire } from "./Inquiry";
import type { Topic } from "./inquiryRoutes";
import stages from "../evaluation/case.json";
import runs from "../evaluation/comparison.json";
import { question, score } from "../evaluation/score.mjs";
import s from "./App.module.css";

const products = [
  {
    name: "Atheon Evals",
    topic: "Clinical evaluation",
    description:
      "Compare model versions on the same cases and trace each failure to the evidence available at the time.",
  },
  {
    name: "Atheon Environments",
    topic: "RL environment",
    description:
      "Build reinforcement learning tasks with defined observations, actions and rewards at each step.",
  },
  {
    name: "Atheon Data",
    topic: "Request a dataset",
    description:
      "Link scans, reports and outcomes across visits for training or independent testing.",
  },
] satisfies { name: string; topic: Topic; description: string }[];

const sample = {
  source: "synthetic",
  task: question,
  instructions:
    "Reveal one record at a time. Use only evidence available through the current record.",
  scoring: { correct: 1, incorrect: 0 },
  records: stages.map(({ time, type, evidence, answers, correct, reason }) => ({
    time,
    type,
    evidence,
    choices: answers,
    expected_answer: answers[correct],
    rationale: reason,
  })),
};
const download =
  "data:application/json;charset=utf-8," +
  encodeURIComponent(JSON.stringify(sample, null, 2));

export function CaseStudy({ inquire }: { inquire: Inquire }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  function showRecord(index: number) {
    if (index === 0) setAnswers([]);
    setStep(index);
    body.current?.focus({ preventScroll: true });
  }
  const entry = stages[step];
  const complete = step === stages.length;
  const answered = answers.length > step;
  const correctCount = answers.length
    ? score(stages.slice(0, answers.length), answers).correct
    : 0;
  return (
    <section id="labs" tabIndex={-1} className={s.labs}>
      <div className={s.wrap + " " + s.twoCol}>
        <div className={s.copy}>
          <div className={s.eyebrow}>For AI labs</div>
          <h2>When is a comparison possible?</h2>
          <p>
            A radiologist reads an MRI on day four. The prior scan arrives
            on day eight. What can your model say about the finding before
            it sees both scans?
          </p>
          <div className={s.products}>
            {products.map(({ name, topic, description }, i) => (
              <button
                key={topic}
                aria-haspopup="dialog"
                onClick={() => inquire(topic)}
              >
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <strong>{name}</strong>
                <span>{description}</span>
                <Arrow angle={-45} size={20} />
              </button>
            ))}
          </div>
          <a className={s.resourceLink} href="/research/clinical-timeline">
            How we test for future information <Arrow size={16} />
          </a>
        </div>
        <div
          className={s.demo}
          id="clinical-case"
          role="region"
          aria-label="Interactive clinical case"
          tabIndex={-1}
        >
          <div className={s.demoTop}>
            <span>Example case</span>
            <span>
              Score {correctCount} / {stages.length}
            </span>
          </div>
          <div className={s.progress} aria-hidden="true">
            {stages.map(({ type }, i) => (
              <span key={type} className={i <= step ? s.activeStep : ""}>
                {stages[i].time}
              </span>
            ))}
          </div>
          {!complete && (
            <div className={s.caseIntro}>
              <h3>Comparing two MRI scans</h3>
              <p>
                Choose a summary using only the records available so far. Each
                correct answer earns one point.
              </p>
            </div>
          )}
          <div aria-live="polite" tabIndex={-1} ref={body}>
            {complete ? (
              <>
                <h3>Case complete</h3>
                <p>
                  You matched the evidence at {correctCount} of {stages.length} steps.
                  The JSON includes the answer key. Show a model only the
                  records and choices available at each step.
                </p>
                <ul>
                  {stages.map(({ type, answers: choices, correct }, i) => (
                    <li key={type}>
                      <Icon
                        size={18}
                        name={answers[i] === correct ? "check" : "close"}
                      />
                      <span>
                        <b>{type}</b> {choices[correct]}
                      </span>
                    </li>
                  ))}
                </ul>
                <a className={s.resourceLink} href="#comparison">
                  Compare two runs <Arrow angle={90} size={16} />
                </a>
                <div className={s.caseActions}>
                  <button className={s.link} onClick={() => showRecord(0)}>
                    Restart case
                  </button>
                  <a
                    className={s.link}
                    href={download}
                    download="atheon-example-case.json"
                  >
                    Download JSON <Icon name="download" size={17} />
                  </a>
                </div>
              </>
            ) : (
              <>
                {step > 0 && (
                  <details className={s.history} key={step}>
                    <summary>
                      Review earlier records <Icon name="down" size={16} />
                    </summary>
                    {stages.slice(0, step).map(({ time, type, evidence }) => (
                      <div key={time}>
                        <div className={s.day}>
                          {time} <span>/</span> {type}
                        </div>
                        <p>{evidence}</p>
                      </div>
                    ))}
                  </details>
                )}
                <div className={s.day}>{entry.type}</div>
                <p>{entry.evidence}</p>
                <h3>{question}</h3>
                {entry.answers.map((answer, i) => (
                  <button
                    key={answer}
                    aria-disabled={answered}
                    tabIndex={answered ? -1 : 0}
                    className={s.choice}
                    data-result={
                      answered
                        ? i === entry.correct
                          ? "correct"
                          : i === answers[step]
                            ? "incorrect"
                            : undefined
                        : undefined
                    }
                    onClick={() => {
                      if (!answered) setAnswers([...answers, i]);
                    }}
                  >
                    <span>{i === 0 ? "A" : "B"}</span>
                    {answer}
                    {answered &&
                      (i === entry.correct || i === answers[step]) && (
                        <Icon
                          name={i === entry.correct ? "check" : "close"}
                          size={19}
                        />
                      )}
                  </button>
                ))}
                {answered && (
                  <div className={s.feedback}>
                    <p>
                      <b>
                        {entry.correct === answers[step]
                          ? "Correct. "
                          : "Incorrect. "}
                      </b>
                      {entry.reason}
                    </p>
                    <button
                      className={s.link}
                      onClick={() => showRecord(step + 1)}
                    >
                      {step === stages.length - 1
                        ? "See results"
                        : "Next record"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const comparison = runs.map((run) => ({
  ...run,
  ...score(stages, run.choices),
}));

export function Comparison({ inquire }: { inquire: Inquire }) {
  const [selected, setSelected] = useState(1);
  const record = stages[selected];
  return (
    <section id="comparison" tabIndex={-1} className={s.labs} aria-labelledby="comparison-title">
      <div className={s.wrap + " " + s.twoCol}>
        <div className={s.copy}>
          <div className={s.eyebrow}>Failure analysis</div>
          <h2 id="comparison-title">The final answer hides an earlier mistake.</h2>
          <p>
            Both scripted runs end with the right answer. On day four, Run A calls the
            finding new without a prior scan. Run B waits for the comparison.
            Scoring only the last answer would give both runs full marks.
          </p>
          <p>
            For a release evaluation, we replay the same cases across model
            versions and flag the steps where a change helped or hurt.
          </p>
          <button className={s.link} onClick={() => inquire("Clinical evaluation")}>
            Scope an evaluation <Arrow angle={-45} size={16} />
          </button>
        </div>
        <div className={s.report}>
          <table aria-label="Illustrative runs on the example MRI case">
            <thead>
              <tr>
                <th scope="col">Illustrative runs</th>
                {comparison.map((run) => (
                  <th key={run.name} scope="col">{run.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stages.map(({ time, correct }, i) => (
                <tr key={time} data-current={selected === i}>
                  <th scope="row">
                    <button
                      aria-pressed={selected === i}
                      aria-controls="checkpoint-detail"
                      onClick={() => setSelected(i)}
                    >
                      {time} <Arrow size={15} />
                    </button>
                  </th>
                  {comparison.map((run) => (
                    <td key={run.name} data-miss={run.choices[i] !== correct}>
                      {run.choices[i] === correct ? "Pass" : "Fail"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Score</th>
                {comparison.map((run) => (
                  <td key={run.name}>{run.correct} / {run.total}</td>
                ))}
              </tr>
            </tfoot>
          </table>
          <div id="checkpoint-detail" className={s.checkpoint} aria-live="polite">
            <div className={s.eyebrow}>{record.time} · {record.type}</div>
            {comparison.map(({ name, choices }) => (
              <p key={name}><b>{name}</b> “{record.answers[choices[selected]]}”</p>
            ))}
            <p>{record.reason}</p>
          </div>
          <a className={s.resourceLink} href="https://github.com/atheonxyz/clinical-evals">
            Reproduce the scores <Arrow angle={-45} size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
