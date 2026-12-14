import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import s from "./Study.module.css";

// T1w volume sampled axially at 2 mm intervals, starting
// at voxel z=110. One local 8×8 atlas keeps scrubbing network-independent.
const columns = 8;
const count = columns ** 2;
const initial = 38;
const landmarks = [7, 23, initial, 48, 56];
const overview = [5, 9, 14, 20, 26, 31, initial, 43, 47, 51, 55, 59];

function Slice({ index }: { index: number }) {
  const x = ((index % columns) * 100) / (columns - 1);
  const y = (Math.floor(index / columns) * 100) / (columns - 1);
  return (
    <span
      aria-hidden="true"
      className={s.slice}
      style={{ backgroundPosition: x + "% " + y + "%" }}
    />
  );
}

export function Study() {
  const [index, setIndex] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [grid, setGrid] = useState(false);
  const view = useRef<HTMLElement>(null);
  const mode = useRef<HTMLButtonElement>(null);
  const selectedFrame = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!preference.matches);
    function onMotionChange() {
      if (preference.matches) setPlaying(false);
    }
    preference.addEventListener("change", onMotionChange);
    return () => preference.removeEventListener("change", onMotionChange);
  }, []);

  useEffect(() => {
    if (grid) selectedFrame.current?.focus({ preventScroll: true });
  }, [grid]);

  useEffect(() => {
    if (!playing) return;
    // Suspend the timer out of view without losing the visitor's play/pause choice.
    let inView = false;
    let timer: number | undefined;
    function syncPlayback() {
      window.clearInterval(timer);
      if (inView && !document.hidden) {
        timer = window.setInterval(() => setIndex((n) => (n + 1) % count), 140);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(view.current!);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [playing]);

  function choose(n: number) {
    setIndex(n);
    setPlaying(false);
    setGrid(false);
  }

  const frames = grid ? overview : landmarks;
  const closest = frames.reduce((a, b) =>
    Math.abs(index - a) <= Math.abs(index - b) ? a : b,
  );
  return (
    <figure ref={view} className={s.study} aria-label="Brain MRI study">
      <div className={s.stage}>
        {!grid && (
          <div className={s.frame}>
            <div
              className={s.scan}
              role="img"
              aria-label={
                "Axial brain MRI, slice " + (index + 1) + " of " + count
              }
            >
              <Slice index={index} />
            </div>
            <div aria-hidden="true" className={s.annotations}>
              <span>A</span>
              <span>P</span>
              <span>L</span>
              <span>R</span>
            </div>
            <span className={s.sequence}>
              MR · T1
              <br />
              Axial
            </span>
          </div>
        )}
        <div
          className={grid ? s.sheet : s.strip}
          role="group"
          aria-label="MRI slice previews"
        >
          {frames.map((n) => (
            <button
              key={n}
              ref={n === closest ? selectedFrame : undefined}
              aria-label={"View slice " + (n + 1)}
              aria-current={n === closest ? "location" : undefined}
              onClick={() => {
                choose(n);
                if (grid) mode.current?.focus({ preventScroll: true });
              }}
            >
              <Slice index={n} />
              {grid && (
                <span className={s.number}>
                  {String(n + 1).padStart(2, "0")}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <figcaption>
        <button
          aria-label={playing ? "Pause MRI series" : "Play MRI series"}
          title={playing ? "Pause MRI series" : "Play MRI series"}
          onClick={() => {
            setGrid(false);
            setPlaying(!playing);
          }}
        >
          <Icon name={playing ? "pause" : "play"} size={17} />
        </button>
        <label className={s.slider}>
          <input
            type="range"
            min={1}
            max={count}
            value={index + 1}
            aria-label="MRI slice"
            aria-valuetext={`Slice ${index + 1} of ${count}`}
            onChange={(event) => choose(event.currentTarget.valueAsNumber - 1)}
          />
        </label>
        <span className={s.readout}>
          {String(index + 1).padStart(2, "0")} <span>/ {count}</span>
        </span>
        <button
          ref={mode}
          aria-label={grid ? "Show single slice" : "Show slice grid"}
          title={grid ? "Single slice" : "Slice grid"}
          onClick={() => {
            setPlaying(false);
            setGrid(!grid);
          }}
        >
          <Icon name={grid ? "single" : "grid"} size={18} />
        </button>
      </figcaption>
    </figure>
  );
}
