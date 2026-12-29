import { mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { load } from "cheerio";

import { fetchCachedText } from "./lib/fetch-cache";
import { OED_RELEASES, OED_VARIETY_LABELS } from "./lib/oed-releases";
import { parseOedReleasePage } from "./lib/parse-oed-release";
import { PATHS } from "./lib/paths";
import { writeAtomically } from "./lib/write-atomically";

const { values } = parseArgs({ options: { refresh: { type: "boolean", default: false } } });
const candidates = [];

for (const release of OED_RELEASES) {
  const [world, newEntries] = await Promise.all([
    fetchCachedText(
      release.worldUrl,
      path.join(PATHS.rawCache, `oed-${release.id}-world.html`),
      values.refresh,
    ),
    fetchCachedText(
      release.newEntriesUrl,
      path.join(PATHS.rawCache, `oed-${release.id}-new.html`),
      values.refresh,
    ),
  ]);

  const $ = load(newEntries);
  const officialLinks = $(".page-content li a[href*='/dictionary/']").toArray();
  const officialPaths = new Set(
    officialLinks.map(
      (element) => new URL($(element).attr("href") ?? "", release.newEntriesUrl).pathname,
    ),
  );
  if (officialPaths.size === 0) {
    throw new Error(`No new-entry links found at ${release.newEntriesUrl}`);
  }

  const groups = parseOedReleasePage(world);
  if (groups.length === 0) {
    throw new Error(`No regional entries found at ${release.worldUrl}`);
  }
  for (const group of groups) {
    const varietyId = OED_VARIETY_LABELS[group.varietyLabel];
    if (!varietyId) {
      throw new Error(`Unmapped OED variety: ${group.varietyLabel}`);
    }
    for (const entry of group.entries) {
      const url = new URL(
        // The June roundup links these entries to the wrong OED entries.
        release.id === "2026-06" && entry.headword === "snot block"
          ? "https://www.oed.com/dictionary/snot-block_n"
          : entry.url,
      );
      let officialPath = url.pathname;
      if (release.id === "2026-06" && entry.headword === "doover") {
        url.pathname = "/dictionary/doover_n2";
        officialPath = "/dictionary/doover_n";
      }
      if (officialPaths.has(officialPath)) {
        url.searchParams.set("tl", "true");
        candidates.push({
          varietyId,
          addedIn: release.id,
          // The roundup capitalizes this headword; OED lists it in lowercase.
          word: entry.headword === "Azmari" ? "azmari" : entry.headword,
          label: entry.label,
          url: url.href,
        });
      }
    }
  }

  // The regional roundup omits the U.S. Use explicit usage labels in the main release list.
  for (const element of officialLinks) {
    const link = $(element);
    const label = link.text().trim();
    const usage = link.parent().text().trim().slice(label.length).trim();
    if (
      !/^:\s*“(?:(?:(?:Now|Originally(?: and)?) )?(?:chiefly )?U\.S\.|Now chiefly North American\.)/i.test(
        usage,
      )
    ) {
      continue;
    }
    const url = new URL(link.attr("href") ?? "", release.newEntriesUrl);
    url.searchParams.set("tl", "true");
    candidates.push({
      varietyId: "us-english",
      addedIn: release.id,
      word: label.slice(0, label.lastIndexOf(",")),
      label,
      url: url.href,
    });
  }
}

const target = path.join(PATHS.candidates, "oed-2026.json");
await mkdir(PATHS.candidates, { recursive: true });
await writeAtomically(target, `${JSON.stringify(candidates, null, 2)}\n`);
console.log(
  `Wrote ${String(candidates.length)} OED new-entry records to ${path.relative(PATHS.root, target)}`,
);
