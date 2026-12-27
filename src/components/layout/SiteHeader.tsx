import { Dices } from "lucide-react";
import { Link, useNavigate } from "react-router";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { catalog } from "@/content";

const NAV_LINK =
  "hidden text-sm font-semibold text-ink-soft no-underline transition-colors hover:text-ink md:inline";

export function SiteHeader() {
  const navigate = useNavigate();

  function openRandomWord(): void {
    const words = catalog.countries.flatMap((country) => catalog.listWords(country.id));
    const pick = words[Math.floor(Math.random() * words.length)];
    if (pick) {
      void navigate(`/w/${pick.id}`);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-ink/15 bg-paper/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3.5">
        <Link
          to="/"
          aria-label="Word Passport home"
          className="flex min-w-0 items-center gap-2.5 no-underline"
        >
          <span
            aria-hidden="true"
            className="grid size-[34px] flex-none place-items-center rounded-full bg-ink font-display text-lg leading-none font-extrabold text-cream shadow-[2px_2px_0_var(--color-orange)]"
          >
            W
          </span>
          <span className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            Word Passport
          </span>
          <span className="rounded-full border-[1.5px] border-ink bg-yellow px-1.5 py-1 font-mono text-[9.5px] leading-none font-bold tracking-[0.1em] uppercase">
            2026
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-5">
          <Link to="/#country" className={NAV_LINK}>
            This year
          </Link>
          <Link to="/#countries" className={NAV_LINK}>
            Places
          </Link>
          <button
            type="button"
            onClick={openRandomWord}
            className={buttonStyles({ variant: "ink", size: "sm" })}
          >
            Surprise me <Dices className="size-4" aria-hidden="true" />
          </button>
        </nav>
      </Container>
    </header>
  );
}
