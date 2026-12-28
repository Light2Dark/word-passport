import { Volume2 } from "lucide-react";

import { cn } from "@/lib/cn";

import { playPronunciation } from "./pronunciation-audio";

interface SpeakButtonProps {
  readonly url: string;
  readonly word: string;
  readonly accent: string;
  readonly className?: string;
}

/** Plays the OED's official audio clip for one accent. */
export function SpeakButton({ url, word, accent, className }: SpeakButtonProps) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        playPronunciation(url);
      }}
      aria-label={`Play ${accent} pronunciation of ${word}`}
      title={`Hear ${accent}`}
      className={cn(
        "inline-flex size-6 flex-none cursor-pointer items-center justify-center rounded-full border-[1.5px] border-ink/35 bg-white/50 text-ink-soft transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
        className,
      )}
    >
      <Volume2 className="size-3.5" aria-hidden="true" />
    </button>
  );
}
