import { type ReactNode, useId, useState } from "react";

import { cn } from "@/lib/cn";

import { buildSparklineGeometry, MONTH_INITIALS } from "./sparkline";

type SparklineVariant = "card" | "spotlight";
const PLOT_PADDING_X = 6;

interface SparklineProps {
  readonly values: readonly number[];
  readonly color: string;
  /** Accessible description, e.g. "Wiktionary pageviews by month, 2026". */
  readonly label: string;
  readonly describePoint: (index: number) => string;
  readonly tooltipDetail: string;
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

export function Sparkline({
  values,
  color,
  label,
  describePoint,
  tooltipDetail,
  variant = "card",
  className,
}: SparklineProps) {
  const gradientId = useId();
  const tooltipId = useId();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const size = SIZES[variant];
  const { width, height, points, baselineY, linePath, areaPath } = buildSparklineGeometry(values, {
    width: size.width,
    height: size.height,
    padX: PLOT_PADDING_X,
  });
  const active = activeIndex === null ? undefined : points[activeIndex];
  const description = activeIndex === null ? "" : describePoint(activeIndex);

  function selectAt(clientX: number, target: HTMLButtonElement) {
    const bounds = target.getBoundingClientRect();
    if (bounds.width === 0) return;

    const x = ((clientX - bounds.left) / bounds.width) * width;
    const fraction = (x - PLOT_PADDING_X) / (width - 2 * PLOT_PADDING_X);
    const index = Math.round(fraction * (points.length - 1));
    setActiveIndex(Math.max(0, Math.min(points.length - 1, index)));
  }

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
    <div className={cn("relative z-10", className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        className="block h-auto w-full overflow-visible"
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
        {active ? (
          <>
            <line
              x1={active.x}
              x2={active.x}
              y1={8}
              y2={baselineY}
              stroke={color}
              strokeOpacity={0.45}
              strokeDasharray="3 3"
            />
            <circle cx={active.x} cy={active.y} r={size.dot} fill={color} stroke="#FFFCF5" />
          </>
        ) : null}
      </svg>
      <button
        type="button"
        className="absolute inset-0 w-full cursor-crosshair rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        aria-label="Inspect monthly pageviews with the arrow keys"
        aria-describedby={active ? tooltipId : undefined}
        onPointerMove={(event) => {
          selectAt(event.clientX, event.currentTarget);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActiveIndex(null);
        }}
        onClick={(event) => {
          if (event.detail === 0) setActiveIndex((index) => index ?? 0);
          else selectAt(event.clientX, event.currentTarget);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setActiveIndex((index) => index ?? 0);
        }}
        onBlur={() => {
          setActiveIndex(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setActiveIndex(null);
            return;
          }
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            const step = event.key === "ArrowLeft" ? -1 : 1;
            setActiveIndex((index) =>
              Math.max(0, Math.min(points.length - 1, (index ?? 0) + step)),
            );
          }
        }}
      />
      {active ? (
        <div
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute bottom-full z-10 mb-1 -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-cream shadow-md"
          style={{
            left: `clamp(min(82px, 50%), ${(active.x / width) * 100}%, max(50%, 100% - 82px))`,
          }}
        >
          {description}
          <span className="block text-[10px] font-normal text-cream/80">{tooltipDetail}</span>
        </div>
      ) : null}
      <span className="sr-only" role="status">
        {description}
      </span>
    </div>
  );
}

export function MonthRow({ months }: { readonly months: readonly number[] }) {
  return (
    <div
      aria-hidden="true"
      className="flex justify-between px-[5px] pt-0.5 font-mono text-[8.5px] leading-none font-bold text-ink/40"
    >
      {months.map((month) => (
        <span key={month}>{MONTH_INITIALS[month - 1]}</span>
      ))}
    </div>
  );
}
