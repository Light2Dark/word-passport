import type { UpdateId } from "./schema";

export const UPDATE_LABELS: Record<UpdateId, { readonly short: string; readonly long: string }> = {
  "2026-01": { short: "Jan 2026", long: "January 2026" },
  "2026-03": { short: "Mar 2026", long: "March 2026" },
  "2026-06": { short: "Jun 2026", long: "June 2026" },
  "2026-09": { short: "Sep 2026", long: "September 2026" },
  "2026-12": { short: "Dec 2026", long: "December 2026" },
};

export function updateShort(id: UpdateId): string {
  return UPDATE_LABELS[id].short;
}

export function updateLong(id: UpdateId): string {
  return UPDATE_LABELS[id].long;
}
