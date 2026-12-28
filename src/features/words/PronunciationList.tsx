import type { EntryPronunciation } from "@/content";
import { cn } from "@/lib/cn";

import { isLocalAccent } from "./pronunciation";
import { SpeakButton } from "./SpeakButton";

interface PronunciationListProps {
  readonly pronunciation: EntryPronunciation;
  readonly varietyId: string;
  readonly word: string;
  readonly className?: string;
}

/** Every OED-listed pronunciation for a word, with the local variety highlighted. */
export function PronunciationList({
  pronunciation,
  varietyId,
  word,
  className,
}: PronunciationListProps) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label={`Pronunciations of ${word}`}>
      {pronunciation.accents.map((accent) => {
        const local = isLocalAccent(accent.accent, varietyId);
        return (
          <li
            key={accent.accent}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-1.5",
              local
                ? "border-ink bg-card shadow-[2px_2px_0_var(--color-ink)]"
                : "border-ink/15 bg-card/55",
            )}
          >
            <span
              className={cn(
                "font-mono text-[9.5px] leading-none font-bold tracking-[0.08em] uppercase",
                local ? "text-orange-deep" : "text-muted",
              )}
            >
              {accent.accent}
            </span>
            <span className="font-mono text-[12.5px] leading-none font-semibold text-ink">
              {accent.ipa}
            </span>
            {accent.respelling ? (
              <span className="text-[12px] leading-none text-ink-soft">{accent.respelling}</span>
            ) : null}
            {accent.audioUrl ? (
              <SpeakButton
                url={accent.audioUrl}
                word={word}
                accent={accent.accent}
                className="size-5"
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
