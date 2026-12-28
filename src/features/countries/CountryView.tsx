import { ArrowUpRight } from "lucide-react";

import { Flag } from "@/components/ui/Flag";
import { catalog, type Country } from "@/content";
import { WordCard } from "@/features/words/WordCard";
import { accentVars, type CSSVars } from "@/lib/css";

interface CountryViewProps {
  readonly country: Country;
}

export function CountryView({ country }: CountryViewProps) {
  const variety = catalog.getVarietyForCountry(country.id);
  const words = catalog.listWords(country.id);
  if (!variety) {
    return null;
  }

  const style: CSSVars = accentVars(variety.accent, variety.accentSoft);

  return (
    <section
      id="country"
      aria-labelledby="country-title"
      className="scroll-mt-20 pt-6 pb-1.5"
      style={style}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex h-16 min-w-16 flex-none items-center justify-center rounded-[18px] border-2 border-ink bg-card px-2.5 text-[30px] shadow-pop">
            <Flag codes={country.flagCodes} emoji={country.flagEmoji} />
          </span>
          <h2
            id="country-title"
            className="font-display text-[clamp(32px,3.7vw,46px)] leading-[1.02] font-bold tracking-[-0.022em] text-balance"
          >
            {variety.label}
          </h2>
        </div>

        <a
          href={variety.release.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-card px-3 py-[7px] text-[13px] leading-tight font-bold no-underline transition-[background-color,color,transform] duration-150 hover:-translate-y-px hover:bg-ink hover:text-cream"
        >
          {variety.release.label} <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>

      {words.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 wide:grid-cols-3">
          {words.map((word, index) => (
            <WordCard key={word.id} word={word} index={index} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border-[1.7px] border-dashed border-ink/40 bg-card/70 px-6 py-8">
          <h3 className="font-display text-2xl font-bold tracking-tight">
            No 2026 additions for {country.name} — yet.
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Dictionaries only record words that have been in use for a while, and only some
            varieties were updated this year. Try another place below.
          </p>
        </div>
      )}
    </section>
  );
}
