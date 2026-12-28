import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link, useParams } from "react-router";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Flag } from "@/components/ui/Flag";
import { catalog } from "@/content";
import { updateLong } from "@/content/updates";
import { TrendChart } from "@/features/trends/TrendChart";
import { entryLinkLabel, googleTrendsUrl } from "@/features/words/links";
import { PronunciationList } from "@/features/words/PronunciationList";
import { cn } from "@/lib/cn";
import { accentVars, type CSSVars } from "@/lib/css";
import { usePageTitle } from "@/lib/use-page-title";

import { NotFoundPage } from "./NotFoundPage";

export function WordPage() {
  const { wordId } = useParams<{ wordId: string }>();
  const word = wordId ? catalog.getWord(wordId) : undefined;
  const country = word ? catalog.getCountry(word.countryId) : undefined;
  const variety = word ? catalog.getVarietyForCountry(word.countryId) : undefined;
  usePageTitle(word && country ? `${word.word} — ${country.name}` : "Word not found");

  if (!word || !country || !variety) {
    return <NotFoundPage />;
  }

  const style: CSSVars = accentVars(variety.accent, variety.accentSoft);

  return (
    <Container className="pt-7 pb-3 desk:pt-9">
      <div className="mx-auto max-w-[680px]">
        <Link
          to={`/c/${country.id}`}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft no-underline hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to {country.name}
        </Link>

        <article
          style={style}
          className="rounded-[26px] border-2 border-ink bg-card px-5 pt-6 pb-5 shadow-pop-xl sm:px-7 sm:pb-6"
        >
          <p className="mb-3.5 flex flex-wrap items-center gap-2 font-mono text-[10.5px] leading-tight font-bold tracking-[0.08em] text-muted uppercase">
            <Flag codes={country.flagCodes} emoji={country.flagEmoji} className="text-[15px]" />
            {variety.label}
            <span aria-hidden="true">·</span>
            {updateLong(word.addedIn)} update
          </p>

          <h1 className="mb-2 font-display text-[clamp(40px,6vw,58px)] leading-[0.99] font-bold tracking-[-0.025em] break-words">
            {word.word}
          </h1>
          <p
            className={cn(
              "text-[13px] font-semibold text-muted",
              word.pronunciation ? "mb-2.5" : "mb-3.5",
            )}
          >
            {word.partOfSpeech}
          </p>
          {word.pronunciation ? (
            <PronunciationList
              pronunciation={word.pronunciation}
              varietyId={variety.id}
              word={word.word}
              className="mb-4"
            />
          ) : null}
          <p className="mb-3.5 text-[19px] leading-[1.45]">{word.gloss}</p>

          <p className="mb-4 text-sm leading-[1.52] text-ink-soft">{word.backstory}</p>

          {word.trend ? (
            <div className="mb-4 rounded-2xl border-[1.5px] border-ink/15 bg-paper px-3.5 pt-3 pb-2.5">
              <TrendChart series={word.trend} color={variety.accent} variant="spotlight" />
            </div>
          ) : null}

          <div className="mb-4 flex flex-wrap gap-1.5">
            {word.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1 text-[11px] leading-none font-semibold"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={word.source.url}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles({ variant: "ink", size: "sm" })}
            >
              {entryLinkLabel(word.source)} <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            {(word.additionalSources ?? []).map((extra) => (
              <a
                key={extra.url}
                href={extra.url}
                target="_blank"
                rel="noreferrer"
                className={buttonStyles({ variant: "outline", size: "sm" })}
              >
                {entryLinkLabel(extra)} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ))}
            <a
              href={googleTrendsUrl(word)}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles({ variant: "outline", size: "sm" })}
            >
              Compare on Google Trends <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>
    </Container>
  );
}
