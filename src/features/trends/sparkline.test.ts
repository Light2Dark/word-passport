import { describe, expect, it } from "vitest";

import { buildSparklineGeometry, trendValues } from "./sparkline";

describe("buildSparklineGeometry", () => {
  const values = [0, 50, 100];

  it("spans the requested viewBox and puts the peak at the top", () => {
    const geometry = buildSparklineGeometry(values, { width: 120, height: 50 });
    expect(geometry.points).toHaveLength(3);
    const [first, middle, last] = geometry.points;
    expect(first?.x).toBe(6);
    expect(middle?.x).toBeCloseTo(60);
    expect(last?.x).toBe(114);
    expect(first?.y).toBe(42);
    expect(last?.y).toBe(8);
  });

  it("builds closed area and open line paths", () => {
    const { linePath, areaPath, baselineY } = buildSparklineGeometry(values, {
      width: 120,
      height: 50,
    });
    expect(linePath.startsWith("M")).toBe(true);
    expect(areaPath.startsWith(linePath)).toBe(true);
    expect(areaPath.endsWith(`L 6 ${String(baselineY)} Z`)).toBe(true);
  });

  it("does not divide by zero for flat series", () => {
    const geometry = buildSparklineGeometry([7, 7, 7], { width: 100, height: 40 });
    expect(new Set(geometry.points.map((point) => point.y)).size).toBe(1);
  });

  it("requires at least two values", () => {
    expect(() => buildSparklineGeometry([1], { width: 100, height: 40 })).toThrow(/two values/);
  });
});

describe("trendValues", () => {
  it("sorts points by month", () => {
    expect(
      trendValues([
        { month: 3, views: 30 },
        { month: 1, views: 10 },
        { month: 2, views: 20 },
      ]),
    ).toEqual([10, 20, 30]);
  });
});
