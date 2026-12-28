import { describe, expect, it } from "vitest";

import type { EntryPronunciation } from "@/content";

import { isLocalAccent, primaryPronunciation } from "./pronunciation";

const hammaPronunciation: EntryPronunciation = {
  headword: "hamma",
  accents: [
    {
      accent: "British English",
      ipa: "/ˈhamə/",
      respelling: "HAM-uh",
      audioUrl: "https://example.com/hamma-gb.mp3",
    },
    { accent: "U.S. English", ipa: "/ˈhæmə/", respelling: "HAM-uh" },
    { accent: "Bermudian English", ipa: "/ˈhæmə/" },
  ],
};

describe("primaryPronunciation", () => {
  it("prefers the local variety's accent when OED lists one", () => {
    const result = primaryPronunciation(hammaPronunciation, "bermudian");
    expect(result?.accent.accent).toBe("Bermudian English");
    expect(result?.isLocal).toBe(true);
  });

  it("uses U.S. English for the US variety", () => {
    const result = primaryPronunciation(hammaPronunciation, "us-english");
    expect(result?.accent.accent).toBe("U.S. English");
    expect(result?.isLocal).toBe(true);
  });

  it("falls back to British English when the variety has no listing", () => {
    const result = primaryPronunciation(hammaPronunciation, "welsh");
    expect(result?.accent.accent).toBe("British English");
    expect(result?.isLocal).toBe(false);
  });

  it("returns null when there is no pronunciation data", () => {
    expect(primaryPronunciation(null, "nz")).toBeNull();
  });

  it("knows which accents belong to a variety", () => {
    expect(isLocalAccent("Bermudian English", "bermudian")).toBe(true);
    expect(isLocalAccent("British English", "bermudian")).toBe(false);
    expect(isLocalAccent("Malaysian English", "malaysian-singapore")).toBe(true);
  });
});
