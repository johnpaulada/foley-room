import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { PromptForm } from "./PromptForm";

describe("PromptForm", () => {
  it("submits prompt and params", () => {
    const onGenerate = vi.fn();
    render(<PromptForm onGenerate={onGenerate} busy={false} />);
    fireEvent.change(screen.getByLabelText(/prompt/i), {
      target: { value: "thunder" },
    });
    fireEvent.click(screen.getByRole("button", { name: /generate/i }));
    expect(onGenerate).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "thunder", num_variations: 1 })
    );
  });

  it("disables generate when busy", () => {
    render(<PromptForm onGenerate={vi.fn()} busy={true} />);
    expect(screen.getByRole("button", { name: /generating/i })).toBeDisabled();
  });

  it("trims whitespace from the prompt", () => {
    const onGenerate = vi.fn();
    render(<PromptForm onGenerate={onGenerate} busy={false} />);
    fireEvent.change(screen.getByLabelText(/prompt/i), {
      target: { value: "  thunder  " },
    });
    fireEvent.click(screen.getByRole("button", { name: /generate/i }));
    expect(onGenerate).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "thunder" })
    );
  });

  it("does not submit an empty prompt", () => {
    const onGenerate = vi.fn();
    render(<PromptForm onGenerate={onGenerate} busy={false} />);
    fireEvent.click(screen.getByRole("button", { name: /generate/i }));
    expect(onGenerate).not.toHaveBeenCalled();
  });
});
