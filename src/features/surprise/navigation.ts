import { flushSync } from "react-dom";
import type { NavigateFunction } from "react-router";

/**
 * Navigates to a word page, wrapping the route change in the browser's View
 * Transitions API when it exists so the old page can cross-fade out.
 */
export function navigateToWord(navigate: NavigateFunction, wordId: string): void {
  const path = `/w/${wordId}`;
  if (typeof document.startViewTransition === "function") {
    document.startViewTransition(() => {
      flushSync(() => {
        void navigate(path);
      });
    });
    return;
  }
  void navigate(path);
}
