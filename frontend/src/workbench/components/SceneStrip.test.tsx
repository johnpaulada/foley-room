import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SceneStrip } from "./SceneStrip";
import type { SceneClip } from "../types";

const clip: SceneClip = { id: "c1", take: 1, peaks: [0.3], start: 0, duration: 4, lane: 0 };

function setup(over = {}) {
  const props = {
    clips: [clip] as SceneClip[], setClips: vi.fn(),
    sceneDur: 8, playhead: 0, setPlayhead: vi.fn(),
    playing: false, setPlaying: vi.fn(),
    exportOpen: false, setExportOpen: vi.fn(),
    ...over,
  };
  render(<SceneStrip {...props} />);
  return props;
}

describe("SceneStrip", () => {
  it("summarizes clip + layer counts", () => {
    setup();
    expect(screen.getByText(/1 clip across 3 layers/i)).toBeTruthy();
  });
  it("deletes a clip via its × button", () => {
    const p = setup();
    fireEvent.click(screen.getByText("×"));
    expect(p.setClips).toHaveBeenCalled();
  });
  it("opens the (inert) export menu", () => {
    const p = setup();
    fireEvent.click(screen.getByText(/print scene/i));
    expect(p.setExportOpen).toHaveBeenCalled();
  });
  it("shows the empty hint with no clips", () => {
    setup({ clips: [] });
    expect(screen.getByText(/add takes from the corkboard/i)).toBeTruthy();
  });
});
