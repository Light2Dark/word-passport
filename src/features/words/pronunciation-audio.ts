let currentAudio: HTMLAudioElement | null = null;

/** Plays an OED pronunciation clip, stopping whichever one was playing before. */
export function playPronunciation(url: string): void {
  if (typeof Audio === "undefined") {
    return;
  }
  currentAudio?.pause();
  const audio = new Audio(url);
  currentAudio = audio;
  try {
    void audio.play().catch(() => undefined);
  } catch {
    // Some environments (jsdom, autoplay-locked browsers) refuse playback; the page stays usable.
  }
}
