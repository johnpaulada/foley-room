import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TakeCard } from "./TakeCard";
import type { Take } from "../types";

const take: Take = {
  clip: { id: "a", prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed: 123,
          created_at: 0, audio_url: "/api/clips/a/audio" },
  take: 1, peaks: [0.2, 0.6, 0.4],
};

function setup(over: Partial<React.ComponentProps<typeof TakeCard>> = {}) {
  const props = {
    take, isActive: false, isPinned: false, tags: [] as string[],
    onSelect: vi.fn(), onPin: vi.fn(), onAddToScene: vi.fn(),
    onAddTag: vi.fn(), onRemoveTag: vi.fn(),
    ...over,
  };
  render(<TakeCard {...props} />);
  return props;
}

describe("TakeCard", () => {
  it("shows the take label and duration", () => {
    setup();
    expect(screen.getByText("Take 01")).toBeTruthy();
    expect(screen.getByText(/4\.0s/)).toBeTruthy();
  });
  it("toggles pin via the ☆ button", () => {
    const p = setup();
    fireEvent.click(screen.getByTitle("pin"));
    expect(p.onPin).toHaveBeenCalled();
  });
  it("adds a tag on Enter", () => {
    const p = setup();
    fireEvent.click(screen.getByText("+ tag"));
    const input = screen.getByPlaceholderText("tag…");
    fireEvent.change(input, { target: { value: "#wide" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(p.onAddTag).toHaveBeenCalledWith("wide");
  });
  it("removes a tag when its pill is clicked", () => {
    const p = setup({ tags: ["wide"] });
    fireEvent.click(screen.getByText("#wide"));
    expect(p.onRemoveTag).toHaveBeenCalledWith("wide");
  });
});
