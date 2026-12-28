import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stopPronunciation } from "./pronunciation-audio";
import { SpeakButton } from "./SpeakButton";

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = [];
  readonly src: string;
  readonly play = vi.fn(() => Promise.resolve());
  readonly pause = vi.fn();

  constructor(src: string) {
    super();
    this.src = src;
    FakeAudio.instances.push(this);
  }

  finish(): void {
    this.dispatchEvent(new Event("ended"));
  }

  fail(): void {
    this.dispatchEvent(new Event("error"));
  }
}

beforeEach(() => {
  FakeAudio.instances = [];
  vi.stubGlobal("Audio", FakeAudio);
});

afterEach(() => {
  stopPronunciation();
  vi.unstubAllGlobals();
});

describe("SpeakButton", () => {
  it("shows playback state and stops when clicked again", async () => {
    const user = userEvent.setup();
    render(
      <SpeakButton url="https://example.com/hamma-gb.mp3" word="hamma" accent="British English" />,
    );

    const playButton = screen.getByRole("button", {
      name: "Play British English pronunciation of hamma",
    });
    expect(playButton).toHaveAttribute("aria-pressed", "false");

    await user.click(playButton);

    const stopButton = screen.getByRole("button", {
      name: "Stop British English pronunciation of hamma",
    });
    expect(stopButton).toHaveAttribute("aria-pressed", "true");
    expect(FakeAudio.instances[0]?.play).toHaveBeenCalledOnce();

    await user.click(stopButton);

    expect(FakeAudio.instances[0]?.pause).toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Play British English pronunciation of hamma" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("clears the indicator when audio ends or fails", async () => {
    const user = userEvent.setup();
    render(<SpeakButton url="https://example.com/hamma-gb.mp3" word="hamma" accent="US English" />);

    const button = screen.getByRole("button", { name: "Play US English pronunciation of hamma" });
    await user.click(button);
    act(() => {
      FakeAudio.instances[0]?.finish();
    });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    act(() => {
      FakeAudio.instances[1]?.fail();
    });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("moves the indicator when another pronunciation starts", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SpeakButton url="https://example.com/a.mp3" word="hamma" accent="British English" />
        <SpeakButton url="https://example.com/b.mp3" word="hamma" accent="US English" />
      </>,
    );

    const british = screen.getByRole("button", {
      name: "Play British English pronunciation of hamma",
    });
    const us = screen.getByRole("button", { name: "Play US English pronunciation of hamma" });

    await user.click(british);
    expect(british).toHaveAttribute("aria-pressed", "true");

    await user.click(us);
    expect(british).toHaveAttribute("aria-pressed", "false");
    expect(us).toHaveAttribute("aria-pressed", "true");
    expect(FakeAudio.instances[0]?.pause).toHaveBeenCalled();
  });
});
