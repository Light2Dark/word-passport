import { useSyncExternalStore } from "react";
import { useNavigate } from "react-router";

import { Container } from "@/components/ui/Container";
import { catalog } from "@/content";
import { CountryView } from "@/features/countries/CountryView";
import { detectCountry } from "@/features/countries/detect-country";
import { Hero } from "@/features/countries/Hero";

const defaultCountry = catalog.getCountry("nz") ?? catalog.countries[0];
const subscribe = () => () => undefined;
const getDetectedCountry = () => detectCountry(catalog) ?? defaultCountry;

export function HomePage() {
  const navigate = useNavigate();
  const country = useSyncExternalStore(subscribe, getDetectedCountry, () => defaultCountry);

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
