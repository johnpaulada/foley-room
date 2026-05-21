import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { WaveCard } from "./WaveCard";
import type { Take } from "../types";

const active: Take = {
  clip: { id: "a", prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed: 0xabcdef,
          created_at: 0, audio_url: "/api/clips/a/audio" },
  take: 3, peaks: [0.1, 0.5, 0.9],
};

describe("WaveCard", () => {
  it("labels the active take in NOW HEARING", () => {
    render(<WaveCard active={active} region={null} setRegion={vi.fn()} duration={4} />);
    expect(screen.getByText(/NOW HEARING/i)).toBeTruthy();
    expect(screen.getByText("take 03")).toBeTruthy();
  });
  it("renders the inpaint chip as a disabled, coming-soon control when a region is active", () => {
    render(<WaveCard active={active} region={{ start: 0.2, end: 0.6, active: true }} setRegion={vi.fn()} duration={4} />);
    expect(screen.getByText(/regenerate region/i)).toBeTruthy();
    expect(screen.getByTitle(/coming soon/i)).toBeTruthy();
  });
  it("shows an empty hint when there is no active take", () => {
    render(<WaveCard active={null} region={null} setRegion={vi.fn()} duration={4} />);
    expect(screen.getByText(/nothing recorded yet/i)).toBeTruthy();
  });
});
