import { describe, expect, it } from "vitest";

import { parseOedPronunciation } from "./parse-oed-pronunciation";

const HAMMA_BLOCK = `<section id="factsheet-pronunciation">
  <h3>How is the noun <i>hamma</i> pronounced?</h3>
  <div class="pronunciation-group"><div class="regional-pronunciation-set">
    <div class="regional-pronunciation">
      <h4>British English</h4>
      <div class="pronunciation-item">
        <div class="pronunciation-ipa"> /ˈhamə/ </div>
        <div class="pronunciation-respelling">HAM-uh</div>
        <div class="pronunciation-audio"><button data-src-mp3="https://example.com/hamma_gb.mp3"></button></div>
      </div>
    </div>
    <div class="regional-pronunciation">
      <h4>Bermudian English</h4>
      <div class="pronunciation-item">
        <div class="pronunciation-ipa"> /ˈhæmə/ </div>
      </div>
    </div>
  </div></div>
</section>`;

describe("parseOedPronunciation", () => {
  it("reads the headword and every accent variant", () => {
    expect(parseOedPronunciation(HAMMA_BLOCK)).toEqual({
      headingWord: "hamma",
      accents: [
        {
          accent: "British English",
          ipa: "/ˈhamə/",
          respelling: "HAM-uh",
          audioUrl: "https://example.com/hamma_gb.mp3",
        },
        { accent: "Bermudian English", ipa: "/ˈhæmə/" },
      ],
    });
  });

  it("returns an empty result when the page has no pronunciation block", () => {
    expect(parseOedPronunciation("<main><p>peanut punch, n.</p></main>")).toEqual({
      headingWord: null,
      accents: [],
    });
  });

  it("reads a headword without a respelling (lemma pronunciation only)", () => {
    const html = `<section id="factsheet-pronunciation">
      <h3>How is the verb <i>cut</i> pronounced?</h3>
      <div class="regional-pronunciation"><h4>British English</h4>
        <div class="pronunciation-ipa"> /kʌt/ </div></div>
    </section>`;
    expect(parseOedPronunciation(html)).toEqual({
      headingWord: "cut",
      accents: [{ accent: "British English", ipa: "/kʌt/" }],
    });
  });

  it("ignores accent blocks that lack an IPA transcription", () => {
    const html = `<section id="factsheet-pronunciation">
      <h3>How is the noun <i>thing</i> pronounced?</h3>
      <div class="regional-pronunciation"><h4>British English</h4><div class="pronunciation-ipa"> /θɪŋ/ </div></div>
      <div class="regional-pronunciation"><h4>Broken</h4></div>
    </section>`;
    const parsed = parseOedPronunciation(html);
    expect(parsed.accents).toHaveLength(1);
    expect(parsed.accents[0]?.accent).toBe("British English");
  });
});
