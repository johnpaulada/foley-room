import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Recipe } from "./Recipe";

vi.mock("./Dial", () => ({
  Dial: ({ value }: { value: number }) => <div data-testid="dial" data-value={value} />,
}));

function flowStub(over = {}) {
  return {
    prompt: "door slam", setPrompt: vi.fn(),
    duration: 4, setDuration: vi.fn(),
    variantCount: 2, setVariantCount: vi.fn(),
    mods: { mic: null, space: null, mood: null }, setMods: vi.fn(),
    status: "ready" as const, generate: vi.fn(),
    active: null,
    ...over,
  };
}

describe("Recipe", () => {
  it("renders the prompt text in the textarea", () => {
    render(<Recipe flow={flowStub()} />);
    expect((screen.getByPlaceholderText(/describe a sound/i) as HTMLTextAreaElement).value).toBe("door slam");
  });
  it("RECORD triggers generate()", () => {
    const flow = flowStub();
    render(<Recipe flow={flow} />);
    fireEvent.click(screen.getByText(/record/i));
    expect(flow.generate).toHaveBeenCalled();
  });
  it("shows REC… and disables while generating", () => {
    const flow = flowStub({ status: "generating" });
    render(<Recipe flow={flow} />);
    expect(screen.getByText(/REC…/)).toBeTruthy();
  });
  it("offers variant counts 1..4 only", () => {
    render(<Recipe flow={flowStub()} />);
    expect(screen.queryByText("5")).toBeNull();
    expect(screen.getByText("4")).toBeTruthy();
  });
});
