import * as cheerio from "cheerio";

export interface OedCandidateEntry {
  /** Headword without part-of-speech markers, e.g. "to cut someone’s tail (also arse, backside, behind)". */
  readonly headword: string;
  /** Label exactly as printed in the list, e.g. "bimpert, n." */
  readonly label: string;
  readonly url: string;
}

export interface OedCandidateGroup {
  readonly varietyLabel: string;
  readonly entries: readonly OedCandidateEntry[];
}

const LIST_TITLE = "Full list of World English additions";
const SECTION_MARKERS = new Set([
  "new words",
  "new entries",
  "new senses",
  "revised entries",
  "revised words",
  "revisions",
]);
const PART_OF_SPEECH = /,\s*(?:n|adj|adv|v|int|prep|conj|pron)\.\d*|,\s*(?:phrase|phrasal verb)\b/i;

interface MutableGroup {
  varietyLabel: string;
  entries: OedCandidateEntry[];
}

/**
 * Extracts the "Full list of World English additions and revisions" block.
 *
 * The block is a run of <p> elements after its title. A paragraph either names a variety,
 * switches between "New words" and "Revised entries", or holds entries separated by <br>.
 * Entry links carry the headword plus, in most releases, the part of speech.
 */
export function parseOedReleasePage(html: string): readonly OedCandidateGroup[] {
  const $ = cheerio.load(html);
  const start = findListStart($);
  if (start.length === 0) {
    throw new Error(`Could not find "${LIST_TITLE}" in the release page`);
  }

  const groups: MutableGroup[] = [];
  let varietyLabel: string | null = null;

  for (const element of start.nextAll().toArray()) {
    const tag = element.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag) || tag === "hr") {
      break;
    }
    const $element = $(element);
    if (/executive editor|^author\b/i.test(normalize($element.text()))) {
      break;
    }
    if (tag !== "p") {
      continue;
    }

    for (const segment of ($element.html() ?? "").split(/<br\s*\/?>/i)) {
      const $segment = cheerio.load(segment, {}, false).root();
      const text = normalize($segment.text());
      const link = $segment.find("a").first();

      if (link.length === 0) {
        if (text && !SECTION_MARKERS.has(text.toLowerCase())) {
          varietyLabel = text;
        }
        continue;
      }

      if (!varietyLabel) {
        throw new Error(`Entry "${text}" appears before any variety label`);
      }
      const href = link.attr("href");
      if (!href) {
        continue;
      }
      let group = groups.at(-1);
      if (group?.varietyLabel !== varietyLabel) {
        group = { varietyLabel, entries: [] };
        groups.push(group);
      }
      group.entries.push(parseEntry(text, href));
    }
  }

  return groups;
}

function findListStart($: cheerio.CheerioAPI) {
  return $("h1, h2, h3, h4, h5, h6, p")
    .filter((_, element) => normalize($(element).text()).startsWith(LIST_TITLE))
    .first();
}

function parseEntry(label: string, href: string): OedCandidateEntry {
  const marker = PART_OF_SPEECH.exec(label);
  const headword = marker ? label.slice(0, marker.index) : label;
  return {
    headword: normalize(headword).replace(/,$/, ""),
    label,
    url: new URL(href, "https://www.oed.com").href,
  };
}

function normalize(text: string): string {
  return text.replaceAll("\u00a0", " ").replace(/\s+/g, " ").trim();
}
