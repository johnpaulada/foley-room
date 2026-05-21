import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ClipLibrary } from "./ClipLibrary";
import type { Clip } from "../types";

const clip: Clip = {
  id: "1",
  prompt: "rain on tin roof",
  duration: 7,
  steps: 8,
  cfg_scale: 1,
  seed: 42,
  created_at: 1716200000,
  audio_url: "/api/clips/1/audio",
};

describe("ClipLibrary", () => {
  it("shows empty state when no clips", () => {
    render(<ClipLibrary clips={[]} onDelete={vi.fn()} />);
    expect(screen.getByText(/no sound effects yet/i)).toBeInTheDocument();
  });

  it("renders a clip's prompt and audio player", () => {
    render(<ClipLibrary clips={[clip]} onDelete={vi.fn()} />);
    expect(screen.getByText("rain on tin roof")).toBeInTheDocument();
    expect(screen.getByTestId("audio-1")).toHaveAttribute(
      "src",
      "/api/clips/1/audio"
    );
  });

  it("calls onDelete when delete clicked", () => {
    const onDelete = vi.fn();
    render(<ClipLibrary clips={[clip]} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith("1");
  });
});
