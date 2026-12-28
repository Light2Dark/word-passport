import { Mail } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { GitHubIcon } from "@/components/ui/GitHubIcon";

const ICON_LINK =
  "inline-flex size-8 items-center justify-center rounded-full text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow";

const SOURCE_LINK =
  "underline decoration-cream/35 decoration-1 underline-offset-[3px] transition-colors hover:text-cream hover:decoration-cream";

export function SiteFooter() {
  return (
    <footer className="mt-9 rounded-t-[36px] bg-ink py-6 text-cream/70">
      <Container className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-[1.6]">
          Sources:{" "}
          <a
            className={SOURCE_LINK}
            href="https://www.oed.com/information/updates?tl=true"
            target="_blank"
            rel="noreferrer"
          >
            OED updates
          </a>{" "}
          ·{" "}
          <a
            className={SOURCE_LINK}
            href="https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/reference/page-views.html"
            target="_blank"
            rel="noreferrer"
          >
            Wikimedia pageviews
          </a>{" "}
          ·{" "}
          <a
            className={SOURCE_LINK}
            href="https://trends.google.com/trends/"
            target="_blank"
            rel="noreferrer"
          >
            Google Trends
          </a>
        </p>
        <div className="flex items-center gap-1">
          <a
            className={ICON_LINK}
            href="https://github.com/Light2Dark"
            target="_blank"
            rel="noreferrer"
            aria-label="Word Passport on GitHub"
            title="GitHub"
          >
            <GitHubIcon className="size-[18px]" />
          </a>
          <a
            className={ICON_LINK}
            href="mailto:sham9871@gmail.com"
            aria-label="Email sham9871@gmail.com"
            title="sham9871@gmail.com"
          >
            <Mail className="size-[18px]" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
