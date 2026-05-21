import { describe, it, expect } from "vitest";
import { fmtTime, applyModifiers, peaksFromChannel } from "./waveform";

describe("fmtTime", () => {
  it("formats seconds as m:ss.s", () => {
    expect(fmtTime(0)).toBe("0:00.0");
    expect(fmtTime(3.4)).toBe("0:03.4");
    expect(fmtTime(75)).toBe("1:15.0");
  });
  it("handles non-finite", () => {
    expect(fmtTime(NaN)).toBe("0:00.0");
  });
});

describe("applyModifiers", () => {
  it("appends selected modifier phrases to the prompt", () => {
    const out = applyModifiers("door slam", { mic: "close", space: "dry", mood: "urgent" });
    expect(out).toBe("door slam · close mic · dry · urgent");
  });
  it("ignores null/empty selections", () => {
    expect(applyModifiers("rain", { mic: null, space: null, mood: null })).toBe("rain");
    expect(applyModifiers("rain", { mic: "distant", space: null, mood: null })).toBe("rain · distant mic");
  });
});

describe("peaksFromChannel", () => {
  it("downsamples to the requested bucket count of absolute peaks", () => {
    const data = new Float32Array([0, 0.5, -1, 0.2, 0.9, -0.3, 0.1, 0.4]);
    const peaks = peaksFromChannel(data, 4);
    expect(peaks).toHaveLength(4);
    expect(peaks[0]).toBeCloseTo(0.5);
    expect(peaks[1]).toBeCloseTo(1);
    expect(peaks[2]).toBeCloseTo(0.9);
    expect(peaks[3]).toBeCloseTo(0.4);
  });
  it("returns zeros for empty input", () => {
    expect(peaksFromChannel(new Float32Array([]), 3)).toEqual([0, 0, 0]);
  });
});
