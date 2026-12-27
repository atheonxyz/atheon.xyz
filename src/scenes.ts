/** The four figures in the patient history section. `t` runs from 0 to 1. */
import { mix, span } from "./motion";
import type { Volume } from "./volume";

type Context = CanvasRenderingContext2D;
type Scene = (
  c: Context,
  wide: number,
  high: number,
  t: number,
  volume: Volume | null,
) => void;

const pink = "#d98fa5";
const deep = "#8a2a4a";
const line = "#33333b";
const grey = "#9d9da6";
const turn = Math.PI * 2;

function dot(
  c: Context,
  x: number,
  y: number,
  r: number,
  fill?: string,
  stroke?: string,
) {
  c.beginPath();
  c.arc(x, y, r, 0, turn);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}

/** A year as a dial. The scan is uncovered as the year goes round. */
const visits = [0, 2, 3, 9, 10, 17, 26, 27, 39, 51];
const year: Scene = (c, wide, high, t, volume) => {
  const x = wide / 2;
  const y = high / 2;
  const r = Math.min(wide, high) * 0.46;
  const at = span(t, 0, 1) * 52;
  const start = -Math.PI / 2;
  c.lineWidth = 1;
  dot(c, x, y, r, undefined, line);
  const inner = r * 0.78;
  if (volume) {
    c.save();
    c.beginPath();
    c.arc(x, y, inner, 0, turn);
    c.clip();
    const { image } = volume[9];
    const size = (inner * 2) / 244;
    const place = (alpha: number) => {
      c.globalAlpha = alpha;
      c.drawImage(
        image,
        x - (image.width / 2) * size,
        y - (image.height / 2) * size,
        image.width * size,
        image.height * size,
      );
    };
    place(0.12);
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, inner, start, start + (at / 52) * turn);
    c.clip();
    place(1);
    c.restore();
  }
  dot(c, x, y, inner, undefined, line);
  for (let week = 0; week < 52; week++) {
    const angle = start + (week / 52) * turn;
    const visit = visits.includes(week);
    const past = week <= at;
    c.strokeStyle = visit && past ? pink : past ? "#77777f" : "#3c3c44";
    c.lineWidth = visit && past ? 4 : 1.2;
    c.beginPath();
    c.moveTo(x + Math.cos(angle) * r * 0.85, y + Math.sin(angle) * r * 0.85);
    c.lineTo(
      x + Math.cos(angle) * r * (visit && past ? 0.95 : 0.91),
      y + Math.sin(angle) * r * (visit && past ? 0.95 : 0.91),
    );
    c.stroke();
  }
  c.strokeStyle = pink;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, r, start, start + (at / 52) * turn);
  c.stroke();
  const end = start + (at / 52) * turn;
  dot(c, x + Math.cos(end) * r, y + Math.sin(end) * r, 4, "#fff");
};

/** Record types as lanes, and the present as a line crossing them. */
const lanes: [string, number[]][] = [
  ["Notes", [0.03, 0.2, 0.41, 0.63, 0.9]],
  ["Scans", [0.12, 0.52, 0.86]],
  ["Labs", [0.07, 0.24, 0.36, 0.58, 0.72, 0.93]],
  ["Signals", [0.17, 0.67]],
  ["Treatment", [0.46, 0.55, 0.64, 0.76]],
];
const timing: Scene = (c, wide, high, t) => {
  const left = wide * 0.08;
  const right = wide * 0.92;
  const labels = Math.min(96, wide * 0.26);
  const from = left + labels;
  const tall = Math.min(high * 0.72, high - 40, 400);
  // Room above for the word on the moving line.
  const top = Math.max(36, (high - tall) / 2);
  const now = mix(from, right, span(t, 0, 1) * 0.8 + 0.04);
  c.font = "400 14px Outfit, sans-serif";
  c.textBaseline = "middle";
  c.fillStyle = "rgb(138 42 74 / 0.16)";
  c.fillRect(from, top, now - from, tall);
  lanes.forEach(([name, events], i) => {
    const y = top + ((i + 0.5) / lanes.length) * tall;
    c.fillStyle = grey;
    c.textAlign = "left";
    c.fillText(name, left, y);
    c.strokeStyle = line;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(from, y);
    c.lineTo(right, y);
    c.stroke();
    for (const event of events) {
      const x = mix(from + 8, right - 4, event);
      const fresh = Math.max(0, 1 - Math.abs(now - x - 12) / 40);
      if (x <= now)
        dot(c, x, y, 6 + fresh * 3, fresh > 0.05 ? "#f3cfd9" : pink);
      else dot(c, x, y, 5, "#09090b", "#5b5b66");
    }
  });
  c.strokeStyle = "#fff";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(now, top - 10);
  c.lineTo(now, top + tall);
  c.stroke();
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.fillText("Today", now, top - 22);
};

