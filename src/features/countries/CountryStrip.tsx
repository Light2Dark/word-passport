import { Link } from "react-router";

import { Flag } from "@/components/ui/Flag";
import { catalog } from "@/content";
import { cn } from "@/lib/cn";

interface CountryStripProps {
  readonly currentCountryId: string;
}

export function CountryStrip({ currentCountryId }: CountryStripProps) {
  return (
    <section id="countries" aria-labelledby="countries-title" className="scroll-mt-20 pt-10 pb-2">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 font-mono text-[11px] leading-tight font-bold tracking-[0.13em] text-muted uppercase">
            Passport stamps
          </p>
          <h2
            id="countries-title"
            className="font-display text-[clamp(28px,3.3vw,40px)] leading-[1.03] font-bold tracking-[-0.022em]"
          >
            More places, more words
          </h2>
        </div>
        <p className="max-w-[44ch] text-sm leading-[1.5] text-muted">
          Tap a place to load its 2026 words. This edition carries a curated sample; the full set
          covers every addition in the OED’s 2026 updates (plus US picks from Merriam-Webster).
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 wide:grid-cols-5">
        {catalog.countries.map((country) => {
          const words = catalog.listWords(country.id);
          const sample = words[0];
          const active = country.id === currentCountryId;
          return (
            <Link
              key={country.id}
              to={`/c/${country.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-col items-start gap-px rounded-2xl border-[1.5px] px-3 pt-2.5 pb-2.5 text-left no-underline transition-[transform,box-shadow,border-color,background-color] duration-150",
                active
                  ? "border-ink bg-ink text-cream shadow-[3px_3px_0_var(--color-orange)]"
                  : "border-ink/15 bg-card/70 hover:-translate-y-0.5 hover:border-ink hover:bg-card hover:shadow-pop",
              )}
            >
              <Flag
                codes={country.flagCodes}
                emoji={country.flagEmoji}
                className="mb-0.5 text-[19px] leading-none"
              />
              <span className="text-[13.5px] leading-tight font-bold">{country.name}</span>
              <span
                className={cn(
                  "font-display text-[14.5px] leading-tight italic",
                  active ? "text-[#dbd2c0]" : "text-muted",
                )}
              >
                {sample?.word}
              </span>
              <span
                className={cn(
                  "mt-1.5 font-mono text-[9.5px] leading-none font-bold tracking-[0.07em] uppercase",
                  active ? "text-yellow" : "text-muted",
                )}
              >
                {words.length} {words.length === 1 ? "word" : "words"}
              </span>
            </Link>
          );
        })}

        <div className="flex flex-col justify-center gap-1 rounded-2xl border-[1.5px] border-dashed border-ink/35 px-3 py-2.5">
          <span className="text-[12.5px] leading-tight font-bold">Your country not here?</span>
          <span className="text-[11.5px] leading-[1.35] text-muted">
            Most places added nothing in 2026 — the OED’s regional updates only cover certain
            varieties of English.
          </span>
        </div>
      </div>
    </section>
  );
}
