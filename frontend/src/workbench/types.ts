import type { Clip } from "../types";

export interface ModState {
  mic: string | null;
  space: string | null;
  mood: string | null;
}

export interface Take {
  clip: Clip;          // backend record (id, prompt, duration, seed, audio_url, …)
  take: number;        // 1-based index within its generation batch
  peaks: number[];     // decoded amplitude peaks for drawing; [] until decoded
}

export interface LogEntry {
  prompt: string;
  duration: number;
  n: number;
  ts: number;
}

export interface SceneClip {
  id: string;
  take: number;
  peaks: number[];
  start: number;     // seconds
  duration: number;  // seconds
  lane: number;      // 0..2
}

export interface Region {
  start: number;     // 0..1 fraction
  end: number;       // 0..1 fraction
  active: boolean;
}
