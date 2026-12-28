import { useEffect } from "react";

import { getPageMetadata } from "./page-metadata";

function setMeta(name: string, content: string | undefined): void {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (content === undefined) {
    existing?.remove();
    return;
  }
  const meta = existing ?? document.createElement("meta");
  meta.name = name;
  meta.content = content;
  if (!existing) document.head.append(meta);
}

export function usePageMetadata(pathname: string): void {
  useEffect(() => {
    const { title, description, canonical } = getPageMetadata(pathname);
    document.title = title;
    setMeta("description", description);
    setMeta("robots", canonical ? undefined : "noindex");
    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      existing?.remove();
      return;
    }
    const link = existing ?? document.createElement("link");
    link.rel = "canonical";
    link.href = canonical;
    if (!existing) document.head.append(link);
  }, [pathname]);
}
