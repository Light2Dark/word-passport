import { ArrowRight, Info, MapPin } from "lucide-react";
import { Link } from "react-router";

import { buttonStyles } from "@/components/ui/button";

import { CountryPicker } from "./CountryPicker";
import { HeroCollage } from "./HeroCollage";

interface HeroProps {
  /** Place to preselect in the picker; undefined when detection found nothing. */
  readonly countryId: string | undefined;
  readonly hint: string;
  readonly onSelectCountry: (countryId: string) => void;
}

export function Hero({ countryId, hint, onSelectCountry }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid grid-cols-1 items-center gap-6 pt-8 pb-5 desk:grid-cols-[1.06fr_0.94fr] desk:gap-8 desk:pt-10 desk:pb-6"
    >
      <div>
        <p className="mb-4 flex items-center gap-2.5 text-[11.5px] leading-none font-bold tracking-[0.14em] text-ink-soft uppercase">
          <span
            aria-hidden="true"
            className="size-2 flex-none rounded-full bg-orange shadow-[0_0_0_4px_rgba(255,90,42,0.16)]"
          />
          New in English · the 2026 edition
        </p>

        <h1
          id="hero-title"
          className="mb-5 font-display text-[clamp(40px,5.3vw,67px)] leading-[0.99] font-bold tracking-[-0.028em] text-balance"
        >
          What did <em className="marker-highlight font-semibold italic">your country</em> give
          English in&nbsp;2026?
        </h1>

        <p className="mb-6 max-w-[46ch] text-[17px] leading-[1.56] text-ink-soft">
          Dictionaries let in hundreds of new words this year — and the best ones are gloriously
          local. Pick a country to meet its 2026 additions, what they mean, and how the world is
          looking them up.
        </p>

        <div className="mb-2.5 flex flex-wrap items-stretch gap-2.5">
          <CountryPicker value={countryId} onValueChange={onSelectCountry} />
          <Link to="/#countries" className={buttonStyles({ variant: "ghost" })}>
            Browse all places <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-2.5 flex items-start gap-1.5 text-[13px] leading-[1.4] text-muted">
          <MapPin className="mt-0.5 size-3.5 flex-none" aria-hidden="true" />
          <span>{hint}</span>
        </p>

        <p className="mt-3.5 flex items-center gap-2 text-[12.5px] text-ink-soft">
          <Info className="size-[18px] flex-none" aria-hidden="true" />
          <span>“New” means new to the dictionary in 2026 — not necessarily coined this year.</span>
        </p>
      </div>

      <HeroCollage />
    </section>
  );
}
