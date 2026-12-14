import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cohorts, type Cohort } from "./cohorts";
import { Arrow, Icon } from "./Icons";
import type { Inquire } from "./Inquiry";
import s from "./App.module.css";

function Preview({ kind }: { kind: Cohort["id"] }) {
  switch (kind) {
    case "image":
      return (
        <div className={s.radiographs}>
          <img
            src="/images/chest-frontal.webp"
            alt="Frontal chest radiograph"
            loading="lazy"
            width={734}
            height={840}
          />
          <img
            src="/images/chest-lateral.webp"
            alt="Lateral chest radiograph"
            loading="lazy"
            width={606}
            height={840}
          />
        </div>
      );
    case "scope":
      return (
        <img
          src="/images/slide.webp"
          alt="Gastric biopsy stained with hematoxylin and eosin"
          width={850}
          height={636}
          loading="lazy"
        />
      );
    case "file":
      return (
        <div className={s.note}>
          <div>Day 01 · Consultation</div>
          <p>Prior films requested for comparison.</p>
          <div>Day 08 · Follow-up</div>
          <p>Outside imaging received and reviewed.</p>
        </div>
      );
    case "signal":
      return (
        <svg
          className={s.signals}
          viewBox="0 0 440 192"
          aria-label="Illustrative ECG traces"
          role="img"
        >
          {[0, 1, 2].map((n) => (
            <g key={n} transform={"translate(0 " + (41 + n * 62) + ")"}>
              <text fill="currentColor" x="0" y="2" fontSize="12">
                {["I", "II", "III"][n]}
              </text>
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  transform={
                    "translate(" +
                    (24 + 80 * i) +
                    " 0) scale(1 " +
                    [0.72, 1, 0.49][n] +
                    ")"
                  }
                  d="M0 0h8q5-9 10 0h5l3 4 3-37 4 49 3-16h8q10-21 20 0h16"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.65"
                />
              ))}
            </g>
          ))}
        </svg>
      );
    case "labs":
      return (
        <div className={s.labValues}>
          <div>
            Test<span>Day 01</span>
            <span>Day 14</span>
          </div>
          <div>
            <b>
              Glucose<small>mg/dL</small>
            </b>
            <span>98</span>
            <span>95</span>
          </div>
          <div>
            <b>
              Hemoglobin<small>g/dL</small>
            </b>
            <span>14.1</span>
            <span>14.2</span>
          </div>
          <div>
            <b>
              Sodium<small>mmol/L</small>
            </b>
            <span>138</span>
            <span>139</span>
          </div>
        </div>
      );
    case "video":
      return (
        <div className={s.recording}>
          <svg viewBox="0 0 400 140" aria-hidden="true">
            {Array.from({ length: 100 }, (_, i) => {
              const height =
                4 + Math.abs(Math.sin(0.08 * i) ** 3 * Math.cos(3.8 * i)) * 108;
              return (
                <rect
                  key={i}
                  x={4 * i}
                  y={70 - height / 2}
                  width="2.5"
                  height={height}
                  rx="1.25"
                  fill={i < 40 ? "#ece8df" : "#6f6a60"}
                />
              );
            })}
          </svg>
          <p>“When was your last visit?”</p>
          <p>“Around six weeks ago.”</p>
        </div>
      );
  }
}

function RecordPreview({ cohort }: { cohort: Cohort }) {
  const [linked, setLinked] = useState(false);
  const { id, detail, fields } = cohort;
  return (
    <>
      <div
        id="record-preview"
        className={s.preview}
        aria-live="polite"
        data-kind={linked ? "linked" : id}
      >
        {linked ? (
          <div className={s.note}>
            <div>{detail.heading}</div>
            <p>{detail.body}</p>
          </div>
        ) : (
          <Preview kind={id} />
        )}
        <span>
          {!linked && "previewLabel" in cohort
            ? cohort.previewLabel
            : "Synthetic example"}
        </span>
      </div>
      <figcaption>
        <div>
          Example fields
          <button
            aria-controls="record-preview"
            onClick={() => setLinked(!linked)}
          >
            {linked && <Arrow angle={180} size={16} />} View{" "}
            {linked ? detail.primary : detail.alternate}{" "}
            {!linked && <Arrow size={16} />}
          </button>
        </div>
        <ul>
          {fields.map((field) => (
            <li key={field}>{field}</li>
          ))}
        </ul>
      </figcaption>
    </>
  );
}

