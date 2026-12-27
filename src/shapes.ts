/** Ten shapes drawn with the same dots, so one can flow into the next. */
import { clamp, mix } from "./motion";

/** x and y from -1 to 1, then brightness: 0 is dim, 1 is pink, 2 is white. */
type Dot = [number, number, number];
type Shape = (random: () => number) => Dot;

const total = 3600;
const turn = Math.PI * 2;

/** The same numbers every time, so a shape never changes between visits. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const inDisc = (random: () => number, r: number): [number, number] => {
  const angle = random() * turn;
  const reach = Math.sqrt(random()) * r;
  return [Math.cos(angle) * reach, Math.sin(angle) * reach];
};
const bump = (x: number, at: number, width: number) =>
  Math.exp(-(((x - at) / width) ** 2));

/** Patients as rows, with a cluster at each visit. */
const visits = [
  [-0.8, -0.35, 0.1, 0.72],
  [-0.62, -0.5, 0.35],
  [-0.85, -0.1, 0.05, 0.5, 0.85],
  [-0.4, 0.2, 0.62],
  [-0.75, -0.55, 0.0, 0.42],
  [-0.2, 0.3, 0.45, 0.8],
];
const longitudinal: Shape = (random) => {
  const row = Math.floor(random() * visits.length);
  const y = -0.75 + row * 0.3;
  if (random() < 0.32) return [random() * 1.9 - 0.95, y, 0];
  const visit = Math.floor(random() * visits[row].length);
  const [dx, dy] = inDisc(random, 0.062);
  return [
    visits[row][visit] + dx,
    y + dy,
    visit === visits[row].length - 1 ? 2 : 1,
  ];
};

/** A chest X-ray: ribs, collarbones, spine, heart and diaphragm. */
/** Half the width of the rib cage at a height. */
const cage = (y: number) => 0.78 * clamp((y + 1.02) / 1.25) ** 0.4;
/** The top of the diaphragm. The side with the liver sits higher. */
const diaphragm = (x: number) => {
  const side = x < 0 ? 0.54 : 0.62;
  return side + 0.75 * (Math.abs(x) - 0.36) ** 2;
};
const heart = (x: number, y: number) => {
  const lean = (y - 0.24) * 0.32;
  const wide = x - 0.12 - lean < 0 ? 0.24 : 0.33;
  return Math.hypot((x - 0.12 - lean) / wide, (y - 0.24) / 0.42);
};
const radiology: Shape = (random) => {
  for (;;) {
    const pick = random();
    const side = random() < 0.5 ? -1 : 1;
    const along = random();
    if (pick < 0.56) {
      // Each rib leaves the spine, rises a little, then drops to the side.
      const rib = Math.floor(random() * 9);
      const start = -0.8 + rib * 0.155;
      const drop = 0.1 + rib * 0.018;
      const y = start - 0.07 * Math.sin(along * 2.6) + drop * along ** 2.4 * 2;
      const x = side * mix(0.1, cage(start + drop), along);
      if (y > diaphragm(x) - 0.02 || heart(x, y) < 1.03) continue;
      const edge = random() < 0.5 ? -1 : 1;
      return [
        x,
        y + edge * 0.026 + (random() - 0.5) * 0.012,
        along > 0.86 ? 2 : 1,
      ];
    }
    if (pick < 0.64) {
      const y = -0.72 - 0.17 * along + 0.05 * Math.sin(along * Math.PI * 2);
      const edge = random() < 0.5 ? -0.022 : 0.022;
      return [side * mix(0.07, 0.8, along), y + edge, 2];
    }
    if (pick < 0.73) {
      const bone = Math.floor(random() * 13);
      const y = -0.95 + bone * 0.125 + random() * 0.085;
      return [(random() - 0.5) * 0.13, y, 0];
    }
    if (pick < 0.88) {
      // Mostly its outline, with a few dots inside.
      const outline = random() < 0.7;
      const angle = random() * turn;
      const reach = outline ? 1 : Math.sqrt(random());
      const y = 0.24 + Math.sin(angle) * 0.42 * reach;
      const x =
        0.12 +
        (y - 0.24) * 0.32 +
        Math.cos(angle) * (Math.cos(angle) < 0 ? 0.24 : 0.33) * reach;
      if (y > diaphragm(x)) continue;
      return [x, y + (random() - 0.5) * 0.012, outline ? 1 : 0];
    }
    const x = side * mix(0.06, 0.78, along);
    const top = diaphragm(x);
    if (random() < 0.6) return [x, top + random() * 0.014, 2];
    return [x, top + random() ** 2 * 0.26, 0];
  }
};

