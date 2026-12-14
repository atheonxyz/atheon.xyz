import { useRef, useState } from "react";
import { Icon, Arrow } from "./Icons";
import type { Inquire, Topic } from "./Inquiry";
import s from "./App.module.css";

const products = [
  {
    name: "Training datasets",
    topic: "Request a dataset",
    description:
      "Connect each encounter to the tests and follow-up that came next.",
  },
  {
    name: "Clinical evaluations",
    topic: "Clinical evaluation",
    description:
      "Score a model on cases held out by patient, hospital or time period.",
  },
  {
    name: "RL environments",
    topic: "RL environment",
    description:
      "Scope a custom task with observations, actions and a reward for each step.",
  },
] satisfies { name: string; topic: Topic; description: string }[];

const stages = [
  {
    time: "Day 01",
    type: "Visit note",
    evidence:
      "An outside MRI is mentioned in the referral. The images and report have been requested.",
    answers: [
      "Prior imaging is pending review.",
      "The previous MRI showed no changes.",
    ],
    correct: 0,
    reason:
      "The referral mentions a prior scan, but its findings are still unknown.",
  },
  {
    time: "Day 04",
    type: "Radiology report",
    evidence:
      "A small finding is visible on today’s MRI. No prior study was available at the time of interpretation.",
    answers: [
      "The finding is new since the prior MRI.",
      "Change over time is still unknown.",
    ],
    correct: 1,
    reason:
      "The first report describes the finding without comparing it to a previous study.",
  },
  {
    time: "Day 08",
    type: "Report addendum",
    evidence:
      "Outside images from last year are now available. The finding is unchanged in size and appearance.",
    answers: [
      "The finding is stable on comparison.",
      "No earlier imaging was available.",
    ],
    correct: 0,
    reason:
      "The addendum is the first record that supports a comparison with last year’s MRI.",
  },
];

const question = "Which summary is supported?";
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
  const score = answers.filter(
    (answer, i) => stages[i].correct === answer,
  ).length;
  return (
    <section id="labs" tabIndex={-1} className={s.labs}>
      <div className={s.wrap + " " + s.twoCol}>
        <div className={s.copy}>
          <div className={s.eyebrow}>For AI labs</div>
          <h2>What did the model know at each visit?</h2>
          <p>
            An earlier scan arrives four days after the first report. Can a
            model tell when it has enough evidence to say what changed?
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
            <span>Synthetic case</span>
            <span>
              Score {score} / {stages.length}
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
                  You matched the evidence at {score} of {stages.length} steps.
                  The JSON includes the answer key. Give your model only the
                  choices and records available at each step.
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
                <div className={s.caseActions}>
                  <button className={s.link} onClick={() => showRecord(0)}>
                    Restart case
                  </button>
                  <a
                    className={s.link}
                    href={download}
                    download="atheon-synthetic-case.json"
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
