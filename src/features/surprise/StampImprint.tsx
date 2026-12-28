import { useId } from "react";

import type { CSSVars } from "@/lib/css";

import { layoutStampText } from "./stamp-text";

interface StampImprintProps {
  readonly word: string;
  readonly country: string;
  /** Ink colour — normally the destination variety's accent. */
  readonly color: string;
  readonly className?: string;
}

interface Fleck {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly fx: string;
  readonly fy: string;
}

const FLECKS: readonly Fleck[] = [
  { cx: 173, cy: 26, r: 3.2, fx: "9px", fy: "-9px" },
  { cx: 189, cy: 86, r: 2.2, fx: "10px", fy: "2px" },
  { cx: 163, cy: 178, r: 2.8, fx: "7px", fy: "9px" },
  { cx: 38, cy: 182, r: 2.4, fx: "-7px", fy: "8px" },
  { cx: 12, cy: 128, r: 1.9, fx: "-9px", fy: "3px" },
  { cx: 24, cy: 36, r: 2.6, fx: "-8px", fy: "-8px" },
  { cx: 104, cy: 3, r: 1.8, fx: "2px", fy: "-9px" },
];

/** The round ink mark left on the page: word in the middle, country around the bottom. */
export function StampImprint({ word, country, color, className }: StampImprintProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const topArc = `imprint-top-${id}`;
  const bottomArc = `imprint-bottom-${id}`;
  const layout = layoutStampText(word);
  const firstBaseline =
    100 - ((layout.lines.length - 1) * layout.lineHeight) / 2 + layout.fontSize * 0.34;

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      style={{ color }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path id={topArc} d="M 100,100 m -78,0 a 78,78 0 1,1 156,0" fill="none" />
        <path id={bottomArc} d="M 100,100 m -80,0 a 80,80 0 0,0 160,0" fill="none" />
      </defs>

      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="5.5" />
      <circle
        cx="100"
        cy="100"
        r="88"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        opacity="0.8"
      />
      <circle
        cx="100"
        cy="100"
        r="63"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeDasharray="4.5 5"
      />

      <text className="fill-current font-mono text-[11px] font-bold tracking-[1.3px]">
        <textPath href={`#${topArc}`} startOffset="50%" textAnchor="middle">
          WORD PASSPORT · 2026
        </textPath>
      </text>
      <text className="fill-current font-mono text-[11.5px] font-bold tracking-[1.5px]">
        <textPath href={`#${bottomArc}`} startOffset="50%" textAnchor="middle">
          {`· ${country.toUpperCase()} ·`}
        </textPath>
      </text>

      <text
        textAnchor="middle"
        className="fill-current font-display font-bold italic"
        fontSize={layout.fontSize}
      >
        {layout.lines.map((line, index) => (
          <tspan
            key={`${String(index)}-${line}`}
            x="100"
            y={firstBaseline + index * layout.lineHeight}
          >
            {line}
          </tspan>
        ))}
      </text>

      <g className="stamp-flecks">
        {FLECKS.map((fleck) => {
          const style: CSSVars = { "--fx": fleck.fx, "--fy": fleck.fy };
          return (
            <circle
              key={`${String(fleck.cx)}-${String(fleck.cy)}`}
              cx={fleck.cx}
              cy={fleck.cy}
              r={fleck.r}
              fill="currentColor"
              style={style}
            />
          );
        })}
      </g>
    </svg>
  );
}
