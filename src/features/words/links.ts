import type { DictionaryId, Word } from "@/content";

const SOURCE_LABELS: Record<DictionaryId, string> = {
  oed: "OED entry",
  "merriam-webster": "Merriam-Webster entry",
  macquarie: "Macquarie entry",
};

export function sourceLabel(dictionary: DictionaryId): string {
  return SOURCE_LABELS[dictionary];
}

export function googleTrendsUrl(word: Pick<Word, "word">): string {
  const query = new URLSearchParams({ date: "2026-01-01 2026-12-31", q: word.word });
  return `https://trends.google.com/trends/explore?${query.toString()}`;
}
