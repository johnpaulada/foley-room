import type { Clip, GenerateParams } from "./types";

async function detail(resp: Response): Promise<string> {
  try {
    const body = await resp.json();
    return body.detail ?? `Request failed (${resp.status})`;
  } catch {
    return `Request failed (${resp.status})`;
  }
}

export async function listClips(): Promise<Clip[]> {
  const resp = await fetch("/api/clips");
  if (!resp.ok) throw new Error(await detail(resp));
  return resp.json();
}

export async function generate(params: GenerateParams): Promise<Clip[]> {
  const resp = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) throw new Error(await detail(resp));
  return resp.json();
}

export async function deleteClip(id: string): Promise<void> {
  const resp = await fetch(`/api/clips/${id}`, { method: "DELETE" });
  if (!resp.ok) throw new Error(await detail(resp));
}

export async function getHealth(): Promise<{ model_ready: boolean }> {
  const resp = await fetch("/api/health");
  if (!resp.ok) throw new Error(await detail(resp));
  return resp.json();
}
