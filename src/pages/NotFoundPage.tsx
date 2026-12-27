import { Link } from "react-router";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { usePageTitle } from "@/lib/use-page-title";

export function NotFoundPage() {
  usePageTitle("Page not found");

  return (
    <Container className="py-20 text-center">
      <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.14em] text-orange-deep uppercase">
        404 · not in the dictionary
      </p>
      <h1 className="mb-4 font-display text-[clamp(40px,6vw,64px)] leading-none font-bold tracking-[-0.025em]">
        This page hasn’t been coined yet.
      </h1>
      <p className="mx-auto mb-7 max-w-[46ch] text-base text-ink-soft">
        The place or word you were looking for isn’t in the 2026 edition.
      </p>
      <Link to="/" className={buttonStyles({ variant: "ink" })}>
        Back to Word Passport
      </Link>
    </Container>
  );
}
