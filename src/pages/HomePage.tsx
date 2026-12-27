import { useMemo } from "react";
import { useNavigate } from "react-router";

import { Container } from "@/components/ui/Container";
import { catalog } from "@/content";
import { CountryStrip } from "@/features/countries/CountryStrip";
import { CountryView } from "@/features/countries/CountryView";
import { detectCountry } from "@/features/countries/detect-country";
import { Hero } from "@/features/countries/Hero";
import { usePageTitle } from "@/lib/use-page-title";

export function HomePage() {
  const navigate = useNavigate();
  const detected = useMemo(() => detectCountry(catalog), []);
  const country = detected ?? catalog.getCountry("nz") ?? catalog.countries[0];
  usePageTitle();

  if (!country) {
    return null;
  }

  const hint = detected
    ? `We guessed from your location — showing ${detected.name}. Change it anytime.`
    : "We couldn’t guess from your location — pick a country, or browse the places below.";

  return (
    <Container>
      <Hero
        countryId={country.id}
        hint={hint}
        onSelectCountry={(countryId) => {
          void navigate(`/c/${countryId}`);
        }}
      />
      <CountryView country={country} />
      <CountryStrip currentCountryId={country.id} />
    </Container>
  );
}
