import type { Variety } from "./schema";

const OED_SEP_2026 =
  "https://www.oed.com/discover/new-words-from-around-the-world-in-the-oed-september-2026-update";
const OED_JUN_2026 =
  "https://www.oed.com/discover/new-words-from-around-the-world-in-the-oed-june-2026-update";
const OED_MAR_2026 =
  "https://www.oed.com/discover/new-words-from-around-the-world-in-the-oed-march-2026-update/";
const MERRIAM_WEBSTER_NEW_WORDS =
  "https://www.merriam-webster.com/wordplay/new-words-in-the-dictionary";

/** Varieties of English as dictionaries tag them, with the palette used across the UI. */
export const VARIETIES: readonly Variety[] = [
  {
    id: "new-zealand",
    label: "New Zealand English",
    accent: "#1d7a5b",
    accentSoft: "#e2f1ea",
    release: { label: "OED World English update, Sep 2026", url: OED_SEP_2026 },
  },
  {
    id: "welsh",
    label: "Welsh English",
    accent: "#c8102e",
    accentSoft: "#fbe3e6",
    release: { label: "OED World English update, Sep 2026", url: OED_SEP_2026 },
  },
  {
    id: "bermudian",
    label: "Bermudian English",
    accent: "#1b6ca8",
    accentSoft: "#e1eef8",
    release: { label: "OED World English update, Sep 2026", url: OED_SEP_2026 },
  },
  {
    id: "korean",
    label: "Korean English",
    accent: "#5b4bc4",
    accentSoft: "#e7e4f8",
    release: {
      label: "OED, Jan 2026 (via Korea Times)",
      url: "https://www.koreatimes.co.kr/lifestyle/trends/20260107/ramyeon-among-8-new-korean-words-added-to-oxford-english-dictionary",
    },
  },
  {
    id: "australian",
    label: "Australian English",
    accent: "#d97706",
    accentSoft: "#fbeeda",
    release: { label: "OED World English update, Jun 2026", url: OED_JUN_2026 },
  },
  {
    id: "irish",
    label: "Irish English",
    accent: "#2f8f4e",
    accentSoft: "#e0f1e4",
    release: { label: "OED World English update, Mar 2026", url: OED_MAR_2026 },
  },
  {
    id: "malaysian-singapore",
    label: "Malaysian & Singapore English",
    accent: "#c2334d",
    accentSoft: "#f9e1e5",
    release: { label: "OED World English update, Mar 2026", url: OED_MAR_2026 },
  },
  {
    id: "hong-kong",
    label: "Hong Kong English",
    accent: "#c2185b",
    accentSoft: "#f8dfea",
    release: { label: "OED World English update, Mar 2026", url: OED_MAR_2026 },
  },
  {
    id: "philippine",
    label: "Philippine English",
    accent: "#0e7c86",
    accentSoft: "#ddf1f2",
    release: { label: "OED World English update, Mar 2026", url: OED_MAR_2026 },
  },
  {
    id: "canadian",
    label: "Canadian English",
    accent: "#b91c1c",
    accentSoft: "#f8e0df",
    release: { label: "OED World English update, Jun 2026", url: OED_JUN_2026 },
  },
  {
    id: "scottish",
    label: "Scottish English",
    accent: "#3a5fc8",
    accentSoft: "#e1e7fa",
    release: { label: "OED World English update, Jun 2026", url: OED_JUN_2026 },
  },
  {
    id: "south-asian",
    label: "South Asian English",
    accent: "#e07b00",
    accentSoft: "#fbebd3",
    release: { label: "OED World English update, Jun 2026", url: OED_JUN_2026 },
  },
  {
    id: "east-african",
    label: "East African English",
    accent: "#a45a1e",
    accentSoft: "#f3e4d4",
    release: { label: "OED World English update, Sep 2026", url: OED_SEP_2026 },
  },
  {
    id: "caribbean",
    label: "Caribbean English",
    accent: "#0e9f8a",
    accentSoft: "#dbf3ee",
    release: { label: "OED World English update, Sep 2026", url: OED_SEP_2026 },
  },
  {
    id: "us-english",
    label: "US English (Merriam-Webster)",
    accent: "#3b49df",
    accentSoft: "#e1e4fb",
    release: {
      label: "Merriam-Webster, September 2026 additions",
      url: MERRIAM_WEBSTER_NEW_WORDS,
    },
  },
];
