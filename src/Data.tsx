import { useEffect, useRef, useState } from "react";
import type { Inquire } from "./Inquiry";
import { clamp, followScroll, jumpTo } from "./motion";
import { buildShapes, drawShapes } from "./shapes";
import { loadVolume, prepare } from "./volume";
import s from "./Data.module.css";

/** In the order of the shapes in shapes.ts. */
const areas = [
  [
    "Longitudinal care",
    "Visit notes, diagnostic tests, treatments and outcomes across repeat visits",
  ],
  [
    "Radiology",
    "Comparable CT, MRI or X-ray exams with signed reports, at least two per patient",
  ],
  [
    "Laboratory medicine",
    "Serial lab panels with units, reference ranges and encounter details",
  ],
  ["Ultrasound", "Non-cardiac still images and cine loops with signed reports"],
  ["Cardiology", "Interpreted 12-lead ECGs, some linked to timed lab results"],
  [
    "Ophthalmology",
    "Fundus photographs and optical coherence tomography (OCT) volumes",
  ],
  [
    "Digital pathology",
    "Whole-slide histology images linked to specimens and pathology reports",
  ],
  [
    "Neurophysiology",
    "EEG and EMG waveforms with readings, and event markers where recorded",
  ],
  [
    "Dermatology",
    "Clinical photographs or dermoscopy images linked to diagnoses",
  ],
  [
    "Oncology",
    "Pathology and molecular findings linked to treatment and follow-up",
  ],
];

/** The clinical areas, pinned: one set of dots takes the shape of each in turn. */
export function Data({ inquire }: { inquire: Inquire }) {
  const [active, setActive] = useState(0);
  const [isPinned, setPinned] = useState(false);
  const pin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current!;
    let shapes: ReturnType<typeof buildShapes> | null = null;
    let cancelled = false;
    let shown = NaN;
    let drawn = "";
    loadVolume("/images/axial-t1.webp").then(
      (volume) => {
        if (!cancelled) shapes = buildShapes(volume);
      },
      () => {
        if (!cancelled) shapes = buildShapes(null);
      },
    );
    const stop = followScroll(pin.current!, areas.length, (at, elapsed) => {
      setPinned(at !== null);
      if (at === null) return;
      const current = Math.min(areas.length - 1, Math.floor(at));
      setActive(current);
      // Each shape forms early in its part of the scroll, then holds.
      const goal = current ? current - 1 + clamp((at - current) / 0.55) : 0;
      shown = Number.isNaN(shown)
        ? goal
        : shown + (goal - shown) * (1 - Math.exp(-7 * elapsed));
      if (Math.abs(goal - shown) < 0.0005) shown = goal;
      const key = [
        shown.toFixed(4),
        target.clientWidth,
        target.clientHeight,
      ].join();
      if (!shapes || key === drawn) return;
      drawn = key;
      const { context, wide, high } = prepare(target);
      if (wide && high) drawShapes(context, wide, high, shapes, shown);
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <section
      id="data"
      tabIndex={-1}
      className={s.data}
      aria-labelledby="data-title"
    >
      <div ref={pin} className={s.pin}>
        <div className={s.stage}>
          <div className={s.inner}>
            <div className={s.figure}>
              <canvas ref={canvas} aria-hidden="true" />
              <p>
                Drawn from dots as an illustration. Records were collected
                between 2020 and 2026.
              </p>
            </div>
            <div className={s.side}>
              <p className={s.label}>Clinical data</p>
              <h2 id="data-title">
                Ten clinical areas, from hospitals and diagnostic centres in the
                USA and India.
              </h2>
              <ol>
                {areas.map(([name, records], i) => (
                  <li key={name} data-on={active === i}>
                    <h3>
                      {isPinned ? (
                        <button
                          aria-current={active === i ? "step" : undefined}
                          onClick={() => jumpTo(pin.current!, i, areas.length)}
                        >
                          {name}
                        </button>
                      ) : (
                        name
                      )}
                    </h3>
                    <div className={s.detail}>
                      <div>
                        <p>{records}</p>
                        <button
                          aria-haspopup="dialog"
                          aria-label={`Request the ${name.toLowerCase()} dataset`}
                          onClick={() =>
                            inquire(
                              "Request a dataset",
                              `I’m interested in the ${name.toLowerCase()} dataset. `,
                            )
                          }
                        >
                          Request dataset
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
              <div className={s.ticks} aria-hidden="true">
                {areas.map(([name], i) => (
                  <i key={name} data-on={active === i}>
                    {name}
                  </i>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
