import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { AppLayout } from "@/components/layout/AppLayout";
import { CountryPage } from "@/pages/CountryPage";
import { HomePage } from "@/pages/HomePage";
import { WordPage } from "@/pages/WordPage";

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "c/:countryId", element: <CountryPage /> },
          { path: "w/:wordId", element: <WordPage /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

describe("country page", () => {
  it("shows the country, its words and a link to each word page", () => {
    renderAt("/c/nz");

    const countryRegion = screen.getByRole("region", { name: "New Zealand" });
    expect(within(countryRegion).getByRole("link", { name: "Crate Day" })).toHaveAttribute(
      "href",
      "/w/crate-day",
    );
    expect(within(countryRegion).getByText(/crates of beer/i)).toBeInTheDocument();
    expect(within(countryRegion).getByText("5 words")).toBeInTheDocument();
  });

  it("shows the no-chart state for words without trend data", () => {
    renderAt("/c/nz");
    expect(screen.getAllByText("No Wikipedia article to chart — yet.").length).toBeGreaterThan(0);
  });

  it("switches country from the picker", async () => {
    const user = userEvent.setup();
    renderAt("/c/nz");

    await user.selectOptions(screen.getByLabelText("Your country"), "wales");

    expect(await screen.findByRole("heading", { name: "Wales" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "twpsyn" })).toBeInTheDocument();
  });

  it("switches country from the passport-stamp strip", async () => {
    const user = userEvent.setup();
    renderAt("/c/nz");

    await user.click(screen.getByRole("link", { name: /Bermuda/ }));

    expect(await screen.findByRole("heading", { name: "Bermuda" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "hamma" })).toBeInTheDocument();
  });
});

describe("word page", () => {
  it("renders the spotlight details and outbound links", () => {
    renderAt("/w/hamma");

    expect(screen.getByRole("heading", { name: "hamma" })).toBeInTheDocument();
    const article = screen.getByRole("article");
    expect(article).toHaveTextContent(/Bermudian English/);
    expect(screen.getByRole("link", { name: /Back to Bermuda/ })).toHaveAttribute(
      "href",
      "/c/bermuda",
    );
    expect(within(article).getByRole("link", { name: /OED entry/ })).toHaveAttribute(
      "href",
      "https://www.oed.com/search/dictionary/?scope=Entries&q=hamma",
    );
    expect(
      within(article)
        .getByRole("link", { name: /Google Trends/ })
        .getAttribute("href"),
    ).toContain("trends.google.com");
  });

  it("renders a not-found page for unknown words", () => {
    renderAt("/w/not-a-real-word");
    expect(screen.getByText(/hasn’t been coined yet/)).toBeInTheDocument();
  });
});

describe("home page", () => {
  it("offers Surprise me and lists places", () => {
    renderAt("/");
    expect(screen.getByRole("button", { name: /Surprise me/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "More places, more words" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /United States/ })).toBeInTheDocument();
  });
});
