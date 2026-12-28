import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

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

    const countryRegion = screen.getByRole("region", { name: "New Zealand English" });
    expect(within(countryRegion).getByRole("link", { name: "Crate Day" })).toHaveAttribute(
      "href",
      "/w/crate-day",
    );
    expect(within(countryRegion).getByText(/crates of beer/i)).toBeInTheDocument();
    expect(within(countryRegion).queryByText(/words? from the/)).not.toBeInTheDocument();
  });

  it("offers the Google Trends link on a word page without chart data", () => {
    renderAt("/w/drop-drill");
    expect(screen.queryByText("No trend data available.")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /compare on google trends/i })).toBeInTheDocument();
  });

  it("shows the chart for the mapped Wiktionary entry", () => {
    renderAt("/c/nz");
    expect(
      screen.getByRole("img", { name: "Wiktionary pageviews for Crate Day by month, 2026" }),
    ).toBeInTheDocument();
  });

  it("labels a Wikipedia fallback with the article whose views it shows", () => {
    renderAt("/w/assam-laksa");
    expect(
      screen.getByRole("img", { name: "Wikipedia pageviews for Laksa by month, 2026" }),
    ).toBeInTheDocument();
  });

  it("switches country from the picker", async () => {
    const user = userEvent.setup();
    renderAt("/c/nz");

    await user.selectOptions(screen.getByRole("combobox", { name: "Country" }), "wales");

    expect(await screen.findByRole("heading", { name: "Welsh English" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "twpsyn" })).toBeInTheDocument();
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
      "https://www.oed.com/dictionary/hamma_n?tab=meaning_and_use&tl=true#1648986500",
    );
    expect(
      within(article)
        .getByRole("link", { name: /Google Trends/ })
        .getAttribute("href"),
    ).toContain("trends.google.com");
    expect(within(article).getAllByText("/ˈhamə/").length).toBeGreaterThan(0);
    expect(
      within(article).getByRole("button", {
        name: "Play Bermudian English pronunciation of hamma",
      }),
    ).toBeInTheDocument();
  });

  it("shows one card per spelling when noun and verb share a word", () => {
    renderAt("/c/malaysia-singapore");
    expect(screen.getAllByRole("link", { name: "agak-agak" })).toHaveLength(1);
  });

  it("links both OED entries from a merged noun/verb word page", () => {
    renderAt("/w/agak-agak");
    const article = screen.getByRole("article");
    expect(article).toHaveTextContent(/noun & verb/);
    expect(within(article).getByRole("link", { name: /OED entry/ })).toHaveAttribute(
      "href",
      expect.stringContaining("agak-agak_n"),
    );
    expect(within(article).getByRole("link", { name: /OED verb entry/ })).toHaveAttribute(
      "href",
      expect.stringContaining("agak-agak_v"),
    );
  });

  it("renders a not-found page for unknown words", () => {
    renderAt("/w/not-a-real-word");
    expect(screen.getByText(/hasn’t been coined yet/)).toBeInTheDocument();
  });
});

describe("surprise stamp", () => {
  it("cancels a pending stamp when the visitor switches places", () => {
    vi.useFakeTimers();
    try {
      renderAt("/c/nz");
      const [stamp] = screen.getAllByRole("button", { name: /Surprise me — stamp/ });
      if (!stamp) throw new Error("Missing Surprise me button");

      fireEvent.click(stamp);
      expect(stamp).toBeDisabled();
      fireEvent.change(screen.getByRole("combobox", { name: "Country" }), {
        target: { value: "wales" },
      });
      act(() => {
        vi.advanceTimersByTime(1200);
      });

      expect(screen.getByRole("heading", { name: "Welsh English" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("stamps a word from another place, reveals the imprint and navigates there", async () => {
    const user = userEvent.setup();
    renderAt("/c/nz");

    const stamp = screen.getAllByRole("button", { name: /Surprise me — stamp/ })[0];
    expect(stamp).toBeDefined();
    if (!stamp) {
      return;
    }

    await user.click(stamp);

    expect(await screen.findByText(/^Stamped: .+, /)).toBeInTheDocument();
    const destination = await screen.findByRole("link", { name: /^Back to / }, { timeout: 3000 });
    expect(destination.getAttribute("href")).toMatch(/^\/c\/(?!nz$)/);
  }, 8000);
});

describe("home page", () => {
  it("offers the picker and Surprise me", () => {
    renderAt("/");
    expect(screen.getAllByRole("button", { name: /Surprise me — stamp/ })).toHaveLength(2);
    expect(screen.getByRole("combobox", { name: "Country" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "More places, more words" }),
    ).not.toBeInTheDocument();
  });
});
