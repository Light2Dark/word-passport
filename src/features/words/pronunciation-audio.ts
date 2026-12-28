let currentAudio: HTMLAudioElement | null = null;
let activeUrl: string | null = null;
const listeners = new Set<() => void>();

function setActiveUrl(url: string | null): void {
  if (activeUrl === url) {
    return;
  }
  activeUrl = url;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeToPronunciationAudio(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getActivePronunciationUrl(): string | null {
  return activeUrl;
}

export function stopPronunciation(): void {
  currentAudio?.pause();
  currentAudio = null;
  setActiveUrl(null);
}

/** Plays an OED pronunciation clip, stopping whichever one was playing before. */
export function playPronunciation(url: string): void {
  if (typeof Audio === "undefined") {
    return;
  }
  currentAudio?.pause();
  const audio = new Audio(url);
  currentAudio = audio;
  setActiveUrl(url);

  const clearIfCurrent = () => {
    if (currentAudio === audio) {
      currentAudio = null;
      setActiveUrl(null);
    }
  };

  audio.addEventListener("ended", clearIfCurrent);
  audio.addEventListener("error", clearIfCurrent);
  try {
    void audio.play().catch(clearIfCurrent);
  } catch {
    // Some environments (jsdom, autoplay-locked browsers) refuse playback; the page stays usable.
    clearIfCurrent();
  }
}
