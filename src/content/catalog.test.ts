import { describe, expect, it } from "vitest";

import { createCatalog } from "@/content/catalog";
import { COUNTRIES } from "@/content/countries";
import { loadWordFiles } from "@/content/load-words";
import rawPronunciations from "@/content/pronunciations.json";
import { wordsFileSchema } from "@/content/schema";
import rawTrends from "@/content/trends.json";
import { VARIETIES } from "@/content/varieties";

import oedCandidates from "../../data/candidates/oed-2026.json";
import { validateGoogleTrendsReview } from "../../scripts/lib/google-trends-review";
import { catalog } from "./index";

describe("shipped catalog", () => {
  it("validates the recorded Google Trends spot checks against catalog headwords", () => {
    const words = catalog.countries.flatMap(({ id }) => catalog.listWords(id));
    const review = validateGoogleTrendsReview(words);

    expect(Object.keys(review.words)).toContain("tanzanian-english");
  });

  it("has editorial copy for every verified regional OED entry", () => {
    const entries = catalog.countries.flatMap(({ id, varietyId }) =>
      catalog.listWords(id).flatMap((word) =>
        [word.source, ...(word.additionalSources ?? [])]
          .filter((source) => source.dictionary === "oed")
          .map((source) => ({
            varietyId,
            addedIn: word.addedIn,
            word: word.word,
            url: source.url,
          })),
      ),
    );
    expect(entries).toHaveLength(oedCandidates.length);
    expect(entries).toEqual(
      expect.arrayContaining(
        oedCandidates.map(({ varietyId, addedIn, word, url }) => ({
          varietyId,
          addedIn,
          word,
          url,
        })),
      ),
    );
  });

  it("attaches official OED pronunciations to most words", () => {
    const words = catalog.countries.flatMap(({ id }) => catalog.listWords(id));
    expect(words.filter((word) => word.pronunciation !== null).length).toBeGreaterThanOrEqual(100);
    const hamma = catalog.getWord("hamma");
    expect(hamma?.pronunciation?.accents.map((accent) => accent.accent)).toEqual([
      "British English",
      "U.S. English",
      "Bermudian English",
    ]);
    expect(hamma?.pronunciation?.accents[0]?.audioUrl).toMatch(/^https:\/\//);
  });

  it("lists each spelling at most once per place by folding parts of speech together", () => {
    for (const country of catalog.countries) {
      const spellings = catalog.listWords(country.id).map((word) => word.word.toLowerCase());
      expect(new Set(spellings).size).toBe(spellings.length);
    }
    const agak = catalog.listWords("malaysia-singapore").find((word) => word.word === "agak-agak");
    expect(agak?.partOfSpeech).toBe("noun & verb");
    expect(agak?.additionalSources).toHaveLength(1);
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
    pronunciations: rawPronunciations,
  };

  it("rejects pronunciation data for an unknown OED entry", () => {
    expect(() =>
      createCatalog({
        ...baseInput,
        pronunciations: {
          "not-an-entry_n": {
            headword: "ghost",
            accents: [{ accent: "British English", ipa: "/ɡəʊst/" }],
          },
        },
      }),
    ).toThrow(/unknown OED entry/);
  });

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
            source: "wiktionary-pageviews",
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
