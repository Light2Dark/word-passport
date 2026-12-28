import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "../..");

export const PATHS = {
  root: ROOT,
  words: path.join(ROOT, "src/content/words"),
  trends: path.join(ROOT, "src/content/trends.json"),
  pronunciations: path.join(ROOT, "src/content/pronunciations.json"),
  rawCache: path.join(ROOT, "data/raw"),
  candidates: path.join(ROOT, "data/candidates"),
  review: path.join(ROOT, "docs/review"),
} as const;
