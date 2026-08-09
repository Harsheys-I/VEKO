import type { EnvironmentConfig, ModelPartMap, VekoSettings } from "../types";

export const DEFAULT_SETTINGS: VekoSettings = {
  listeningMode: "ambient",
  wakePhrase: "VEKO",
  wakeModelName: null,
  wakewordThreshold: 0.5,
  proactivity: 0.42,
  ambientCooldownSeconds: 90,
  awarenessMode: "on_demand",
  awarenessIntervalSeconds: 30,
  cloudVisionFallback: false,
  retentionHours: 24,
  memoryExpiryDays: 180,
  retainRawAudio: false,
  retainScreenshots: false,
  ttsEngine: "auto",
  ttsVoice: "af_heart",
  computeProfile: "auto",
  personalityProfile: "eko",
  personalityInstructions: "Warm, observant, concise, lightly witty, and never intrusive.",
  humor: 0.45,
  warmth: 0.7,
  responseDetail: 0.35,
  microphoneId: "default",
  speakerId: "default",
  cameraId: "default",
  localAiUrl: "http://127.0.0.1:11434/v1",
  localAiModel: "qwen3:1.7b",
  cloudAiModel: "llama-3.3-70b-versatile",
  cloudVisionModel: "meta-llama/llama-4-scout-17b-16e-instruct",
  liveSttModel: "small.en",
  speechMinimumSeconds: 0.7,
  speechSilenceSeconds: 0.7,
  speechMaximumSeconds: 24,
};

export const EMPTY_PART_MAP: ModelPartMap = {
  eyes: [],
  wheels: [],
  motors: [],
  screen: [],
  body: [],
};

export const DEFAULT_ENVIRONMENT: EnvironmentConfig = {
  width: 8,
  depth: 8,
  wallHeight: 3,
  wallColor: "#123342",
  floorColor: "#07151d",
  showWalls: false,
};

export const RISK_LABELS: Record<string, string> = {
  purchase: "Purchase or payment",
  send: "External communication",
  delete: "Delete or overwrite",
  install: "Software installation",
  administrator: "Administrator access",
  credentials: "Credentials",
  unsaved_work: "Unsaved work",
  system_settings: "System settings",
};
