export function Arrow({
  angle = 0,
  size = 18,
}: {
  angle?: number;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path
        d="M3 12h17m-7.5-7.5L20 12l-7.5 7.5"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const symbols = {
  grid: <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z" />,
  single: <rect x="3" y="3" width="18" height="18" />,
  menu: <path d="M2 8h20M2 16h20" />,
  close: <path d="m5 5 14 14M5 19 19 5" />,
  plus: <path d="M4 12h16M12 4v16" />,
  check: <path d="m4 12 5 5L20 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  copy: (
    <>
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1" />
    </>
  ),
  download: (
    <path d="M12 2v13m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" />
  ),
  pause: <path strokeWidth="3.5" d="M8 5v14M16 5v14" />,
  play: <path fill="currentColor" d="M7 4v16l12-8Z" />,
};

export type IconName = keyof typeof symbols;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {symbols[name]}
    </svg>
  );
}
