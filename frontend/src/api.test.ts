import { describe, it, expect, vi, beforeEach } from "vitest";
import { listClips, generate, deleteClip, getHealth } from "./api";

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("api", () => {
  it("listClips fetches /api/clips", async () => {
    const fake = [{ id: "1", prompt: "rain", audio_url: "/api/clips/1/audio" }];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => fake })
    );
    const clips = await listClips();
    expect(clips).toEqual(fake);
    expect(fetch).toHaveBeenCalledWith("/api/clips");
  });

  it("generate posts params", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => [] })
    );
    await generate({
      prompt: "rain",
      duration: 7,
      steps: 8,
      cfg_scale: 1,
      num_variations: 1,
    });
    const [url, opts] = (fetch as any).mock.calls[0];
    expect(url).toBe("/api/generate");
    expect(opts.method).toBe("POST");
    expect(opts.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(opts.body)).toEqual({
      prompt: "rain",
      duration: 7,
      steps: 8,
      cfg_scale: 1,
      num_variations: 1,
    });
  });

  it("generate throws with server detail on error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ detail: "set HF_TOKEN" }),
      })
    );
    await expect(
      generate({ prompt: "x", duration: 7, steps: 8, cfg_scale: 1, num_variations: 1 })
    ).rejects.toThrow("set HF_TOKEN");
  });

  it("deleteClip calls DELETE", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    await deleteClip("abc");
    expect(fetch).toHaveBeenCalledWith("/api/clips/abc", { method: "DELETE" });
  });

  it("getHealth fetches /api/health", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ model_ready: true }) })
    );
    const health = await getHealth();
    expect(health).toEqual({ model_ready: true });
    expect(fetch).toHaveBeenCalledWith("/api/health");
  });
});
