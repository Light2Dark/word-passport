import * as cheerio from "cheerio";

export interface ParsedAccent {
  readonly accent: string;
  readonly ipa: string;
  readonly respelling?: string;
  readonly audioUrl?: string;
}

export interface ParsedPronunciation {
  /** Headword named in "How is the noun hamma pronounced?", when the factsheet has one. */
  readonly headingWord: string | null;
  readonly accents: readonly ParsedAccent[];
}

/**
 * Reads the factsheet pronunciation block of an OED entry page. The block only
 * describes the page's headword — subentries like "to cut someone's tail" live on
 * a parent page whose pronunciation belongs to that parent — so callers must
 * compare headingWord with their word before using the result.
 */
export function parseOedPronunciation(html: string): ParsedPronunciation {
  const $ = cheerio.load(html);
  const section = $("#factsheet-pronunciation");
  if (section.length === 0) {
    return { headingWord: null, accents: [] };
  }

  const headingWord = normalize(section.find("h3 i").first().text()) || null;
  const accents: ParsedAccent[] = [];

  for (const element of section.find(".regional-pronunciation").toArray()) {
    const block = $(element);
    const accent = normalize(block.find("h4").first().text());
    const ipa = normalize(block.find(".pronunciation-ipa").first().text());
    if (!accent || !ipa) {
      continue;
    }
    const respelling = normalize(block.find(".pronunciation-respelling").first().text());
    const audioUrl = block.find("[data-src-mp3]").first().attr("data-src-mp3")?.trim() ?? "";
    accents.push({
      accent,
      ipa,
      ...(respelling ? { respelling } : {}),
      ...(audioUrl ? { audioUrl } : {}),
    });
  }

  return { headingWord, accents };
}

function normalize(text: string): string {
  return text.replaceAll("\u00a0", " ").replace(/\s+/g, " ").trim();
}
