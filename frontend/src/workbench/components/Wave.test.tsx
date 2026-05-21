import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Wave, Mini } from "./Wave";

describe("Wave", () => {
  it("renders an svg path when given peaks", () => {
    const { container } = render(<Wave peaks={[0.1, 0.5, 0.9, 0.3]} />);
    expect(container.querySelector("svg.foley-wave-svg path")).toBeTruthy();
  });
  it("renders nothing for empty peaks", () => {
    const { container } = render(<Wave peaks={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Mini", () => {
  it("renders a stroked svg for peaks", () => {
    const { container } = render(<Mini peaks={[0.2, 0.8]} />);
    expect(container.querySelector("svg path")).toBeTruthy();
  });
});
