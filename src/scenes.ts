/** The four figures in the patient history section. `t` runs from 0 to 1. */
import { clamp, mix, span } from "./motion";

type Context = CanvasRenderingContext2D;
type Scene = (c: Context, wide: number, high: number, t: number) => void;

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

/** Four years as a spiral, from the first visit in the middle out to today. */
const turns = 4;
type Kind = "note" | "scan" | "course";
/** When each record falls, in years, and how long a course of treatment ran. */
const history: [number, Kind, number?][] = [
  [0, "note"],
  [0.14, "note"],
  [0.33, "scan"],
  [0.52, "note"],
  [0.8, "note"],
  [1.02, "note"],
  [1.2, "note"],
  [1.36, "scan"],
  [1.47, "note"],
  [1.55, "course", 0.32],
  [1.98, "note"],
  [2.1, "note"],
  [2.24, "note"],
  [2.34, "scan"],
  [2.45, "note"],
  [2.52, "course", 0.42],
  [3.02, "note"],
  [3.12, "note"],
  [3.23, "note"],
  [3.35, "scan"],
  [3.5, "note"],
  [3.62, "note"],
  [3.78, "note"],
  [3.92, "note"],
];
const years: Scene = (c, wide, high, t) => {
  const x = wide / 2;
  const y = high / 2;
  const reach = Math.min(wide * 0.46, high * 0.47, high / 2 - 12);
  const now = span(t, 0, 1) * turns;
  const point = (year: number): [number, number] => {
    const angle = -Math.PI / 2 + year * turn;
    const r = reach * mix(0.14, 1, year / turns);
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  };
  const path = (from: number, to: number) => {
    c.beginPath();
    const steps = Math.max(2, Math.ceil((to - from) * 90));
    for (let i = 0; i <= steps; i++)
      c.lineTo(...point(mix(from, to, i / steps)));
  };
  c.lineCap = "round";
  c.strokeStyle = line;
  c.lineWidth = 1;
  path(0, turns);
  c.stroke();
  if (now > 0) {
    c.strokeStyle = deep;
    c.lineWidth = 2;
    path(0, now);
    c.stroke();
  }
  for (const [from, kind, length = 0] of history)
    if (kind === "course" && from < now) {
      c.strokeStyle = pink;
      c.lineWidth = Math.max(6, reach * 0.035);
      path(from, Math.min(now, from + length));
      c.stroke();
    }

  // Each scan is joined to the one before it.
  const scans = history.filter(([, kind]) => kind === "scan");
  c.strokeStyle = "#fff";
  c.lineWidth = 1.2;
  scans.slice(1).forEach(([year], i) => {
    const grown = clamp((now - year) / 0.18);
    if (!grown) return;
    const [ax, ay] = point(scans[i][0]);
    const [bx, by] = point(year);
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(mix(ax, bx, grown), mix(ay, by, grown));
    c.stroke();
  });
  for (const [year, kind] of history) {
    if (kind === "course") continue;
    const here = clamp((now - year) / 0.08 + (year ? 0 : 1));
    const [px, py] = point(year);
    if (kind === "scan") {
      const r = Math.max(6, reach * 0.034);
      if (here) dot(c, px, py, r * mix(1.7, 1, here), "#fff");
      else dot(c, px, py, r * 0.7, "#09090b", "#5b5b66");
    } else if (here) dot(c, px, py, mix(7, 4.2, here), pink);
    else dot(c, px, py, 3, "#09090b", "#4b4b55");
  }
  const [hx, hy] = point(now);
  c.globalAlpha = 0.25;
  dot(c, hx, hy, 11, "#fff");
  c.globalAlpha = 1;
  dot(c, hx, hy, 4.5, "#fff");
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

export const scenes: Scene[] = [years, timing, change, outcomes];
