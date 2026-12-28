import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";

import { usePageMetadata } from "@/lib/use-page-metadata";

import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function AppLayout() {
  const { hash, pathname } = useLocation();
  usePageMetadata(pathname);

  useEffect(() => {
    if (!hash) {
      return;
    }
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
