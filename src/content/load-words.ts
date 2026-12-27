import type { WordFileInput } from "./catalog";

const wordModules = import.meta.glob<unknown>("./words/*.json", { eager: true, import: "default" });

/** Collects every editorial file in ./words. Unvalidated: the catalog parses the entries. */
export function loadWordFiles(): WordFileInput[] {
  return Object.entries(wordModules).flatMap(([path, entries]) => {
    const match = /^\.\/words\/([a-z0-9-]+)\.json$/.exec(path);
    if (!match?.[1]) {
      throw new Error(`Unexpected word file path: ${path}`);
    }
    return [{ countryId: match[1], entries }];
  });
}
