import { Flag } from "@/components/ui/Flag";
import { StampButton } from "@/features/surprise/StampButton";
import { cn } from "@/lib/cn";

interface Ticket {
  readonly flagCodes: readonly string[];
  readonly flagEmoji: string;
  readonly overline: string;
  readonly word: string;
  readonly definition: string;
  readonly update: string;
  readonly toneClass: string;
  readonly tiltClass: string;
  readonly deskClass: string;
}

const TICKETS: readonly Ticket[] = [
  {
    flagCodes: ["gb-wls"],
    flagEmoji: "🏴",
    overline: "Welsh English · noun",
    word: "twpsyn",
    definition: "an idiot; a fool",
    update: "Sep 2026",
    toneClass: "bg-[#ffe07a]",
    tiltClass: "-rotate-2",
    deskClass: "desk:absolute desk:top-0 desk:left-0 desk:z-[2] desk:w-[214px] desk:-rotate-[6deg]",
  },
  {
    flagCodes: ["bm"],
    flagEmoji: "🇧🇲",
    overline: "Bermudian English · noun",
    word: "hamma",
    definition: "a friend — “Hey, hamma!”",
    update: "Sep 2026",
    toneClass: "bg-[#cdebd8]",
    tiltClass: "rotate-2",
    deskClass:
      "desk:absolute desk:top-[26px] desk:right-0 desk:z-[3] desk:w-[218px] desk:rotate-[5deg]",
  },
  {
    flagCodes: ["hk"],
    flagEmoji: "🇭🇰",
    overline: "Hong Kong English · noun",
    word: "dan tat",
    definition: "an egg custard tart",
    update: "Mar 2026",
    toneClass: "bg-[#ffd3b8]",
    tiltClass: "rotate-[1.5deg]",
    deskClass:
      "desk:absolute desk:bottom-[34px] desk:left-[14px] desk:z-[4] desk:w-[222px] desk:rotate-[3deg]",
  },
  {
    flagCodes: ["my", "sg"],
    flagEmoji: "🇲🇾🇸🇬",
    overline: "Malaysian & Singapore English · noun",
    word: "agak-agak",
    definition: "a rough estimate, by feel",
    update: "Mar 2026",
    toneClass: "bg-[#d7ddfb]",
    tiltClass: "-rotate-[1.5deg]",
    deskClass:
      "desk:absolute desk:right-[10px] desk:bottom-0 desk:z-[5] desk:w-[218px] desk:-rotate-[4deg]",
  },
];

interface HeroCollageProps {
  /** Words from this place are skipped by the Surprise me stamp. */
  readonly excludeCountryId?: string | undefined;
}

export function HeroCollage({ excludeCountryId }: HeroCollageProps) {
  return (
    <div className="hero-collage relative grid max-w-[600px] min-w-0 grid-cols-2 gap-3.5 desk:block desk:h-[408px] desk:max-w-none">
      {TICKETS.map((ticket) => (
        <article
          key={ticket.word}
          aria-hidden="true"
          className={cn(
            "flex flex-col gap-0.5 rounded-[15px] border-2 border-ink px-3 pt-3 pb-2.5 shadow-pop-lg transition-transform duration-300 hover:-translate-y-1 sm:px-4 sm:pt-3.5 sm:pb-3",
            ticket.toneClass,
            ticket.tiltClass,
            ticket.deskClass,
          )}
        >
          <span className="mb-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[8px] leading-[1.35] font-bold tracking-[0.06em] text-ink/70 uppercase sm:text-[9px]">
            <Flag codes={ticket.flagCodes} emoji={ticket.flagEmoji} className="text-[11px]" />
            {ticket.overline}
          </span>
          <span className="font-display text-[27px] leading-[1.02] font-bold tracking-[-0.02em] sm:text-[33px]">
            {ticket.word}
          </span>
          <span className="text-[11.5px] leading-[1.32] text-ink-soft sm:text-[12.5px]">
            {ticket.definition}
          </span>
          <span className="mt-2 flex justify-between gap-2 border-t-[1.5px] border-dashed border-ink/30 pt-1.5 font-mono text-[8.5px] leading-none font-bold tracking-[0.08em] text-ink/60 uppercase">
            <span>New to the OED</span>
            <span>{ticket.update}</span>
          </span>
        </article>
      ))}
      <StampButton
        key={excludeCountryId}
        variant="float"
        excludeCountryId={excludeCountryId}
        className="absolute top-[96px] left-1/2 z-[6] hidden w-[136px] -translate-x-1/2 desk:block"
      />
    </div>
  );
}
