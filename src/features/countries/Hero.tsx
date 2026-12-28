import { Info } from "lucide-react";

import { StampButton } from "@/features/surprise/StampButton";

import { CountryPicker } from "./CountryPicker";
import { HeroCollage } from "./HeroCollage";

const COPY_LINK =
  "font-semibold text-ink underline decoration-orange decoration-2 underline-offset-[3px] transition-colors hover:text-orange-deep";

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
          Each year, the Oxford English Dictionary adds hundreds of words. The OED is regarded as
          the{" "}
          <a
            className={COPY_LINK}
            href="https://www.oed.com/information/about-the-oed?tl=true"
            target="_blank"
            rel="noreferrer"
          >
            accepted authority on the English language
          </a>
          . This is a selection of 2026 additions tied to particular places.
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