/** One finding outlined at each visit: it grows, then shrinks after treatment. */
const sizes = [0.3, 0.4, 0.53, 0.68, 0.84, 1, 0.92, 0.76, 0.6, 0.47];
const change: Scene = (c, wide, high, t) => {
  const x = wide / 2;
  const y = high / 2;
  const r = Math.min(wide, high) * 0.42;
  const at = span(t, 0, 0.95) * (sizes.length - 1);
  const ring = (visit: number) => {
    const low = Math.floor(visit);
    const size = mix(
      sizes[low],
      sizes[Math.min(sizes.length - 1, low + 1)],
      visit - low,
    );
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const angle = (i / 120) * turn;
      const wobble =
        1 +
        0.09 * Math.sin(angle * 2 + 0.6) +
        0.05 * Math.sin(angle * 3 + 2 + visit * 0.12) +
        0.025 * Math.sin(angle * 5 + 1);
      c.lineTo(
        x + size * r * 0.07 + Math.cos(angle) * size * r * 0.9 * wobble,
        y - size * r * 0.05 + Math.sin(angle) * size * r * 0.86 * wobble,
      );
    }
    c.closePath();
  };
  for (let i = 0; i < at; i++) {
    ring(i);
    if (i < 6) {
      c.fillStyle = "rgb(138 42 74 / 0.1)";
      c.fill();
    }
    c.strokeStyle = i < 6 ? pink : deep;
    c.globalAlpha = mix(0.35, 0.9, i / sizes.length);
    c.lineWidth = 1.3;
    c.stroke();
    c.globalAlpha = 1;
  }
  ring(at);
  c.fillStyle = "rgb(217 143 165 / 0.14)";
  c.fill();
  c.strokeStyle = "#fff";
  c.lineWidth = 2;
  c.stroke();
};

/** Many courses look possible at the first visit. Follow-up shows the real one. */
const outcomes: Scene = (c, wide, high, t) => {
  const left = wide * 0.1;
  const right = wide * 0.9;
  const middle = high / 2;
  const reach = Math.min(high * 0.36, wide * 0.42);
  const course = (n: number, along: number) =>
    middle +
    reach * n * along ** 1.35 +
    reach * 0.11 * Math.sin(along * 7 + n * 9) * along * (1 - along * 0.4);
  const draw = (n: number, to: number) => {
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const along = (i / 60) * to;
      c.lineTo(mix(left, right, along), course(n, along));
    }
    c.stroke();
  };
  const open = span(t, 0, 0.35);
  const known = span(t, 0.3, 0.95);
  c.lineWidth = 1.1;
  for (let i = 0; i < 25; i++) {
    c.strokeStyle = pink;
    c.globalAlpha = mix(0.5, 0.16, known);
    draw(i / 12 - 1, open);
  }
  c.globalAlpha = 1;
  const real = -0.42;
  if (known > 0) {
    c.strokeStyle = "#fff";
    c.lineWidth = 2.4;
    draw(real, known);
    for (const visit of [0.22, 0.45, 0.7, 1])
      if (visit <= known + 0.001)
        dot(
          c,
          mix(left, right, visit),
          course(real, visit),
          5,
          visit === 1 ? "#fff" : pink,
        );
  }
  dot(c, left, middle, 6, "#fff");
};

export const scenes: Scene[] = [year, timing, change, outcomes];
