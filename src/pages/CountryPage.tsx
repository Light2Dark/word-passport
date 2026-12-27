import { useNavigate, useParams } from "react-router";

import { Container } from "@/components/ui/Container";
import { catalog } from "@/content";
import { CountryStrip } from "@/features/countries/CountryStrip";
import { CountryView } from "@/features/countries/CountryView";
import { Hero } from "@/features/countries/Hero";
import { usePageTitle } from "@/lib/use-page-title";

import { NotFoundPage } from "./NotFoundPage";

export function CountryPage() {
  const { countryId } = useParams<{ countryId: string }>();
  const navigate = useNavigate();
  const country = countryId ? catalog.getCountry(countryId) : undefined;
  usePageTitle(country ? `${country.name}: new English words of 2026` : "Place not found");

  if (!country) {
    return <NotFoundPage />;
  }

  return (
    <Container>
      <Hero
        countryId={country.id}
        hint={`Browsing ${country.name} — switch countries anytime.`}
        onSelectCountry={(nextCountryId) => {
          void navigate(`/c/${nextCountryId}`);
        }}
      />
      <CountryView country={country} />
      <CountryStrip currentCountryId={country.id} />
    </Container>
  );
}
