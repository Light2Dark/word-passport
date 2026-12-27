import { type ReactNode, useId } from "react";

import { cn } from "@/lib/cn";

import { buildSparklineGeometry, MONTH_INITIALS } from "./sparkline";

type SparklineVariant = "card" | "spotlight";

interface SparklineProps {
  readonly values: readonly number[];
  readonly color: string;
  /** Accessible description, e.g. "Wikipedia pageviews by month, 2026". */
  readonly label: string;
  readonly variant?: SparklineVariant;
  readonly className?: string;
}

const SIZES: Record<
  SparklineVariant,
  { readonly width: number; readonly height: number; readonly stroke: number; readonly dot: number }
> = {
  card: { width: 260, height: 58, stroke: 2.4, dot: 3.6 },
  spotlight: { width: 560, height: 150, stroke: 3, dot: 5 },
};

export function Sparkline({ values, color, label, variant = "card", className }: SparklineProps) {
  const gradientId = useId();
  const size = SIZES[variant];
  const { width, height, baselineY, last, linePath, areaPath } = buildSparklineGeometry(values, {
    width: size.width,
    height: size.height,
  });

  const gridLines: ReactNode[] = [];
  if (variant === "spotlight") {
    [0.25, 0.5, 0.75].forEach((fraction) => {
      const y = 9 + (height - 9 - 8) * fraction;
      gridLines.push(
        <line
          key={fraction}
          x1={6}
          x2={width - 6}
          y1={y}
          y2={y}
          stroke="rgba(28,26,23,.11)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />,
      );
    });
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className={cn("block h-auto w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.3" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridLines}
      <line
        x1={6}
        x2={width - 6}
        y1={baselineY}
        y2={baselineY}
        stroke="rgba(28,26,23,.24)"
        strokeWidth="1.2"
        strokeDasharray="2 4"
      />
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={size.stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={last.x}
        cy={last.y}
        r={size.dot}
        fill={color}
        stroke="#FFFCF5"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function MonthRow() {
  return (
    <div
      aria-hidden="true"
      className="flex justify-between px-[5px] pt-0.5 font-mono text-[8.5px] leading-none font-bold text-ink/40"
    >
      {MONTH_INITIALS.map((initial, index) => (
        <span key={index}>{initial}</span>
      ))}
    </div>
  );
}
