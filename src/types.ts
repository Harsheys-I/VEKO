export type VekoPhase =
  | "offline"
  | "idle"
  | "hearing"
  | "listening"
  | "thinking"
  | "speaking"
  | "acting"
  | "awaiting_approval"
  | "stopped"
  | "error";

export type ListeningMode = "ambient" | "wakeword" | "push_to_talk" | "off";
export type AwarenessMode = "off" | "on_demand" | "periodic" | "continuous_local";
export type TtsEngine = "auto" | "piper" | "kokoro" | "f5" | "elevenlabs" | "browser";
export type ComputeProfile = "lite" | "balanced" | "quality" | "auto";

export interface VekoSettings {
  listeningMode: ListeningMode;
  wakePhrase: string;
  wakeModelName: string | null;
  wakewordThreshold: number;
  proactivity: number;
  ambientCooldownSeconds: number;
  awarenessMode: AwarenessMode;
  awarenessIntervalSeconds: number;
  cloudVisionFallback: boolean;
  retentionHours: number;
  memoryExpiryDays: number;
  retainRawAudio: boolean;
  retainScreenshots: boolean;
  ttsEngine: TtsEngine;
  ttsVoice: string;
  computeProfile: ComputeProfile;
  personalityProfile: string;
  personalityInstructions: string;
  humor: number;
  warmth: number;
  responseDetail: number;
  microphoneId: string;
  speakerId: string;
  cameraId: string;
  localAiUrl: string;
  localAiModel: string;
  cloudAiModel: string;
  cloudVisionModel: string;
  liveSttModel: string;
  speechMinimumSeconds: number;
  speechSilenceSeconds: number;
  speechMaximumSeconds: number;
}

export interface AudioDevice {
  id: string;
  name: string;
  inputs: number;
  outputs: number;
}

export interface AgentHealth {
  ok: boolean;
  version: string;
  platform: string;
  paired: boolean;
  phase: VekoPhase;
  capabilities: Record<string, boolean>;
  engines: {
    stt: string;
    tts: string;
    router: string;
    vision: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  at: number;
  source?: "typed" | "voice" | "ambient" | "system";
  actionId?: string;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  explanation: string;
  risk: string;
  action: Record<string, unknown>;
  expiresAt: number;
}

export interface MemoryItem {
  id: string;
  text: string;
  kind: "preference" | "fact" | "episode" | "task";
  createdAt: number;
  expiresAt: number | null;
  importance: number;
}

export interface ActivityEvent {
  id: string;
  name: string;
  level: "debug" | "info" | "warning" | "error";
  message: string;
  at: number;
  data?: Record<string, unknown>;
}

export interface ModelPartMap {
  eyes: string[];
  wheels: string[];
  motors: string[];
  screen: string[];
  body: string[];
}

export interface EnvironmentConfig {
  width: number;
  depth: number;
  wallHeight: number;
  wallColor: string;
  floorColor: string;
  showWalls: boolean;
}

export interface AgentEvent {
  type:
    | "phase"
    | "transcript.partial"
    | "transcript.final"
    | "message"
    | "approval"
    | "activity"
    | "settings"
    | "memory"
    | "speech.request"
    | "wakeword.detected";
  payload: Record<string, unknown>;
}
