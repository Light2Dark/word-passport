import { useMemo } from "react";
import { useNavigate } from "react-router";

import { Container } from "@/components/ui/Container";
import { catalog } from "@/content";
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

  return (
    <Container>
      <Hero
        countryId={country.id}
        onSelectCountry={(countryId) => {
          void navigate(`/c/${countryId}`);
        }}
      />
      <CountryView country={country} />
    </Container>
  );
}
