import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, normalizePath, type Plugin } from "vite";

import { readCatalogSnapshot } from "./scripts/lib/catalog-snapshot.ts";

function buildCatalog(): Plugin {
  const entry = normalizePath(path.resolve(import.meta.dirname, "src/content/index.ts"));
  return {
    name: "word-passport-catalog",
    apply: "build",
    transform(_, id) {
      if (id !== entry) return;
      const snapshot = JSON.stringify(readCatalogSnapshot());
      return {
        code: `import { catalogFromSnapshot } from "./catalog-read";
export const catalog = catalogFromSnapshot(JSON.parse(${JSON.stringify(snapshot)}));`,
        map: null,
      };
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), buildCatalog()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "vendor", test: /[/\\]node_modules[/\\]/ }],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
});
