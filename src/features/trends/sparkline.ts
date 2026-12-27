export interface SparklinePoint {
  readonly x: number;
  readonly y: number;
}

export interface SparklineGeometry {
  readonly width: number;
  readonly height: number;
  readonly points: readonly SparklinePoint[];
  readonly linePath: string;
  readonly areaPath: string;
  readonly baselineY: number;
  readonly last: SparklinePoint;
}

export interface SparklineOptions {
  readonly width: number;
  readonly height: number;
  readonly padX?: number;
  readonly padTop?: number;
  readonly padBottom?: number;
}

/** Maps raw values to SVG coordinates in a `width` x `height` viewBox. */
export function buildSparklineGeometry(
  values: readonly number[],
  options: SparklineOptions,
): SparklineGeometry {
  if (values.length < 2) {
    throw new Error("A sparkline needs at least two values");
  }

  const { width, height, padX = 6, padTop = 8, padBottom = 8 } = options;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const stepX = (width - padX * 2) / (values.length - 1);
  const baselineY = height - padBottom;

  const points: SparklinePoint[] = values.map((value, index) => ({
    x: padX + index * stepX,
    y: baselineY - ((value - min) / range) * (height - padTop - padBottom),
  }));

  const last = points[points.length - 1];
  if (!last) {
    throw new Error("A sparkline needs at least two values");
  }

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${baselineY} L ${padX} ${baselineY} Z`;

  return { width, height, points, linePath, areaPath, baselineY, last };
}

export const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] as const;

/** Orders trend points by month; the pageview API only needs month + views. */
export function trendValues(
  points: readonly { readonly month: number; readonly views: number }[],
): number[] {
  return [...points].sort((a, b) => a.month - b.month).map((point) => point.views);
}
