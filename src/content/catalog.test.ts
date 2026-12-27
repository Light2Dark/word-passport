import { describe, expect, it } from "vitest";

import { createCatalog } from "@/content/catalog";
import { COUNTRIES } from "@/content/countries";
import { loadWordFiles } from "@/content/load-words";
import { wordsFileSchema } from "@/content/schema";
import rawTrends from "@/content/trends.json";
import { VARIETIES } from "@/content/varieties";

import { catalog } from "./index";

describe("shipped catalog", () => {
  it("loads the 2026 editorial sample", () => {
    expect(catalog.countries).toHaveLength(15);
    expect(catalog.varieties).toHaveLength(15);
    const words = catalog.countries.flatMap((country) => catalog.listWords(country.id));
    expect(words.length).toBeGreaterThanOrEqual(70);
  });

  it("maps places to a variety and every variety back to at least one place", () => {
    for (const country of catalog.countries) {
      expect(catalog.getVariety(country.varietyId)).toBeDefined();
      expect(catalog.getVarietyForCountry(country.id)?.label.length).toBeGreaterThan(0);
    }
  });

  it("gives every word a reachable place, unique id and http source", () => {
    const seen = new Set<string>();
    for (const country of catalog.countries) {
      for (const word of catalog.listWords(country.id)) {
        expect(seen.has(word.id)).toBe(false);
        seen.add(word.id);
        expect(catalog.getCountry(word.countryId)?.id).toBe(country.id);
        expect(word.source.url).toMatch(/^https:\/\//);
        expect(word.gloss.length).toBeGreaterThan(0);
        expect(word.backstory.length).toBeGreaterThan(0);
      }
    }
  });

  it("resolves countries by ISO code regardless of case", () => {
    expect(catalog.findCountryByIso("NZ")?.id).toBe("nz");
    expect(catalog.findCountryByIso("ke")?.id).toBe("east-africa");
    expect(catalog.findCountryByIso("sg")?.id).toBe("malaysia-singapore");
    expect(catalog.findCountryByIso("gb")).toBeUndefined();
  });
});

describe("createCatalog validation", () => {
  const baseInput = {
    countries: COUNTRIES,
    varieties: VARIETIES,
    wordFiles: loadWordFiles(),
    trends: rawTrends,
  };

  it("rejects a country that references an unknown variety", () => {
    const countries = [
      ...COUNTRIES,
      {
        id: "atlantis",
        name: "Atlantis",
        varietyId: "missing",
        isoCodes: [],
        flagCodes: ["zz"],
        flagEmoji: "🏳️",
      },
    ];
    expect(() => createCatalog({ ...baseInput, countries })).toThrow(/unknown variety/);
  });

  it("rejects the same ISO code mapped to two places", () => {
    const countries = [...COUNTRIES, { ...COUNTRIES[0], id: "nz-two" }];
    expect(() => createCatalog({ ...baseInput, countries })).toThrow(
      /mapped to more than one country/,
    );
  });

  it("rejects duplicate word ids within or across files", () => {
    const nzFile = loadWordFiles().find((file) => file.countryId === "nz");
    const entries = wordsFileSchema.parse(nzFile?.entries);
    const wordFiles = [
      ...loadWordFiles().filter((file) => file.countryId !== "nz"),
      {
        countryId: "nz",
        entries: [
          ...entries,
          {
            id: "crate-day",
            word: "Crate Day",
            partOfSpeech: "noun",
            addedIn: "2026-09",
            status: "new-entry",
            gloss: "Duplicate id.",
            backstory: "Duplicate id.",
            tags: ["test"],
            source: { dictionary: "oed", url: "https://www.oed.com/" },
          },
        ],
      },
    ];
    expect(() => createCatalog({ ...baseInput, wordFiles })).toThrow(/Duplicate word id/);
  });

  it("rejects trend data for an unknown word", () => {
    expect(() =>
      createCatalog({
        ...baseInput,
        trends: {
          "not-a-word": {
            source: "wikipedia-pageviews",
            title: "Nothing",
            year: 2026,
            points: [
              { month: 1, views: 1 },
              { month: 2, views: 2 },
            ],
            fetchedAt: "2026-12-27",
          },
        },
      }),
    ).toThrow(/unknown word/);
  });
});
