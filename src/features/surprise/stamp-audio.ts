import fall from "./stamp-fall.mp3?inline";
import impact from "./stamp-impact.mp3?inline";
import lift from "./stamp-lift.mp3?inline";

const clips = { lift, fall, impact };
type StampCue = keyof typeof clips;

let context: AudioContext | undefined;
const decodedClips = new Map<StampCue, Promise<AudioBuffer>>();

function decodeClip(output: AudioContext, cue: StampCue): Promise<AudioBuffer> {
  const cached = decodedClips.get(cue);
  if (cached) return cached;

  const buffer = fetch(clips[cue])
    .then((response) => response.arrayBuffer())
    .then((bytes) => output.decodeAudioData(bytes))
    .catch((error: unknown) => {
      decodedClips.delete(cue);
      throw error;
    });
  decodedClips.set(cue, buffer);
  return buffer;
}

export function prepareStampSound(): ((cue: StampCue) => void) | undefined {
  if (typeof AudioContext === "undefined") return;

  try {
    const output = (context ??= new AudioContext());
    // Resume during the click so all three cues can play under autoplay restrictions.
    const ready = output.resume().catch(() => undefined);
    const playbackRate = 0.96 + Math.random() * 0.08;
    const volume = 0.88 + Math.random() * 0.12;

    return (cue) => {
      const requestedAt = performance.now();
      void Promise.all([ready, decodeClip(output, cue)])
        .then(([, buffer]) => {
          if (output.state !== "running" || performance.now() - requestedAt > 65) return;

          const source = output.createBufferSource();
          source.buffer = buffer;
          source.playbackRate.value = playbackRate;
          const gain = output.createGain();
          gain.gain.value = volume;
          source.connect(gain);
          gain.connect(output.destination);
          source.onended = () => {
            source.disconnect();
            gain.disconnect();
          };
          source.start();
        })
        .catch(() => undefined);
    };
  } catch {
    // The stamp still works if the browser cannot open audio output.
    return undefined;
  }
}
