import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { TrendChart } from "./TrendChart";

it("shows exact monthly counts on hover and lets the keyboard browse them", async () => {
  const user = userEvent.setup();
  render(
    <TrendChart
      color="#453886"
      series={{
        source: "wiktionary-pageviews",
        title: "test entry",
        year: 2026,
        fetchedAt: "2026-12-28",
        points: [
          { month: 10, views: 1234 },
          { month: 11, views: 1 },
        ],
      }}
    />,
  );

  const chart = screen.getByRole("button", { name: /inspect monthly pageviews/i });
  vi.spyOn(chart, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 0, 260, 58));
  await user.pointer({ target: chart, coords: { clientX: 260, clientY: 20 } });
  expect(screen.getByRole("tooltip")).toHaveTextContent("November 2026 · 1 view");
  expect(screen.getByRole("tooltip")).toHaveTextContent("Worldwide · whole page");

  await user.unhover(chart);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

  await user.tab();
  expect(chart).toHaveFocus();
  expect(screen.getByRole("tooltip")).toHaveTextContent("October 2026 · 1,234 views");
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("tooltip")).toHaveTextContent("November 2026 · 1 view");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});
