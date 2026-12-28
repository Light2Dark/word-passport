import "./stamp.css";

import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { catalog, type Word } from "@/content";
import { cn } from "@/lib/cn";

import { navigateToWord } from "./navigation";
import { pickSurpriseWord } from "./pick-surprise";
import { prepareStampSound } from "./stamp-audio";
import { StampImprint } from "./StampImprint";
import { StampObject } from "./StampObject";

type StampPhase = "idle" | "anticipate" | "stomp" | "impact" | "reveal";
type StampVariant = "float" | "inline";

const TIMING = { anticipate: 150, stomp: 170, impact: 260, reveal: 520 } as const;

interface StampButtonProps {
  readonly variant: StampVariant;
  /** Words from this place are skipped so the surprise comes from somewhere new. */
  readonly excludeCountryId?: string | undefined;
  readonly className?: string;
}

export function StampButton({ variant, excludeCountryId, className }: StampButtonProps) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<StampPhase>("idle");
  const [picked, setPicked] = useState<Word | undefined>(undefined);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => {
        window.clearTimeout(timer);
      });
    };
  }, []);

  function handleClick(): void {
    if (phase !== "idle") {
      return;
    }
    const word = pickSurpriseWord(excludeCountryId ? { excludeCountryId } : {});
    if (!word) {
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      navigateToWord(navigate, word.id);
      return;
    }

    const playSound = prepareStampSound();
    setPicked(word);
    setPhase("anticipate");
    playSound?.("lift");

    const schedule = (delay: number, run: () => void): void => {
      timers.current.push(window.setTimeout(run, delay));
    };
    const atStomp = TIMING.anticipate;
    const atImpact = atStomp + TIMING.stomp;
    const atReveal = atImpact + TIMING.impact;
    const atNavigate = atReveal + TIMING.reveal;
    schedule(atStomp, () => {
      setPhase("stomp");
      playSound?.("fall");
    });
    schedule(atImpact, () => {
      setPhase("impact");
      playSound?.("impact");
    });
    schedule(atReveal, () => {
      setPhase("reveal");
    });
    schedule(atNavigate, () => {
      navigateToWord(navigate, word.id);
    });
  }

  const country = picked ? catalog.getCountry(picked.countryId) : undefined;
  const variety = picked ? catalog.getVarietyForCountry(picked.countryId) : undefined;

  return (
    <div className={cn("stamp-root", className)} data-phase={phase} data-variant={variant}>
      <button
        type="button"
        onClick={handleClick}
        disabled={phase !== "idle"}
        aria-label="Surprise me — stamp for a random word"
        className={cn(
          "stamp-button",
          variant === "float" ? "stamp-button-float" : "stamp-button-inline",
        )}
      >
        <span className="stamp-stage" aria-hidden="true">
          {picked && country ? (
            <StampImprint
              word={picked.word}
              country={country.name}
              color={variety?.accent ?? "#d9481f"}
              className="stamp-imprint"
            />
          ) : null}
          <span className="stamp-object-wrap">
            <span className="stamp-object-bob">
              <StampObject />
            </span>
          </span>
        </span>
        <span className="stamp-caption">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Surprise me
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {picked && country ? `Stamped: ${picked.word}, ${country.name}` : ""}
      </span>
    </div>
  );
}
