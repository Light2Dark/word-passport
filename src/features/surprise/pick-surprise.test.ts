import { describe, expect, it } from "vitest";

import { pickSurpriseWord } from "./pick-surprise";

describe("pickSurpriseWord", () => {
  it("returns the first word when the random value is zero", () => {
    expect(pickSurpriseWord({}, () => 0)?.id).toBe("crate-day");
  });

  it("skips the current place so the surprise comes from somewhere new", () => {
    const word = pickSurpriseWord({ excludeCountryId: "nz" }, () => 0);
    expect(word).toBeDefined();
    expect(word?.countryId).not.toBe("nz");
  });

  it("clamps a random value close to one instead of overflowing", () => {
    expect(pickSurpriseWord({}, () => 0.999999)?.countryId).toBe("us");
  });
});