/** A plate of wells, filled to different levels. */
const laboratory: Shape = (random) => {
  const column = Math.floor(random() * 8);
  const row = Math.floor(random() * 6);
  const level =
    (Math.sin(column * 2.1 + row * 1.3) +
      Math.sin(column * 0.7 - row * 2.4) +
      2) /
    4;
  const x = -0.875 + column * 0.25;
  const y = -0.625 + row * 0.25;
  if (random() < 0.4) {
    const angle = random() * turn;
    return [x + Math.cos(angle) * 0.1, y + Math.sin(angle) * 0.1, 0];
  }
  const [dx, dy] = inDisc(random, 0.03 + level * 0.055);
  return [x + dx, y + dy, level > 0.72 ? 2 : 1];
};

/** The fan of an ultrasound probe, with a dark pocket inside. */
const ultrasound: Shape = (random) => {
  for (;;) {
    const angle = (random() - 0.5) * 1.35;
    const arc = random();
    const edge = random() < 0.16;
    const depth = edge
      ? random() < 0.5
        ? 0.34
        : 1.8
      : 0.34 + Math.sqrt(arc) * 1.46;
    const x = Math.sin(angle) * depth;
    const y = Math.cos(angle) * depth - 1.05;
    const pocket = Math.hypot((x - 0.12) / 0.36, (y - 0.12) / 0.24);
    if (pocket < 1) continue;
    const band = Math.sin(depth * 24) > 0.1;
    if (!edge && !band && pocket > 1.25 && random() < 0.7) continue;
    return [x, y, pocket < 1.2 ? 2 : edge ? 1 : band ? 1 : 0];
  }
};

/** Three leads, three beats each. */
const cardiology: Shape = (random) => {
  const lead = Math.floor(random() * 3);
  const x = random();
  const beat = (x * 3) % 1;
  const size = [1, 0.75, 0.9][lead];
  const height =
    0.055 * bump(beat, 0.2, 0.04) -
    0.05 * bump(beat, 0.37, 0.012) +
    0.42 * bump(beat, 0.41, 0.016) -
    0.13 * bump(beat, 0.45, 0.014) +
    0.1 * bump(beat, 0.68, 0.055);
  // Spread dots up the spike, which covers little width.
  const spike = random() < 0.35;
  if (spike) {
    const near = 0.41 + (random() - 0.5) * 0.1;
    const tall =
      -0.05 * bump(near, 0.37, 0.012) +
      0.42 * bump(near, 0.41, 0.016) -
      0.13 * bump(near, 0.45, 0.014);
    return [
      ((Math.floor(x * 3) + near) / 3) * 1.9 - 0.95,
      -0.5 + lead * 0.58 - tall * size,
      2,
    ];
  }
  return [
    x * 1.9 - 0.95,
    -0.5 + lead * 0.58 - height * size + (random() - 0.5) * 0.012,
    1,
  ];
};

/** The back of an eye: the rim, the bright disc and vessels leaving it. */
const ophthalmology: Shape = (random) => {
  const pick = random();
  if (pick < 0.2) {
    const angle = random() * turn;
    return [Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, 1];
  }
  if (pick < 0.32) {
    const [x, y] = inDisc(random, 0.13);
    return [x + 0.42, y, 2];
  }
  if (pick < 0.42) {
    const [x, y] = inDisc(random, 0.88);
    return [x, y, 0];
  }
  const vessel = Math.floor(random() * 8);
  const along = random();
  const up = vessel % 2 ? 1 : -1;
  const spread = [0.75, 0.75, 0.42, 0.42, 0.62, 0.62, 0.3, 0.3][vessel];
  const left = vessel < 4;
  const reach = left ? -1.15 : 0.42;
  const fork = random() < 0.4 && along > 0.45 ? (along - 0.45) * 0.35 : 0;
  const x = 0.42 + reach * along;
  const y =
    up * (spread * Math.sin(along * (left ? 2.5 : 1.5)) + fork) +
    Math.sin(along * 16 + vessel) * 0.014;
  if (Math.hypot(x, y) > 0.89)
    return [0.42 + (random() - 0.5) * 0.1, (random() - 0.5) * 0.1, 2];
  return [x, y + (random() - 0.5) * 0.022 * (1 - along), 1];
};

/** Tissue under a microscope: cell walls and their nuclei. */
const pathology: Shape = (random) => {
  const row = Math.floor(random() * 7);
  const column = Math.floor(random() * 7);
  const id = row * 7 + column;
  const x =
    -0.84 + column * 0.27 + (row % 2) * 0.13 + Math.sin(id * 12.9) * 0.03;
  const y = -0.78 + row * 0.26 + Math.sin(id * 7.3) * 0.03;
  if (random() < 0.58) {
    const angle = random() * turn;
    const r = 0.125 * (1 + 0.12 * Math.sin(angle * 3 + id));
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r, 1];
  }
  const [dx, dy] = inDisc(random, id % 5 === 0 ? 0.062 : 0.038);
  return [x + dx + 0.02, y + dy, id % 5 === 0 ? 2 : 1];
};

