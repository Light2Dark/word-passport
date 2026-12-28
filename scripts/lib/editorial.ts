import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { wordsFileSchema } from "../../src/content/schema.ts";
import { PATHS } from "./paths.ts";

export function readEditorialFiles() {
  return readdirSync(PATHS.words)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => ({
      countryId: name.slice(0, -".json".length),
      entries: wordsFileSchema.parse(
        JSON.parse(readFileSync(path.join(PATHS.words, name), "utf8")),
      ),
    }));
}
