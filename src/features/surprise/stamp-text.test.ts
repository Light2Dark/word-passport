import { describe, expect, it } from "vitest";

import { layoutStampText } from "./stamp-text";

describe("layoutStampText", () => {
  it("keeps a short single word on one line at the max size", () => {
    const layout = layoutStampText("hamma");
    expect(layout.lines).toEqual(["hamma"]);
    expect(layout.fontSize).toBe(38);
  });

  it("splits two words to grow the type", () => {
    const layout = layoutStampText("Crate Day");
    expect(layout.lines).toEqual(["Crate", "Day"]);
    expect(layout.fontSize).toBe(38);
  });

  it("uses three lines for a long phrase so the type stays legible", () => {
    const layout = layoutStampText("people mountain people sea");
    expect(layout.lines).toHaveLength(3);
    expect(layout.fontSize).toBeGreaterThan(18);
    for (const line of layout.lines) {
      expect(line.length).toBeLessThanOrEqual(12);
    }
  });

  it("shrinks a long single word to fit", () => {
    const layout = layoutStampText("looksmaxxing");
    expect(layout.lines).toEqual(["looksmaxxing"]);
    expect(layout.fontSize).toBeLessThan(20);
    expect(layout.fontSize).toBeGreaterThan(14);
  });

  it("handles empty text safely", () => {
    const layout = layoutStampText("  ");
    expect(layout.lines).toEqual([""]);
  });
});
