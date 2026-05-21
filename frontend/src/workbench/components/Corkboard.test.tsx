import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Corkboard } from "./Corkboard";
import type { Take } from "../types";

const mk = (id: string, take: number): Take => ({
  clip: { id, prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed: take,
          created_at: 0, audio_url: `/api/clips/${id}/audio` },
  take, peaks: [0.3],
});

describe("Corkboard", () => {
  it("lists every take, pinned ones first", () => {
    render(
      <Corkboard
        takes={[mk("a", 1), mk("b", 2), mk("c", 3)]}
        activeId="a" pinned={new Set(["c"])} takeTags={{}}
        setActiveId={vi.fn()} setPinned={vi.fn()} setTakeTags={vi.fn()} onAddToScene={vi.fn()}
      />,
    );
    const labels = screen.getAllByText(/^Take \d\d$/).map((n) => n.textContent);
    expect(labels[0]).toBe("Take 03"); // pinned floats up
  });
  it("renders nothing-yet hint with no takes", () => {
    render(
      <Corkboard takes={[]} activeId={null} pinned={new Set()} takeTags={{}}
        setActiveId={vi.fn()} setPinned={vi.fn()} setTakeTags={vi.fn()} onAddToScene={vi.fn()} />,
    );
    expect(screen.getByText(/no takes yet/i)).toBeTruthy();
  });
});
