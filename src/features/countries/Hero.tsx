import { Info } from "lucide-react";

import { StampButton } from "@/features/surprise/StampButton";

import { CountryPicker } from "./CountryPicker";
import { HeroCollage } from "./HeroCollage";

const DICTIONARY_LINK =
  "underline decoration-ink/35 decoration-1 underline-offset-[3px] transition-colors hover:text-ink hover:decoration-ink";

interface HeroProps {
  /** Place to preselect in the picker; undefined when detection found nothing. */
  readonly countryId: string | undefined;
  readonly onSelectCountry: (countryId: string) => void;
}

export function Hero({ countryId, onSelectCountry }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid grid-cols-1 items-center gap-6 pt-8 pb-5 desk:grid-cols-[1.06fr_0.94fr] desk:gap-8 desk:pt-10 desk:pb-6"
    >
      <div>
        <h1
          id="hero-title"
          className="mb-5 font-display text-[clamp(40px,5.3vw,67px)] leading-[0.99] font-bold tracking-[-0.028em] text-balance"
        >
          New dictionary words by <em className="marker-highlight font-semibold italic">place</em>
        </h1>

        <p className="mb-6 max-w-[54ch] text-[17px] leading-[1.56] text-ink-soft">
          Each year, the{" "}
          <a
            className={DICTIONARY_LINK}
            href="https://www.oed.com/information/updates?tl=true"
            target="_blank"
            rel="noreferrer"
          >
            Oxford English Dictionary
          </a>{" "}
          and{" "}
          <a
            className={DICTIONARY_LINK}
            href="https://www.merriam-webster.com/wordplay/new-words-in-the-dictionary"
            target="_blank"
            rel="noreferrer"
          >
            Merriam-Webster
          </a>{" "}
          add hundreds of words. This is a selection of 2026 additions tied to particular places.
        </p>

        <div className="mb-2.5 flex flex-wrap items-stretch gap-2.5">
          <CountryPicker value={countryId} onValueChange={onSelectCountry} />
          <StampButton
            key={countryId}
            variant="inline"
            excludeCountryId={countryId}
            className="self-center desk:hidden"
          />
        </div>

        <p className="mt-3.5 flex items-center gap-1.5 text-xs leading-[1.4] text-muted">
          <Info className="size-3.5 flex-none opacity-70" aria-hidden="true" />
          <span>Added in 2026, not necessarily coined that year.</span>
        </p>
      </div>

      <HeroCollage excludeCountryId={countryId} />
    </section>
  );
}
