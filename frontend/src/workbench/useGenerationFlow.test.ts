import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useGenerationFlow } from "./useGenerationFlow";
import * as api from "../api";
import type { Clip } from "../types";

vi.mock("./waveform", async (orig) => ({
  ...(await orig<typeof import("./waveform")>()),
  decodeClipPeaks: vi.fn().mockResolvedValue([0.1, 0.2, 0.3]),
}));

function clip(id: string, seed: number): Clip {
  return { id, prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed,
           created_at: Date.now(), audio_url: `/api/clips/${id}/audio` };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("useGenerationFlow", () => {
  it("maps controls to the backend request and builds takes", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 11), clip("b", 22)]);
    const { result } = renderHook(() => useGenerationFlow("door slam", 4, 2));

    await act(async () => { await result.current.generate(); });

    expect(api.generate).toHaveBeenCalledWith({
      prompt: "door slam", duration: 4, steps: 8, cfg_scale: 1, num_variations: 2,
    });
    await waitFor(() => expect(result.current.takes).toHaveLength(2));
    expect(result.current.takes[0].take).toBe(1);
    expect(result.current.takes[1].take).toBe(2);
    expect(result.current.activeId).toBe("a");
    expect(result.current.status).toBe("ready");
  });

  it("appends modifiers to the prompt when provided", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 1)]);
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    act(() => result.current.setMods({ mic: "distant", space: null, mood: "serene" }));
    await act(async () => { await result.current.generate(); });
    expect(api.generate).toHaveBeenCalledWith(expect.objectContaining({
      prompt: "rain · distant mic · serene",
    }));
  });

  it("records a logbook entry per generation", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 1)]);
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    await act(async () => { await result.current.generate(); });
    expect(result.current.history[0]).toMatchObject({ prompt: "rain", duration: 5, n: 1 });
  });

  it("decodes peaks into the takes in the background", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 1)]);
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    await act(async () => { await result.current.generate(); });
    await waitFor(() => expect(result.current.takes[0].peaks).toEqual([0.1, 0.2, 0.3]));
  });

  it("surfaces errors and resets status", async () => {
    vi.spyOn(api, "generate").mockRejectedValue(new Error("503 model loading"));
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    await act(async () => { await result.current.generate(); });
    expect(result.current.error).toMatch(/model loading/);
    expect(result.current.status).toBe("ready");
  });
});
