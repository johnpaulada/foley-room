import { describe, it, expect } from "vitest";
import { valueToAngle, angleToValue } from "./dialMath";

const MIN = 1, MAX = 11;            // workbench duration range
const START = -210, END = 30;

describe("dial geometry", () => {
  it("maps min value to the start angle", () => {
    expect(valueToAngle(MIN, MIN, MAX)).toBeCloseTo(START);
  });
  it("maps max value to the end angle", () => {
    expect(valueToAngle(MAX, MIN, MAX)).toBeCloseTo(END);
  });
  it("round-trips a mid value", () => {
    const a = valueToAngle(6, MIN, MAX);
    expect(angleToValue(a, MIN, MAX)).toBeCloseTo(6);
  });
  it("clamps and snaps to 0.5 from an angle", () => {
    expect(angleToValue(START - 999, MIN, MAX)).toBe(MIN);
    expect(angleToValue(END + 999, MIN, MAX)).toBe(MAX);
  });
});
