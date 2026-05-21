export interface Clip {
  id: string;
  prompt: string;
  duration: number;
  steps: number;
  cfg_scale: number;
  seed: number;
  created_at: number;
  audio_url: string;
}

export interface GenerateParams {
  prompt: string;
  duration: number;
  steps: number;
  cfg_scale: number;
  num_variations: number;
}
