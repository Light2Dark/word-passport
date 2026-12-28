/**
 * Best-effort country detection without a network call: the browser's locale region
 * first, then the IANA time zone. The production deployment can override this with an
 * edge-provided country header; this fallback keeps the static build self-sufficient.
 */

const TIMEZONE_TO_ISO: Readonly<Record<string, string>> = {
  "Pacific/Auckland": "nz",
  "Pacific/Chatham": "nz",
  "Australia/Sydney": "au",
  "Australia/Melbourne": "au",
  "Australia/Brisbane": "au",
  "Australia/Perth": "au",
  "Australia/Adelaide": "au",
  "Australia/Hobart": "au",
  "Australia/Darwin": "au",
  "Europe/Dublin": "ie",
  "Asia/Singapore": "sg",
  "Asia/Kuala_Lumpur": "my",
  "Asia/Kuching": "my",
  "Asia/Hong_Kong": "hk",
  "Asia/Manila": "ph",
  "Asia/Kolkata": "in",
  "Asia/Calcutta": "in",
  "Asia/Karachi": "pk",
  "Asia/Dhaka": "bd",
  "Asia/Colombo": "lk",
  "Asia/Kathmandu": "np",
  "Asia/Thimphu": "bt",
  "Asia/Male": "mv",
  "Africa/Nairobi": "ke",
  "Africa/Dar_es_Salaam": "tz",
  "Africa/Kampala": "ug",
  "Africa/Addis_Ababa": "et",
  "Africa/Asmara": "er",
  "Africa/Johannesburg": "za",
  "America/Toronto": "ca",
  "America/Vancouver": "ca",
  "America/Edmonton": "ca",
  "America/Winnipeg": "ca",
  "America/Halifax": "ca",
  "America/St_Johns": "ca",
  "Atlantic/Bermuda": "bm",
  "America/Port_of_Spain": "tt",
  "America/Jamaica": "jm",
  "America/Barbados": "bb",
  "America/Nassau": "bs",
  "America/Belize": "bz",
  "America/Guyana": "gy",
  "America/New_York": "us",
  "America/Detroit": "us",
  "America/Chicago": "us",
  "America/Minneapolis": "us",
  "America/Denver": "us",
  "America/Phoenix": "us",
  "America/Los_Angeles": "us",
  "America/Anchorage": "us",
  "Pacific/Honolulu": "us",
};

export interface LocaleSignals {
  readonly languages?: readonly string[];
  readonly timeZone?: string;
}

/** "en-NZ" -> "nz". Returns null when the tag carries no usable region. */
export function isoFromLocale(locale: string): string | null {
  try {
    const region = new Intl.Locale(locale).region;
    return region ? region.toLowerCase() : null;
  } catch {
    return null;
  }
}

export function isoFromTimezone(timeZone: string): string | null {
  return TIMEZONE_TO_ISO[timeZone] ?? null;
}

/** ISO codes to try, most specific first: locale regions, then time zone. */
export function guessIsoCodes(signals: LocaleSignals): string[] {
  const codes: string[] = [];
  for (const locale of signals.languages ?? []) {
    const iso = isoFromLocale(locale);
    if (iso && !codes.includes(iso)) {
      codes.push(iso);
    }
  }
  if (signals.timeZone) {
    const iso = isoFromTimezone(signals.timeZone);
    if (iso && !codes.includes(iso)) {
      codes.push(iso);
    }
  }
  return codes;
}

/** Reads locale + time zone from the browser; returns an empty list during SSR or tests. */
export function readBrowserSignals(): LocaleSignals {
  if (typeof navigator === "undefined") {
    return {};
  }
  const languages = navigator.languages.length > 0 ? navigator.languages : [navigator.language];
  return {
    languages,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
