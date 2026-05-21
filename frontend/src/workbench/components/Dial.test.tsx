import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Dial } from "./Dial";

describe("Dial", () => {
  it("shows the current value with a trailing ″", () => {
    render(<Dial value={6} onChange={() => {}} />);
    expect(screen.getByText("6.0″")).toBeTruthy();
  });
  it("renders within a 1..11 range (max tick label present)", () => {
    const { container } = render(<Dial value={4} onChange={() => {}} />);
    const labels = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(labels).toContain("11");
  });
});
