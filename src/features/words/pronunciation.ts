import type { AccentPronunciation, EntryPronunciation } from "@/content";

/** OED accent labels that belong to each variety, most specific first. */
export const VARIETY_ACCENT_LABELS: Readonly<Record<string, readonly string[]>> = {
  "new-zealand": ["New Zealand English"],
  welsh: ["Welsh English"],
  bermudian: ["Bermudian English"],
  australian: ["Australian English"],
  irish: ["Irish English"],
  "malaysian-singapore": ["Malaysian English", "Singapore English"],
  "hong-kong": ["Hong Kong English"],
  philippine: ["Philippine English"],
  canadian: ["Canadian English"],
  scottish: ["Scottish English"],
  "south-asian": [
    "Indian English",
    "Pakistani English",
    "Bangladeshi English",
    "Sri Lankan English",
  ],
  "east-african": [
    "East African English",
    "Kenyan English",
    "Ugandan English",
    "Tanzanian English",
  ],
  caribbean: ["Caribbean English", "Trinidadian English", "Jamaican English"],
  "south-african": ["South African English"],
  "us-english": ["U.S. English"],
};

export function localAccentLabels(varietyId: string | undefined): readonly string[] {
  return varietyId ? (VARIETY_ACCENT_LABELS[varietyId] ?? []) : [];
}

export function isLocalAccent(accent: string, varietyId: string | undefined): boolean {
  return localAccentLabels(varietyId).includes(accent);
}

export interface PrimaryPronunciation {
  readonly accent: AccentPronunciation;
  readonly isLocal: boolean;
}

/**
 * For cards: prefer the pronunciation for the place's own variety (e.g.
 * "Bermudian English" on a Bermuda card, "U.S. English" on the U.S. page), then
 * fall back to OED's British English, then to whatever the entry lists first.
 */
export function primaryPronunciation(
  pronunciation: EntryPronunciation | null,
  varietyId: string | undefined,
): PrimaryPronunciation | null {
  if (!pronunciation) {
    return null;
  }
  for (const label of localAccentLabels(varietyId)) {
    const accent = pronunciation.accents.find((item) => item.accent === label);
    if (accent) {
      return { accent, isLocal: true };
    }
  }
  const fallback =
    pronunciation.accents.find((item) => item.accent === "British English") ??
    pronunciation.accents[0];
  return fallback ? { accent: fallback, isLocal: false } : null;
}
