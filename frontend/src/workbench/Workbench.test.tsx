import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Workbench } from "./Workbench";
import * as api from "../api";
import type { Clip } from "../types";

const clip = (id: string): Clip => ({
  id, prompt: "door slam", duration: 4, steps: 8, cfg_scale: 1, seed: 7,
  created_at: Date.now(), audio_url: `/api/clips/${id}/audio`,
});

beforeEach(() => vi.restoreAllMocks());

describe("Workbench", () => {
  it("generates takes and shows them on the corkboard", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a"), clip("b")]);
    render(<Workbench />);
    fireEvent.click(screen.getByRole("button", { name: /record/i }));
    await waitFor(() => expect(screen.getByText("Take 01")).toBeTruthy());
    expect(screen.getByText("Take 02")).toBeTruthy();
  });

  it("applies a preset prompt from the catalog", () => {
    render(<Workbench />);
    fireEvent.click(screen.getByText(/distant thunder rolling over wet asphalt/i));
    expect((screen.getByPlaceholderText(/describe a sound/i) as HTMLTextAreaElement).value)
      .toBe("distant thunder rolling over wet asphalt");
  });

  it("switches the right rail to the logbook", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a")]);
    render(<Workbench />);
    fireEvent.click(screen.getByRole("button", { name: /record/i }));
    await waitFor(() => expect(screen.getByText("Take 01")).toBeTruthy());
    fireEvent.click(screen.getByText(/· logbook ·/i));
    expect(screen.getByText(/Logbook/)).toBeTruthy();
  });
});
