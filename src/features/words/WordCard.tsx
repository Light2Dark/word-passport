import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { catalog, type Word } from "@/content";
import { updateShort } from "@/content/updates";
import { MonthRow, Sparkline } from "@/features/trends/Sparkline";
import { trendValues } from "@/features/trends/sparkline";
import { cn } from "@/lib/cn";
import { accentVars, type CSSVars } from "@/lib/css";

import { googleTrendsUrl, sourceLabel } from "./links";

const TINTS = ["#ffe3cf", "#dcefe1", "#dee4ff", "#fff0bf", "#fadbe6", "#d9f0ee"] as const;

const PILL_BASE =
  "relative z-10 inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink px-2.5 py-2 text-xs leading-none font-bold no-underline transition-colors duration-150";

interface WordCardProps {
  readonly word: Word;
  /** Position within its place, used for the ordinal and tint. */
  readonly index: number;
}

export function WordCard({ word, index }: WordCardProps) {
  const country = catalog.getCountry(word.countryId);
  const variety = catalog.getVarietyForCountry(word.countryId);
  if (!country || !variety) {
    return null;
  }

  const tint = TINTS[index % TINTS.length] ?? TINTS[0];
  const style: CSSVars = {
    backgroundColor: tint,
    ...accentVars(variety.accent, variety.accentSoft),
  };
  const trendValuesList = word.trend ? trendValues(word.trend.points) : null;
  const trendYear = word.trend?.year ?? 2026;

  return (
    <article
      style={style}
      className="group relative flex min-w-0 flex-col rounded-[22px] border-2 border-ink p-5 pb-4 shadow-pop-lg transition-[transform,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_var(--color-ink)]"
    >
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 font-mono text-[11px] leading-none font-bold tracking-wide text-ink/50">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="rounded-full border-[1.5px] border-ink bg-white/55 px-2.5 py-1 text-[11px] leading-none font-semibold whitespace-nowrap">
          {word.partOfSpeech}
        </span>
        <span className="ml-auto font-mono text-[10px] leading-none font-bold tracking-[0.07em] text-ink/65 uppercase">
          {updateShort(word.addedIn)}
        </span>
      </div>

      <h3 className="mb-2.5 font-display text-[clamp(30px,3vw,39px)] leading-[1.02] font-bold tracking-[-0.022em] break-words">
        <Link
          to={`/w/${word.id}`}
          className="no-underline after:absolute after:inset-0 after:rounded-[22px] after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
        >
          {word.word}
        </Link>
      </h3>

      <p className="mb-3 text-[15px] leading-[1.46] text-ink-soft">{word.gloss}</p>

      <div className="mb-3.5 border-t-[1.5px] border-dashed border-ink/30 pt-2.5">
        <p className="mb-1 text-[9.5px] leading-none font-bold tracking-[0.13em] text-ink/60 uppercase">
          Why it’s interesting
        </p>
        <p className="text-[13px] leading-[1.43] text-ink-soft">{word.backstory}</p>
      </div>

      <div className="mt-auto">
        {trendValuesList ? (
          <div>
            <p className="mb-0.5 font-mono text-[10px] leading-tight font-bold tracking-[0.05em] text-ink/60 uppercase">
              Wikipedia lookups · {trendYear}
            </p>
            <Sparkline
              values={trendValuesList}
              color={variety.accent}
              label={`Wikipedia pageviews by month, ${trendYear}`}
            />
            <MonthRow />
          </div>
        ) : (
          <div className="flex flex-col gap-1 rounded-[13px] border-[1.5px] border-dashed border-ink/30 px-3 py-2.5 text-xs leading-[1.35] text-ink/60">
            <strong className="font-bold text-ink-soft">
              No Wikipedia article to chart — yet.
            </strong>
            <span>Check Google Trends to see if the world is searching.</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <a
          href={word.source.url}
          target="_blank"
          rel="noreferrer"
          className={cn(PILL_BASE, "bg-ink text-cream hover:bg-black")}
        >
          {sourceLabel(word.source.dictionary)}{" "}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
        <a
          href={googleTrendsUrl(word)}
          target="_blank"
          rel="noreferrer"
          className={cn(PILL_BASE, "bg-white/55 text-ink hover:bg-ink hover:text-cream")}
        >
          Google Trends <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
