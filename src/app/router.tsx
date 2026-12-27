import { createBrowserRouter } from "react-router";

import { AppLayout } from "@/components/layout/AppLayout";
import { CountryPage } from "@/pages/CountryPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { WordPage } from "@/pages/WordPage";

import { ErrorPage } from "./ErrorPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "c/:countryId", element: <CountryPage /> },
      { path: "w/:wordId", element: <WordPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
