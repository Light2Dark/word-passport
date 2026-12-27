import { useEffect } from "react";

const BASE_TITLE = "Word Passport — new English words of 2026";

/** Sets document.title for the current page; restores the base title on unmount. */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} — Word Passport` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [title]);
}