/** Channels of an EEG, with one event crossing all of them. */
const neurophysiology: Shape = (random) => {
  const channel = Math.floor(random() * 9);
  const x = random() < 0.35 ? 0.42 + random() * 0.26 : random();
  const event = bump(x, 0.55, 0.09);
  const wave =
    0.022 * Math.sin(x * 62 + channel * 1.9) +
    0.014 * Math.sin(x * 117 + channel * 4.1) +
    event * 0.085 * Math.sin(x * 88 + channel * 0.35);
  return [x * 1.9 - 0.95, -0.8 + channel * 0.2 + wave, event > 0.35 ? 2 : 1];
};

/** An uneven patch of skin seen through a round lens. */
const dermatology: Shape = (random) => {
  const pick = random();
  const angle = random() * turn;
  if (pick < 0.2) return [Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 1];
  if (pick < 0.3) {
    const [x, y] = inDisc(random, 0.86);
    return [x, y, 0];
  }
  const rim =
    0.46 *
    (1 +
      0.16 * Math.sin(angle * 2 + 0.8) +
      0.1 * Math.sin(angle * 5) +
      0.05 * Math.sin(angle * 9 + 2));
  const reach = pick < 0.5 ? 1 : Math.sqrt(random());
  const net = Math.sin(angle * 11) * Math.sin(reach * 19) > 0.25;
  return [
    Math.cos(angle) * rim * reach + 0.04,
    Math.sin(angle) * rim * reach,
    net && reach < 0.95 ? 2 : 1,
  ];
};

/** Two strands and the pairs between them. */
const oncology: Shape = (random) => {
  const tilt = 0.42;
  const pick = random();
  let along: number;
  let across: number;
  let light = 1;
  if (pick < 0.62) {
    along = random() * 2 - 1;
    const strand = random() < 0.5 ? 0 : Math.PI;
    across = Math.sin(along * 6.6 + strand) * 0.36 + (random() - 0.5) * 0.03;
    light = Math.cos(along * 6.6 + strand) > 0 ? 2 : 1;
  } else {
    along = -0.96 + Math.floor(random() * 25) * 0.08;
    across = Math.sin(along * 6.6) * 0.36 * (random() * 2 - 1);
    light = 0;
  }
  return [
    across * Math.cos(tilt) + along * Math.sin(tilt),
    along * Math.cos(tilt) - across * Math.sin(tilt),
    light,
  ];
};

const order: Shape[] = [
  longitudinal,
  radiology,
  laboratory,
  ultrasound,
  cardiology,
  ophthalmology,
  pathology,
  neurophysiology,
  dermatology,
  oncology,
];

export function buildShapes() {
  return order.map((shape, i) => {
    const random = seeded(i * 7919 + 17);
    const dots = Array.from({ length: total }, () => shape(random));
    // Neighbours stay near each other from one shape to the next.
    return dots.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  });
}

const shades = ["#6d4351", "#d98fa5", "#fff"];
/** Draws the dots at `at`, where 2.5 is halfway from shape 2 to shape 3. */
export function drawShapes(
  c: CanvasRenderingContext2D,
  wide: number,
  high: number,
  shapes: Dot[][],
  at: number,
) {
  const from = Math.min(shapes.length - 1, Math.floor(at));
  const to = Math.min(shapes.length - 1, from + 1);
  const part = at - from;
  const scale = Math.min(wide, high) * 0.47;
  const size = Math.max(1.5, scale / 150);
  const paths = shades.map(() => new Path2D());
  for (let i = 0; i < total; i++) {
    const a = shapes[from][i];
    const b = shapes[to][i];
    // Dots leave one after another and swing out on the way.
    const late = ((i * 0.618034) % 1) * 0.45;
    const t = clamp((part - late) / 0.55);
    const eased = t * t * (3 - 2 * t);
    const swing =
      Math.sin(eased * Math.PI) * 0.16 * (((i * 0.754878) % 1) - 0.3);
    const x = mix(a[0], b[0], eased) - (b[1] - a[1]) * swing + a[0] * swing;
    const y = mix(a[1], b[1], eased) + (b[0] - a[0]) * swing + a[1] * swing;
    paths[eased < 0.5 ? a[2] : b[2]].rect(
      wide / 2 + x * scale,
      high / 2 + y * scale,
      size,
      size,
    );
  }
  paths.forEach((path, i) => {
    c.fillStyle = shades[i];
    c.fill(path);
  });
}
