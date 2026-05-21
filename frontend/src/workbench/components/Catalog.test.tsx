import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Catalog } from "./Catalog";

describe("Catalog", () => {
  it("filters cards by the search box", () => {
    render(<Catalog search="" setSearch={() => {}} applyPreset={() => {}} activePresetId={null} />);
    expect(screen.getByPlaceholderText(/rummage through the drawer/i)).toBeTruthy();
    expect(screen.getByText(/distant thunder rolling over wet asphalt/i)).toBeTruthy();
  });
  it("calls applyPreset with the clicked item", () => {
    const applyPreset = vi.fn();
    render(<Catalog search="" setSearch={() => {}} applyPreset={applyPreset} activePresetId={null} />);
    fireEvent.click(screen.getByText(/distant thunder rolling over wet asphalt/i));
    expect(applyPreset).toHaveBeenCalledWith(
      expect.objectContaining({ text: "distant thunder rolling over wet asphalt", dur: 8 }),
      expect.any(String),
    );
  });
});
