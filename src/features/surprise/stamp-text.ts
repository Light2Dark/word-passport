export interface StampTextLayout {
  readonly lines: readonly string[];
  readonly fontSize: number;
  readonly lineHeight: number;
}

export interface StampTextOptions {
  readonly maxWidth?: number;
  readonly maxFontSize?: number;
}

const CHAR_WIDTH_RATIO = 0.56;

/**
 * Breaks a word into one to three lines so it fills the centre of the round
 * imprint as large as possible without spilling past the dashed ring.
 */
export function layoutStampText(text: string, options: StampTextOptions = {}): StampTextLayout {
  const maxWidth = options.maxWidth ?? 112;
  const maxFontSize = options.maxFontSize ?? 38;
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return { lines: [""], fontSize: maxFontSize, lineHeight: maxFontSize };
  }

  const joined = words.join(" ");
  const candidates: string[][] = [[joined]];
  for (let i = 1; i < words.length; i += 1) {
    candidates.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  }
  if (words.length >= 3) {
    for (let i = 1; i < words.length - 1; i += 1) {
      for (let j = i + 1; j < words.length; j += 1) {
        candidates.push([
          words.slice(0, i).join(" "),
          words.slice(i, j).join(" "),
          words.slice(j).join(" "),
        ]);
      }
    }
  }

  let best = candidates[0] ?? [joined];
  let bestSize = 0;
  for (const lines of candidates) {
    const size = fontSizeFor(lines, maxWidth, maxFontSize);
    const larger = size > bestSize + 0.5;
    const tiedWithFewerLines = Math.abs(size - bestSize) <= 0.5 && lines.length < best.length;
    if (larger || tiedWithFewerLines) {
      best = lines;
      bestSize = size;
    }
  }

  const fontSize = round(Math.max(9, fontSizeFor(best, maxWidth, maxFontSize)));
  return { lines: best, fontSize, lineHeight: round(fontSize * 1.03) };
}

function fontSizeFor(lines: readonly string[], maxWidth: number, maxFontSize: number): number {
  const longest = Math.max(...lines.map((line) => line.length));
  return Math.min(maxFontSize, maxWidth / (longest * CHAR_WIDTH_RATIO));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
