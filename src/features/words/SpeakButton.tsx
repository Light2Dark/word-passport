import { AudioLines, Volume2 } from "lucide-react";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/cn";

import {
  getActivePronunciationUrl,
  playPronunciation,
  stopPronunciation,
  subscribeToPronunciationAudio,
} from "./pronunciation-audio";

interface SpeakButtonProps {
  readonly url: string;
  readonly word: string;
  readonly accent: string;
  readonly className?: string;
}

/** Plays the OED's official audio clip for one accent. */
export function SpeakButton({ url, word, accent, className }: SpeakButtonProps) {
  const activeUrl = useSyncExternalStore(
    subscribeToPronunciationAudio,
    getActivePronunciationUrl,
    () => null,
  );
  const isPlaying = activeUrl === url;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        if (isPlaying) {
          stopPronunciation();
        } else {
          playPronunciation(url);
        }
      }}
      aria-label={
        isPlaying
          ? `Stop ${accent} pronunciation of ${word}`
          : `Play ${accent} pronunciation of ${word}`
      }
      aria-pressed={isPlaying}
      title={isPlaying ? `Stop ${accent}` : `Hear ${accent}`}
      className={cn(
        "inline-flex size-6 flex-none cursor-pointer items-center justify-center rounded-full border-[1.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
        isPlaying
          ? "border-ink bg-ink text-cream"
          : "border-ink/35 bg-white/50 text-ink-soft hover:border-ink hover:bg-ink hover:text-cream",
        className,
      )}
    >
      {isPlaying ? (
        <AudioLines className="size-3.5 animate-pulse" aria-hidden="true" />
      ) : (
        <Volume2 className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
