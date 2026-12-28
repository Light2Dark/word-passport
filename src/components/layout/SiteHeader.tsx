import { Link } from "react-router";

import { Container } from "@/components/ui/Container";

export function SiteHeader() {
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
          <span className="hidden rounded-full border-[1.5px] border-ink bg-yellow px-1.5 py-1 font-mono text-[9.5px] leading-none font-bold tracking-[0.1em] uppercase sm:inline">
            2026
          </span>
        </Link>
      </Container>
    </header>
  );
}
