import type { TrendSeries } from "@/content/schema";

import { MonthRow, Sparkline } from "./Sparkline";

const monthLabel = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const countLabel = new Intl.NumberFormat("en");

interface TrendChartProps {
  readonly series: TrendSeries;
  readonly color: string;
  readonly variant?: "card" | "spotlight";
}

export function TrendChart({ series, color, variant = "card" }: TrendChartProps) {
  const { points, source, title, year } = series;
  const isWiktionary = source === "wiktionary-pageviews";
  const heading = isWiktionary ? "Wiktionary pageviews" : `Wikipedia pageviews · ${year}`;
  const project = isWiktionary ? "Wiktionary" : "Wikipedia";
  return (
    <div>
      <p className="mb-0.5 font-mono text-[10px] leading-tight font-bold tracking-[0.05em] text-ink/60 uppercase">
        {heading}
      </p>
      {isWiktionary ? null : <p className="mb-1 text-xs text-ink-soft">{title}</p>}
      <Sparkline
        values={points.map((point) => point.views)}
        color={color}
        label={`${project} pageviews for ${title} by month, ${year}`}
        tooltipDetail="Worldwide · whole page"
        describePoint={(index) => {
          const point = points[index];
          if (!point) return "";
          const month = monthLabel.format(Date.UTC(year, point.month - 1));
          return `${month} · ${countLabel.format(point.views)} ${point.views === 1 ? "view" : "views"}`;
        }}
        variant={variant}
      />
      <MonthRow months={points.map((point) => point.month)} />
    </div>
  );
}
