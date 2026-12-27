import type { CSSProperties } from "react";

/** CSSProperties that also accepts CSS custom properties (e.g. `--accent`). */
export type CSSVars = CSSProperties & Partial<Record<`--${string}`, string | number>>;

export function accentVars(accent: string, accentSoft: string): CSSVars {
  return { "--accent": accent, "--accent-soft": accentSoft };
}
