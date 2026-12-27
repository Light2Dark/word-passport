import { Container } from "@/components/ui/Container";

export function SiteFooter() {
  return (
    <footer className="mt-9 rounded-t-[36px] bg-ink py-7 pb-8 text-cream/70">
      <Container>
        <div className="border-t border-cream/20 pt-4 text-sm leading-[1.7]">
          <p>Word Passport — a working mockup · December 2026</p>
          <p>Made for word nerds · Not affiliated with Oxford University Press</p>
        </div>
      </Container>
    </footer>
  );
}
