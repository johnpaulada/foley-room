import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TopBar } from "./TopBar";

describe("TopBar", () => {
  it("renders brand, tag, and engine status", () => {
    render(<TopBar />);
    expect(screen.getByText("Room")).toBeTruthy();
    expect(screen.getByText(/a sound effects bench/i)).toBeTruthy();
    expect(screen.getByText(/engine ready · sa3-small-sfx/i)).toBeTruthy();
  });
});
