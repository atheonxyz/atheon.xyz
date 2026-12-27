import { useEffect, useRef } from "react";
import { clamp } from "./motion";
import s from "./Story.module.css";

const tags = [
  "prior scans",
  "repeat labs",
  "medication changes",
  "late reports",
  "follow-up visits",
];

/** Each word is its own span so it can light up. The last words carry an underline. */
function Passage({ text, marked }: { text: string; marked: string }) {
  const words = (part: string) =>
    part.split(" ").map((word, i) => (
      <span key={i} data-word>
        {i > 0 && " "}
        {word}
      </span>
    ));
  return (
    <p data-passage>
      {words(text)} <u>{words(marked)}</u>
      <span data-word>.</span>
    </p>
  );
}

/** The problem, an arrow that draws itself, and what Atheon does about it. */
export function Story() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = section.current!;
    const passages = [
      ...element.querySelectorAll<HTMLElement>("[data-passage]"),
    ].map((passage) => ({
      passage,
      words: [...passage.querySelectorAll<HTMLElement>("[data-word]")],
    }));
    const arrow = element.querySelector("svg")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      const high = window.innerHeight;
      for (const { passage, words } of passages) {
        const { top, height } = passage.getBoundingClientRect();
        const seen = (high * 0.88 - top) / (high * 0.3 + height);
        const lit = reduced.matches ? Infinity : seen * words.length;
        words.forEach((word, i) => {
          word.dataset.lit =
            lit >= words.length || i < lit - 1
              ? "yes"
              : i < lit + 1
                ? "edge"
                : "no";
        });
      }
      const { top, height } = arrow.getBoundingClientRect();
      const drawn = reduced.matches
        ? 1
        : clamp((high * 0.78 - top) / (height + high * 0.12));
      element.style.setProperty("--drawn", drawn.toFixed(3));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    reduced.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      reduced.removeEventListener("change", update);
    };
  }, []);
  return (
    <section ref={section} className={s.story}>
      <Passage
        text="One scan or one visit is never"
        marked="the whole patient"
      />
      <div className={s.between}>
        <svg viewBox="0 0 400 200" fill="none" aria-hidden="true">
          <path
            pathLength="1"
            d="M8 4V72Q8 104 40 104H352Q384 104 384 136V192"
          />
          <path className={s.head} d="M368 177 384 194 400 177" />
        </svg>
        <ul aria-label="What one visit leaves out">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
      <Passage
        text="Atheon links each patient’s records over time, so models can learn from and be tested on"
        marked="the full history"
      />
    </section>
  );
}
