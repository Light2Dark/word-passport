import { describe, expect, it } from "vitest";

import { catalog } from "@/content";

import { detectCountry } from "./detect-country";

describe("detectCountry", () => {
  it("prefers the locale region over the time zone", () => {
    expect(detectCountry(catalog, { languages: ["en-NZ"], timeZone: "Europe/London" })?.id).toBe(
      "nz",
    );
  });

  it("falls back to the time zone when the locale has no region", () => {
    expect(detectCountry(catalog, { languages: ["en"], timeZone: "Asia/Kolkata" })?.id).toBe(
      "south-asia",
    );
  });

  it("maps multi-country varieties to a single place", () => {
    expect(detectCountry(catalog, { languages: ["sw-KE"], timeZone: "Africa/Nairobi" })?.id).toBe(
      "east-africa",
    );
    expect(detectCountry(catalog, { languages: ["en-SG"] })?.id).toBe("malaysia-singapore");
  });

  it("returns undefined when nothing matches", () => {
    expect(
      detectCountry(catalog, { languages: ["tr-TR"], timeZone: "Europe/Istanbul" }),
    ).toBeUndefined();
    expect(
      detectCountry(catalog, { languages: ["en-GB"], timeZone: "Europe/London" }),
    ).toBeUndefined();
  });
});
