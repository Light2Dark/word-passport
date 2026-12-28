import { catalog } from "@/content";

export const SITE_ORIGIN = "https://word-passport.pages.dev";

interface PageMetadata {
  title: string;
  description: string;
  canonical?: string;
}

export function getPageMetadata(pathname: string): PageMetadata {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") {
    return {
      title: "Word Passport — new English words of 2026",
      description: "Explore the 2026 additions to the Oxford English Dictionary, place by place.",
      canonical: SITE_ORIGIN + path,
    };
  }

  const [, section, id] = /^\/(c|w)\/([a-z0-9-]+)$/.exec(path) ?? [];
  if (section === "c" && id) {
    const country = catalog.getCountry(id);
    const variety = catalog.getVarietyForCountry(id);
    if (country && variety) {
      return {
        title: `${variety.label}: new dictionary words of 2026 — Word Passport`,
        description: `Explore the words from ${country.name} added to the Oxford English Dictionary in 2026, with definitions and sources.`,
        canonical: SITE_ORIGIN + path,
      };
    }
  }
  if (section === "w" && id) {
    const word = catalog.getWord(id);
    const country = word && catalog.getCountry(word.countryId);
    if (word && country) {
      return {
        title: `${word.word} — ${country.name} — Word Passport`,
        description: word.gloss,
        canonical: SITE_ORIGIN + path,
      };
    }
  }
  return {
    title: "Page not found — Word Passport",
    description: "This place or word is outside the Word Passport catalog.",
  };
}
