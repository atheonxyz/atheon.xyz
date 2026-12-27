import { useEffect, useRef, useState } from "react";
import { clamp, followScroll, jumpTo } from "./motion";
import { scenes } from "./scenes";
import { prepare } from "./volume";
import s from "./History.module.css";

const parts: {
  tab: string;
  text: string;
  rows: [string, string][];
  caption: string;
  label: string;
  note: string;
}[] = [
  {
    tab: "History",
    text: "Every visit, scan, note and result for one patient, linked in the order it happened.",
    rows: [
      ["Visits", "Consultation notes, diagnosis and follow-up"],
      ["Tests", "Scans with reports, lab results and signals"],
      ["Treatment", "What was given, and when it changed"],
    ],
    caption:
      "Each turn is a year. White marks are scans, and thick lines are treatment. Illustration.",
    label: "What a history can hold",
    note: "First consultation, tests, diagnosis, treatment and follow-up. You choose the time window, and we check with the hospital what can be linked.",
  },
  {
    tab: "Timing",
    text: "Each record carries the day it became available, so a model never sees the future early.",
    rows: [
      ["Already arrived", "The model can use it"],
      [
        "Arrived late",
        "Counts from the day it came in, not the day of the test",
      ],
      ["Still to come", "Hidden until its day"],
    ],
    caption:
      "Filled marks have arrived by the white line. Hollow marks are still to come. Illustration.",
    label: "How answers are scored",
    note: "Every answer is judged against what was known that day. A model that says “it has grown” before the older scan arrives is guessing, even if it turns out to be right.",
  },
  {
    tab: "Change",
    text: "Follow-up scans are paired with earlier ones, so a model can learn what grew, what shrank and what stayed the same.",
    rows: [
      ["Earlier scan", "The finding as it first appeared"],
      ["Later scan", "The same patient, on a comparable exam"],
      ["The question", "Has it grown, shrunk or stayed the same?"],
    ],
    caption:
      "Each ring outlines one finding at one visit, and white is the latest. Illustration.",
    label: "Why pairs matter",
    note: "One scan shows a finding. It takes a second to show whether that finding is changing.",
  },
  {
    tab: "Outcomes",
    text: "What happened next is part of the record, so you can follow a case past the first answer to the patient’s real course.",
    rows: [
      ["First visit", "What the model expected"],
      ["Follow-up", "What the record says happened"],
      ["The score", "How close the two are"],
    ],
    caption:
      "Faint lines are courses that seemed possible at the first visit. White is what happened. Illustration.",
    label: "Where outcomes are used",
    note: "Training data, model comparisons and reinforcement learning environments.",
  },
];

/** Four views of one patient over time, pinned: figure on the left, words that light up on the right. */
export function History() {
  const [active, setActive] = useState(0);
  const [isPinned, setPinned] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current!;
    const canvases = [...element.querySelectorAll("canvas")];
    const words = [...element.querySelectorAll("article")].map((article) => [
      ...article.querySelectorAll<HTMLElement>("[data-lit]"),
    ]);
    const rows = [...element.querySelectorAll("article")].map((article) => [
      ...article.querySelectorAll<HTMLElement>("li"),
    ]);
    const shown = parts.map(() => NaN);
    const drawn = parts.map(() => "");
    // Canvas labels need redrawing once their typeface has loaded.
    document.fonts.load("14px Outfit").then(() => drawn.fill(""));
    const stop = followScroll(element, parts.length, (at, elapsed) => {
      setPinned(at !== null);
      const current =
        at === null ? -1 : Math.min(parts.length - 1, Math.floor(at));
      if (current >= 0) setActive(current);
      parts.forEach((_, i) => {
        const local = at === null ? 1 : clamp(at - i);
        const head =
          at === null
            ? Infinity
            : clamp((local + 0.04) / 0.5) * (words[i].length + 3);
        words[i].forEach((word, n) => {
          const state = n < head - 3 ? "yes" : n < head ? "edge" : "no";
          if (word.dataset.lit !== state) word.dataset.lit = state;
        });
        rows[i].forEach((row, n) => {
          row.dataset.on = String(local >= 0.3 + n * 0.13);
        });
        if (current >= 0 && Math.abs(i - current) > 1) return;
        const goal = clamp((local + (i ? 0 : 0.06)) / 0.8);
        // Trail the scroll slightly so wheel steps read as movement.
        shown[i] = Number.isNaN(shown[i])
          ? goal
          : shown[i] + (goal - shown[i]) * (1 - Math.exp(-7 * elapsed));
        const canvas = canvases[i];
        const key = [
          shown[i].toFixed(3),
          canvas.clientWidth,
          canvas.clientHeight,
        ].join();
        if (key === drawn[i]) return;
        drawn[i] = key;
        const { context, wide, high } = prepare(canvas);
        if (wide && high) scenes[i](context, wide, high, shown[i]);
      });
    });
    return stop;
  }, []);

  return (
    <section
      ref={section}
      id="history"
      tabIndex={-1}
      className={s.pin}
      aria-labelledby="history-title"
    >
      {/* Links shared before this section existed end up here. */}
      <span id="clinical-case" tabIndex={-1} />
      <div className={s.stage}>
        <div className={s.inner}>
          <h2 id="history-title" className={s.title}>
            One patient, over time
          </h2>
          {parts.map((part, i) => {
            const hidden = isPinned && active !== i;
            return (
              <article
                key={part.tab}
                className={s.part}
                data-on={active === i}
                aria-hidden={hidden}
              >
                <div className={s.figure}>
                  <canvas role="img" aria-label={part.caption} />
                  <p>{part.caption}</p>
                </div>
                <div className={s.text}>
                  <h3>{part.tab}</h3>
                  <p className={s.words}>
                    {part.text.split(" ").map((word, n) => (
                      <span key={n} data-lit="yes">
                        {word}{" "}
                      </span>
                    ))}
                  </p>
                  <ul className={s.rows}>
                    {part.rows.map(([name, detail]) => (
                      <li key={name} data-on="true">
                        <strong>{name}</strong>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={s.note}>
                    <strong>{part.label}</strong>
                    <p>{part.note}</p>
                    {part.tab === "Timing" && (
                      <a href="/research/clinical-timeline">Read the method</a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          <div className={s.tabs}>
            {parts.map(({ tab }, i) => (
              <button
                key={tab}
                aria-current={active === i ? "step" : undefined}
                onClick={() => jumpTo(section.current!, i, parts.length)}
              >
                <i
                  style={{
                    transform: `scaleX(clamp(0, var(--at, 0) - ${i}, 1))`,
                  }}
                />
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
