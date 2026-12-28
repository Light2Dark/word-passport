import type { UpdateId } from "../../src/content/schema";

interface OedRelease {
  readonly id: UpdateId;
  readonly worldUrl: string;
  readonly newEntriesUrl: string;
}

const RELEASE_MONTHS = [
  ["2026-03", "march"],
  ["2026-06", "june"],
  ["2026-09", "september"],
] as const satisfies readonly (readonly [UpdateId, string])[];

export const OED_RELEASES: readonly OedRelease[] = RELEASE_MONTHS.map(([id, month]) => ({
  id,
  worldUrl: `https://www.oed.com/discover/new-words-from-around-the-world-in-the-oed-${month}-2026-update?tl=true`,
  newEntriesUrl: `https://www.oed.com/information/updates/${month}-2026/new-word-entries?tl=true`,
}));

export const OED_VARIETY_LABELS: Readonly<Record<string, string>> = {
  "Australian English": "australian",
  "Bermudian English": "bermudian",
  "Canadian English": "canadian",
  "Caribbean English": "caribbean",
  "East African English": "east-african",
  "Hong Kong English": "hong-kong",
  "Irish English": "irish",
  "Malaysian and Singapore English": "malaysian-singapore",
  "New Zealand English": "new-zealand",
  "Philippine English": "philippine",
  "Scottish English": "scottish",
  "South African English": "south-african",
  "South Asian English": "south-asian",
  "Welsh English": "welsh",
};
