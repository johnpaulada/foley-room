import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Logbook } from "./Logbook";

describe("Logbook", () => {
  it("renders entries and recalls on click", () => {
    const onRecall = vi.fn();
    render(<Logbook entries={[{ prompt: "rain on tin roof", duration: 6, n: 3, ts: Date.now() }]} onRecall={onRecall} />);
    fireEvent.click(screen.getByText(/rain on tin roof/));
    expect(onRecall).toHaveBeenCalledWith(expect.objectContaining({ prompt: "rain on tin roof", duration: 6 }));
  });
  it("shows the empty state", () => {
    render(<Logbook entries={[]} onRecall={vi.fn()} />);
    expect(screen.getByText(/nothing recorded yet today/i)).toBeTruthy();
  });
});
