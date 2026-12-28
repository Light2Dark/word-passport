import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

import { catalog } from "@/content";
import { getPageMetadata, SITE_ORIGIN } from "@/lib/page-metadata";

import { routes } from "./routes";

export { SITE_ORIGIN };

// eslint-disable-next-line react-refresh/only-export-components -- This module runs only during prerendering.
export function* renderPages() {
  const paths = [
    "/",
    ...catalog.countries.map(({ id }) => `/c/${id}`),
    ...catalog.countries.flatMap((country) =>
      catalog.listWords(country.id).map(({ id }) => `/w/${id}`),
    ),
    "/404",
  ];

  for (const path of paths) {
    const { title, description, canonical } = getPageMetadata(path);
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    yield {
      path,
      canonical,
      head: renderToStaticMarkup(
        <>
          <title>{title}</title>
          <meta name="description" content={description} />
          {canonical ? (
            <link rel="canonical" href={canonical} />
          ) : (
            <meta name="robots" content="noindex" />
          )}
        </>,
      ),
      body: renderToString(
        <StrictMode>
          <RouterProvider router={router} />
        </StrictMode>,
      ),
    };
  }
}
