import { posthog } from "posthog-js";

const DEFAULT_POSTHOG_KEY = "phc_yqd2J366t88dhztaLCvtPXMCajT2qV74kicLj2dbkVDZ";
const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";

export function initAnalytics(): void {
  const apiKey = import.meta.env.VITE_POSTHOG_KEY ?? DEFAULT_POSTHOG_KEY;

  posthog.init(apiKey, {
    api_host: import.meta.env.VITE_POSTHOG_HOST ?? DEFAULT_POSTHOG_HOST,
    defaults: "2026-01-30",
    capture_pageview: "history_change",
    capture_pageleave: "if_capture_pageview",
    person_profiles: "identified_only",
    respect_dnt: true,
  });
}
