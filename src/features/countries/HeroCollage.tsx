import { useId } from "react";

import { Flag } from "@/components/ui/Flag";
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
    flagCodes: ["kr"],
    flagEmoji: "🇰🇷",
    overline: "Korean English · noun",
    word: "ramyeon",
    definition: "Korean instant noodles",
    update: "Jan 2026",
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

export function HeroCollage() {
  return (
    <div
      aria-hidden="true"
      className="relative grid max-w-[600px] min-w-0 grid-cols-2 gap-3.5 desk:block desk:h-[408px] desk:max-w-none"
    >
      {TICKETS.map((ticket) => (
        <article
          key={ticket.word}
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
      <PassportStamp />
    </div>
  );
}

function PassportStamp() {
  const circleId = useId();

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="absolute top-[152px] left-1/2 z-[6] hidden size-[104px] -translate-x-1/2 -rotate-12 drop-shadow-[2px_3px_0_rgba(28,26,23,0.9)] desk:block"
    >
      <defs>
        <path id={circleId} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="#fff6e3" stroke="#1c1a17" strokeWidth="2.5" />
      <circle
        cx="60"
        cy="60"
        r="34"
        fill="none"
        stroke="#d9481f"
        strokeWidth="1.6"
        strokeDasharray="3 3.4"
      />
      <text className="fill-ink font-mono text-[8.2px] font-bold tracking-[0.6px]">
        <textPath href={`#${circleId}`} startOffset="0">
          · WORD PASSPORT · NEW IN ENGLISH · 2026 ·{" "}
        </textPath>
      </text>
      <text
        x="60"
        y="65"
        textAnchor="middle"
        className="fill-orange-deep font-display text-[34px] font-extrabold"
      >
        W
      </text>
      <text
        x="60"
        y="80"
        textAnchor="middle"
        className="fill-ink font-mono text-[7px] font-bold tracking-[1.2px]"
      >
        EST. 2026
      </text>
    </svg>
  );
}
