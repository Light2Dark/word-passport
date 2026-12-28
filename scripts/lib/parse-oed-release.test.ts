import { describe, expect, it } from "vitest";

import { parseOedReleasePage } from "./parse-oed-release";

const TITLE_PARAGRAPH =
  "<p><strong>Full list of World English additions and revisions in the <em>OED </em>March 2026 update</strong></p>";

describe("parseOedReleasePage", () => {
  it("handles varieties and entries that share a paragraph (September layout)", () => {
    const html = `<h2>Full list of World English additions and revisions in the OED September 2026 update</h2>
      <p> Bermudian English <br><a href="https://www.oed.com/dictionary/bimpert_n?tab=factsheet#1">bimpert, n.</a><br><a href="https://www.oed.com/dictionary/hamma_n">hamma, n.</a></p>
      <p> Caribbean English <br><a href="https://www.oed.com/dictionary/douen_n">douen, n.</a></p>
      <p>Danica Salazar, OED Executive Editor</p>
      <p>Ignored after the byline.</p>`;

    const groups = parseOedReleasePage(html);

    expect(groups.map((group) => group.varietyLabel)).toEqual([
      "Bermudian English",
      "Caribbean English",
    ]);
    expect(groups[0]?.entries).toEqual([
      {
        headword: "bimpert",
        label: "bimpert, n.",
        url: "https://www.oed.com/dictionary/bimpert_n?tab=factsheet#1",
      },
      expect.objectContaining({ headword: "hamma" }),
    ]);
  });

  it("handles varieties in their own paragraph and descriptors outside the link (June layout)", () => {
    const html = `<h3>Full list of World English additions and revisions in the OED June 2026 update</h3>
      <p>Australian English</p>
      <p><a href="https://www.oed.com/dictionary/branch-stacking_n">branch stacking</a>, n. in branch, n. <br><a href="https://www.oed.com/dictionary/donkey-vote_n">donkey vote,</a> n.</p>
      <h2>New Words in the OED June 2026 update</h2>
      <p><a href="https://www.oed.com/dictionary/ignored_n">ignored, n.</a></p>`;

    const groups = parseOedReleasePage(html);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.entries.map((entry) => entry.headword)).toEqual([
      "branch stacking",
      "donkey vote",
    ]);
    expect(groups[0]?.entries[0]?.label).toBe("branch stacking, n. in branch, n.");
    expect(groups[0]?.entries[1]?.label).toBe("donkey vote, n.");
  });

  it("reads the list title from a strong element inside a paragraph (March layout)", () => {
    const html = `${TITLE_PARAGRAPH}
      <p>Hong Kong English</p>
      <p><a href="https://www.oed.com/dictionary/dan-tat_n">dan tat, n.</a></p>`;

    const groups = parseOedReleasePage(html);

    expect(groups[0]?.entries[0]?.headword).toBe("dan tat");
  });

  it("keeps section markers separate from variety names", () => {
    const html = `<h2>Full list of World English additions and revisions</h2>
      <p>Philippine English</p><p>New words</p>
      <p><a href="https://www.oed.com/dictionary/bunso_n">bunso, n.</a></p><p>Revised entries</p>
      <p><a href="https://www.oed.com/dictionary/ate_n">ate, n.</a></p>
      <p>South African English</p>
      <p><a href="https://www.oed.com/dictionary/bliksem_n">bliksem, n., int., and adj.</a></p>`;

    const groups = parseOedReleasePage(html);

    expect(groups.map((group) => group.varietyLabel)).toEqual([
      "Philippine English",
      "South African English",
    ]);
    expect(groups[0]?.entries.map((entry) => entry.headword)).toEqual(["bunso", "ate"]);
    expect(groups[1]?.entries[0]?.headword).toBe("bliksem");
  });

  it("keeps parenthetical commas inside a headword", () => {
    const html = `<h2>Full list of World English additions and revisions</h2>
      <p>Bermudian English<br><a href="https://www.oed.com/dictionary/cut_v">to cut someone’s tail (also arse, backside, behind), phrase in cut, v.</a></p>`;

    const entry = parseOedReleasePage(html)[0]?.entries[0];

    expect(entry).toMatchObject({
      headword: "to cut someone’s tail (also arse, backside, behind)",
    });
  });
});
