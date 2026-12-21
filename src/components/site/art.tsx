// Original illustrations. None of them is a photo or a likeness of a real person.

/** The Two Doors mark, large, for empty states. `ajar` swings the apricot door open a little. */
export function DoorsMark({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <svg viewBox="52 32 152 184" className={className} aria-hidden="true">
      <path d="M52 216V80a48 48 0 0 1 96 0v136z" fill={tone === "dark" ? "#333e26" : "#f7f5ec"} />
      <path d="M124 216V140a40 40 0 0 1 80 0v76z" fill="#e9a15a" />
    </svg>
  );
}

/** A simple drawing of the street, not a real map. */
export function LocationSketch() {
  return (
    <figure>
      <svg viewBox="0 0 480 360" role="img" aria-label="Drawing of the clinic on a sample street, between a main road and the sea" className="w-full rounded-[1.75rem]">
        <rect width="480" height="360" fill="#e9eadb" />
        <path d="M352 0c-20 70 30 130 4 200s10 120 4 160h120V0z" fill="#d0d3b4" />
        <path d="M0 96l370-20M0 262l350 8M92 0l18 360M250 0l-8 360" stroke="#f7f8f2" strokeWidth="20" fill="none" />
        <path d="M0 176l362-12" stroke="#f7f8f2" strokeWidth="32" fill="none" />
        <g fill="#d0d3b4">
          <path d="M16 18h56v54H18zM128 22h96v46h-96zM22 124h64v30H23zM130 204h88v34h-88zM270 290h58v40h-58zM24 290h60v38H26z" />
        </g>
        {/* the clinic: the Two Doors mark on a forest pin */}
        <circle cx="200" cy="120" r="34" fill="#2d261b" />
        <svg x="184" y="100" width="32" height="40" viewBox="52 32 152 184">
          <path d="M52 216V80a48 48 0 0 1 96 0v136z" fill="#f7f8f2" />
          <path d="M124 216V140a40 40 0 0 1 80 0v76z" fill="#e9a15a" />
        </svg>
        <g fill="#2d261b" fontSize="15" fontWeight="700" fontFamily="var(--font-inter)">
          <text x="244" y="124">Clinic</text>
          <text x="226" y="212">Sample Street</text>
          <text x="404" y="190">Sea</text>
        </g>
      </svg>
      <figcaption className="mt-3 text-sm text-[var(--s-muted)]">Illustration only. This is not a real map or location.</figcaption>
    </figure>
  );
}

// One lane of arched doors, built from the Two Doors shape. Decorative: a feeling of a neighbourhood, not a real street.
const LANE: readonly (readonly [x: number, w: number, h: number, fill: string, window: boolean])[] = [
  [18, 74, 118, "#d0d3b4", true],
  [104, 86, 128, "#2d261b", false],
  [202, 70, 104, "#eb6424", true],
  [288, 96, 140, "#2d261b", false],
  [396, 70, 124, "#babd8d", true],
  [480, 80, 96, "#d0d3b4", false],
  [572, 74, 120, "#eb6424", true],
  [658, 70, 108, "#2d261b", false],
];

/** A row of neighbouring doors under a string of small flags. Purely decorative. */
export function Neighbourhood({ className = "" }: { className?: string }) {
  const base = 210;
  return (
    <svg viewBox="0 0 750 230" className={className} aria-hidden="true" focusable="false">
      <path d="M0 40H750" stroke="#2d261b" strokeWidth="2" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = 10 + i * 50;
        return <path key={i} d={`M${x} 41h30l-15 26z`} fill={i % 3 === 0 ? "#eb6424" : i % 3 === 1 ? "#d0d3b4" : "#2d261b"} />;
      })}
      {LANE.map(([x, w, h, fill, win], i) => {
        const r = w / 2;
        const dark = fill === "#2d261b";
        return (
          <g key={i}>
            <path d={`M${x} ${base}V${base - h + r}a${r} ${r} 0 0 1 ${w} 0V${base}z`} fill={fill} />
            {win && <path d={`M${x + w * 0.3} ${base - h * 0.45}v-${h * 0.18}a${w * 0.2} ${w * 0.2} 0 0 1 ${w * 0.4} 0v${h * 0.18}z`} fill="#f7f8f2" opacity="0.9" />}
            <circle cx={x + w * 0.78} cy={base - 22} r="3.5" fill={dark ? "#f7f8f2" : "#2d261b"} />
          </g>
        );
      })}
      <path d="M0 210h750" stroke="#2d261b" strokeWidth="3" />
    </svg>
  );
}
