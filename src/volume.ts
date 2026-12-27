/**
 * The scan in the hero. Everything drawn comes from the slices in one image:
 * each head outline is traced from its pixels, then stacked in order.
 * The image holds only slices above the eyes, so no face can be rebuilt.
 */
const columns = 8;
const width = 192;
const height = 240;
const rays = 144;
const spacing = 3.6; // slices are 2 mm apart; spread for legibility
const tilt = 0.56; // sine of the viewing angle
const rise = Math.sqrt(1 - tilt * tilt);
export const sliceCount = 32;

type Layer = { image: HTMLCanvasElement; outline: [number, number][] };
export type Volume = Layer[];

/** Near-black to pale pink. */
const stops = [
  [12, 9, 12],
  [74, 24, 44],
  [160, 62, 96],
  [226, 160, 180],
  [255, 243, 246],
];
function ramp(value: number) {
  const at = Math.min(0.9999, Math.max(0, value)) * (stops.length - 1);
  const low = Math.floor(at);
  return stops[low].map((c, i) => c + (stops[low + 1][i] - c) * (at - low));
}

function trace(data: Uint8ClampedArray) {
  const radii = Array.from({ length: rays }, (_, i) => {
    const angle = (i / rays) * Math.PI * 2;
    for (let r = 118; r > 2; r -= 0.5) {
      const x = Math.round(width / 2 + Math.cos(angle) * r);
      const y = Math.round(height / 2 + Math.sin(angle) * r);
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      if (data[(y * width + x) * 4] > 44) return r;
    }
    return 2;
  });
  // A median, then a mean, removes specks outside the head.
  const near = (list: number[], i: number, reach: number) =>
    Array.from(
      { length: reach * 2 + 1 },
      (_, n) => list[(i + n - reach + rays) % rays],
    );
  const steady = radii.map(
    (_, i) => near(radii, i, 4).sort((a, b) => a - b)[4],
  );
  return steady.map((_, i): [number, number] => {
    const r = near(steady, i, 2).reduce((a, b) => a + b) / 5 + 0.5;
    const angle = (i / rays) * Math.PI * 2;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
}

export async function loadVolume(source: string): Promise<Volume> {
  const atlas = new Image();
  atlas.src = source;
  await atlas.decode();
  return Array.from({ length: sliceCount }, (_, i) => {
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    const context = image.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(
      atlas,
      (i % columns) * width,
      Math.floor(i / columns) * height,
      width,
      height,
      0,
      0,
      width,
      height,
    );
    const pixels = context.getImageData(0, 0, width, height);
    const outline = trace(pixels.data);
    for (let p = 0; p < pixels.data.length; p += 4) {
      const [r, g, b] = ramp((pixels.data[p] / 255) ** 1.15 * 1.08);
      pixels.data[p] = r;
      pixels.data[p + 1] = g;
      pixels.data[p + 2] = b;
    }
    context.putImageData(pixels, 0, 0);
    return { image, outline };
  });
}

/** Matches a canvas to its box and clears it, ready to draw in CSS pixels. */
export function prepare(canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const wide = canvas.clientWidth;
  const high = canvas.clientHeight;
  if (
    canvas.width !== Math.round(wide * ratio) ||
    canvas.height !== Math.round(high * ratio)
  ) {
    canvas.width = Math.round(wide * ratio);
    canvas.height = Math.round(high * ratio);
  }
  const context = canvas.getContext("2d")!;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, wide, high);
  context.lineJoin = "round";
  return { context, wide, high };
}

export type Stack = {
  /** Centre of the lowest slice, in CSS pixels. */
  left: number;
  base: number;
  scale: number;
  yaw: number;
  /** Newest slice that has arrived, or -1 for none. */
  current: number;
};

function drawStack(
  context: CanvasRenderingContext2D,
  volume: Volume,
  stack: Stack,
) {
  const { left, base, scale, yaw, current } = stack;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const place = ([x, y]: [number, number], layer: number): [number, number] => [
    left + (x * cos - y * sin) * scale,
    base + (x * sin + y * cos) * tilt * scale - layer * spacing * rise * scale,
  ];
  const ring = (layer: number) => {
    context.beginPath();
    for (const point of volume[layer].outline)
      context.lineTo(...place(point, layer));
    context.closePath();
  };

  for (let i = 0; i <= current; i++) {
    ring(i);
    const depth = i / sliceCount;
    context.fillStyle = `rgb(${ramp(0.1 + depth * 0.24).join(" ")})`;
    context.fill();
    context.strokeStyle = `rgb(217 143 165 / ${0.22 + depth * 0.45})`;
    context.lineWidth = 0.8;
    context.stroke();
  }

  // Lines of longitude on the side facing the viewer.
  context.strokeStyle = "rgb(255 228 236 / 0.2)";
  for (let ray = 0; ray < rays; ray += 6) {
    if (Math.sin((ray / rays) * Math.PI * 2 + yaw) < 0.04) continue;
    context.beginPath();
    for (let i = 0; i <= current; i++)
      context.lineTo(...place(volume[i].outline[ray], i));
    context.stroke();
  }

  // The newest slice, lying on the stack.
  if (current >= 0) {
    context.save();
    ring(current);
    context.clip();
    const [x, y] = place([0, 0], current);
    context.transform(
      cos * scale,
      sin * tilt * scale,
      -sin * scale,
      cos * tilt * scale,
      x,
      y,
    );
    context.drawImage(volume[current].image, -width / 2, -height / 2);
    context.restore();
    ring(current);
    context.strokeStyle = "#fff";
    context.lineWidth = 1.3;
    context.stroke();
  }

  for (let i = current + 1; i < sliceCount; i++) {
    ring(i);
    context.lineWidth = 0.7;
    context.strokeStyle = "rgb(237 237 240 / 0.13)";
    context.stroke();
  }
}

/** One stack, filling the canvas. */
export function drawVolume(
  canvas: HTMLCanvasElement,
  volume: Volume,
  current: number,
  yaw: number,
) {
  const { context, wide, high } = prepare(canvas);
  const scale = Math.min(wide / 236, high / 232);
  drawStack(context, volume, {
    left: wide / 2,
    base: high - 72 * scale,
    scale,
    yaw,
    current,
  });
}

/** Height of a slice above the lowest one, in units of `scale`. */
export const lift = (layer: number) => layer * spacing * rise;
