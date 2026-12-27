import { ChevronDown, Globe2 } from "lucide-react";

import { Flag } from "@/components/ui/Flag";
import { catalog } from "@/content";

interface CountryPickerProps {
  /** Currently shown place, or undefined when nothing was detected. */
  readonly value: string | undefined;
  readonly onValueChange: (countryId: string) => void;
}

export function CountryPicker({ value, onValueChange }: CountryPickerProps) {
  const selected = value ? catalog.getCountry(value) : undefined;

  return (
    <div className="flex max-w-[360px] min-w-[230px] flex-1 basis-[250px] flex-col gap-0.5 rounded-2xl border-2 border-ink bg-card px-3.5 pt-2.5 pb-2.5 shadow-pop focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-blue/40">
      <label
        htmlFor="country-picker"
        className="font-mono text-[9.5px] leading-none font-bold tracking-[0.14em] text-muted uppercase"
      >
        Your country
      </label>
      <div className="relative flex items-center gap-2">
        {selected ? (
          <Flag codes={selected.flagCodes} emoji={selected.flagEmoji} className="text-[21px]" />
        ) : (
          <Globe2 className="size-5 flex-none text-muted" aria-hidden="true" />
        )}
        <select
          id="country-picker"
          value={value ?? ""}
          onChange={(event) => {
            if (event.target.value) {
              onValueChange(event.target.value);
            }
          }}
          className="w-full cursor-pointer appearance-none bg-transparent py-1 pr-7 text-[18px] leading-tight font-bold text-ink outline-none"
        >
          {value ? null : (
            <option value="" disabled>
              Pick a country
            </option>
          )}
          {catalog.countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