const fieldList = cohorts.flatMap(({ label, example, formats, fields }) =>
  fields.map((field) => [label, example, formats, field]),
);
const csv = [
  ["Type", "Example cohort", "Target formats", "Field"],
  ...fieldList,
]
  .map((row) =>
    row.map((cell) => '"' + cell.replace(/"/g, '""') + '"').join(","),
  )
  .join("\r\n");
const manifest = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);

export function Library({
  selected,
  select,
  inquire,
}: {
  selected: number;
  select: (i: number) => void;
  inquire: Inquire;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [vertical, setVertical] = useState(true);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1101px)");
    const resize = () => setVertical(wide.matches);
    resize();
    wide.addEventListener("change", resize);
    return () => wide.removeEventListener("change", resize);
  }, []);
  const active = cohorts[selected];
  function changeTab(e: KeyboardEvent<HTMLButtonElement>) {
    const next = (
      {
        ArrowLeft: (selected + cohorts.length - 1) % cohorts.length,
        ArrowRight: (selected + 1) % cohorts.length,
        ArrowUp: vertical
          ? (selected + cohorts.length - 1) % cohorts.length
          : undefined,
        ArrowDown: vertical ? (selected + 1) % cohorts.length : undefined,
        Home: 0,
        End: cohorts.length - 1,
      } as Record<string, number>
    )[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
    row.current?.querySelectorAll("button")[next].focus();
  }
  return (
    <section
      id="datasets"
      tabIndex={-1}
      className={s.catalog}
      aria-labelledby="catalog-title"
    >
      <div className={s.wrap}>
        <div className={s.catalogHeader}>
          <div>
            <h2 id="catalog-title">Example datasets</h2>
            <p>
              Request records for training or a separate evaluation cohort.
              Each institution confirms availability and permitted uses.
            </p>
          </div>
          <div className={s.guides}>
            <a className={s.fieldsLink} href="/briefs/pilot.pdf">
              Pilot guide (PDF) <Icon name="download" size={16} />
            </a>
            <a
              href={manifest}
              download="atheon-example-fields.csv"
              className={s.fieldsLink}
            >
              Download field list <Icon name="download" size={16} />
            </a>
          </div>
        </div>
        <div className={s.browser}>
          <div
            ref={row}
            className={s.tabs}
            role="tablist"
            aria-label="Data type"
            aria-orientation={vertical ? "vertical" : "horizontal"}
          >
            {cohorts.map(({ id, label }, index) => (
              <button
                key={id}
                id={"tab-" + id}
                role="tab"
                aria-controls="cohort"
                aria-selected={index === selected}
                tabIndex={index === selected ? 0 : -1}
                onClick={() => {
                  select(index);
                  row.current?.scrollIntoView({ block: "nearest" });
                }}
                onKeyDown={changeTab}
              >
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {label} <Arrow size={18} />
              </button>
            ))}
          </div>
          <div
            className={s.libraryContent}
            id="cohort"
            tabIndex={0}
            role="tabpanel"
            aria-labelledby={"tab-" + active.id}
          >
            <div key={active.id} className={s.copy}>
              <h3>{active.title}</h3>
              <p>{active.description}</p>
            </div>
            <figure className={s.sample}>
              <RecordPreview key={active.id} cohort={active} />
            </figure>
            <div className={s.cohortDetails}>
              <dl className={s.metadata}>
                <div>
                  <dt>Example cohort</dt>
                  <dd>{active.example}</dd>
                </div>
                <div>
                  <dt>Target formats</dt>
                  <dd>{active.formats}</dd>
                </div>
              </dl>
              <button
                className={s.link}
                onClick={() => inquire("Request a dataset", active.example)}
              >
                Request a similar cohort <Arrow angle={-45} size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
