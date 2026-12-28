import { useNavigate, useParams } from "react-router";

import { Container } from "@/components/ui/Container";
import { catalog } from "@/content";
import { CountryView } from "@/features/countries/CountryView";
import { Hero } from "@/features/countries/Hero";

import { NotFoundPage } from "./NotFoundPage";

export function CountryPage() {
  const { countryId } = useParams<{ countryId: string }>();
  const navigate = useNavigate();
  const country = countryId ? catalog.getCountry(countryId) : undefined;

  if (!country) {
    return <NotFoundPage />;
  }

  return (
    <Container>
      <Hero
        countryId={country.id}
        onSelectCountry={(nextCountryId) => {
          void navigate(`/c/${nextCountryId}`);
        }}
      />
      <CountryView country={country} />
    </Container>
  );
}
