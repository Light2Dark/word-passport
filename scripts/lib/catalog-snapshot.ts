import { readFileSync } from "node:fs";

import { validateCatalog } from "../../src/content/catalog.ts";
import type { CatalogSnapshot } from "../../src/content/catalog-read.ts";
import { COUNTRIES } from "../../src/content/countries.ts";
import { VARIETIES } from "../../src/content/varieties.ts";
import { readEditorialFiles } from "./editorial.ts";
import { PATHS } from "./paths.ts";

export function readCatalogSnapshot(): CatalogSnapshot {
  return validateCatalog({
    countries: COUNTRIES,
    varieties: VARIETIES,
    wordFiles: readEditorialFiles(),
    trends: JSON.parse(readFileSync(PATHS.trends, "utf8")),
    pronunciations: JSON.parse(readFileSync(PATHS.pronunciations, "utf8")),
  });
}
