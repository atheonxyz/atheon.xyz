import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { drawVolume, loadVolume, sliceCount, type Volume } from "./volume";
import s from "./Study.module.css";

const initial = 9;
const perSecond = 5;
const holdSlices = 12; // pause on the finished volume before starting over

/** A brain MRI filling in slice by slice, the way evidence reaches a model. */
export function Study() {
  const [index, setIndex] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const volume = useRef<Volume | null>(null);
  const yaw = useRef(-0.5);
  const position = useRef(initial);
  const redraw = useRef(() => {});

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    redraw.current = () => {
      if (volume.current)
        drawVolume(
          element,
          volume.current,
          Math.min(sliceCount - 1, Math.floor(position.current)),
          yaw.current,
        );
    };
    const resize = new ResizeObserver(() => redraw.current());
    resize.observe(element);
    loadVolume("/images/axial-t1.webp").then((loaded) => {
      if (cancelled) return;
      volume.current = loaded;
      redraw.current();
      element.dataset.ready = "";
    });
    return () => {
      cancelled = true;
      resize.disconnect();
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!reduced.matches);
    const change = () => {
      if (reduced.matches) setPlaying(false);
    };
    reduced.addEventListener("change", change);
    return () => reduced.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    if (!playing) return;
    // Rest while out of view without losing the visitor's play/pause choice.
    let inView = false;
    let frame = 0;
    let last = 0;
    function tick(now: number) {
      const elapsed = Math.min(0.1, (now - last) / 1000);
      last = now;
      position.current += elapsed * perSecond;
      if (position.current >= sliceCount + holdSlices) position.current = 0;
      yaw.current += elapsed * 0.05;
      setIndex(Math.min(sliceCount - 1, Math.floor(position.current)));
      redraw.current();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (inView && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(figure.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [playing]);

  return (
    <figure ref={figure} className={s.study} aria-label="Brain MRI study">
      <canvas
        ref={canvas}
        className={s.volume}
        role="img"
        aria-label="The upper half of a brain MRI drawn as stacked slices, with the newest slice on top"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          yaw.current -= e.movementX * 0.008;
          redraw.current();
        }}
      />
      <figcaption>
        <p>
          Axial T1 MRI, spread apart to show each slice. The lit slice is the
          newest evidence, and outlines are still to come. Drag to turn.
        </p>
        <div className={s.controls}>
          <button
            aria-label={playing ? "Pause MRI series" : "Play MRI series"}
            onClick={() => setPlaying(!playing)}
          >
            <Icon name={playing ? "pause" : "play"} size={15} />
          </button>
          <input
            type="range"
            min={1}
            max={sliceCount}
            value={index + 1}
            aria-label="MRI slice"
            aria-valuetext={`Slice ${index + 1} of ${sliceCount}`}
            onChange={(event) => {
              const next = event.currentTarget.valueAsNumber - 1;
              setPlaying(false);
              setIndex(next);
              position.current = next;
              redraw.current();
            }}
          />
          <span>
            Slice {index + 1} of {sliceCount}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
