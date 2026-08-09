import { create } from "zustand";
import { DEFAULT_ENVIRONMENT, DEFAULT_SETTINGS, EMPTY_PART_MAP } from "./defaults";
import type {
  ActivityEvent,
  AgentHealth,
  ApprovalRequest,
  ChatMessage,
  MemoryItem,
  ModelPartMap,
  VekoPhase,
  VekoSettings,
  EnvironmentConfig,
} from "../types";

interface VekoStore {
  phase: VekoPhase;
  health: AgentHealth | null;
  connected: boolean;
  pairingRequired: boolean;
  partialTranscript: string;
  messages: ChatMessage[];
  approvals: ApprovalRequest[];
  memories: MemoryItem[];
  activity: ActivityEvent[];
  settings: VekoSettings;
  activePanel: "conversation" | "memory" | "activity" | "settings" | "model" | "world";
  environment: "lab" | "real_room" | "custom";
  modelUrl: string | null;
  modelName: string;
  modelParts: string[];
  partMap: ModelPartMap;
  environmentConfig: EnvironmentConfig;
  setPhase: (phase: VekoPhase) => void;
  setHealth: (health: AgentHealth | null) => void;
  setConnected: (connected: boolean) => void;
  setPairingRequired: (required: boolean) => void;
  setPartialTranscript: (text: string) => void;
  addMessage: (message: ChatMessage) => void;
  setApprovals: (items: ApprovalRequest[]) => void;
  setMemories: (items: MemoryItem[]) => void;
  addActivity: (item: ActivityEvent) => void;
  setActivity: (items: ActivityEvent[]) => void;
  setSettings: (settings: VekoSettings) => void;
  setActivePanel: (panel: VekoStore["activePanel"]) => void;
  setEnvironment: (environment: VekoStore["environment"]) => void;
  setModel: (url: string | null, name?: string) => void;
  setModelParts: (parts: string[]) => void;
  setPartMap: (map: ModelPartMap) => void;
  setEnvironmentConfig: (config: EnvironmentConfig) => void;
}

export const useVekoStore = create<VekoStore>((set) => ({
  phase: "offline",
  health: null,
  connected: false,
  pairingRequired: false,
  partialTranscript: "",
  messages: [
    {
      id: "welcome",
      role: "assistant",
      text: "I’m here. Start the local VEKO Agent to enable continuous voice and computer control.",
      at: Date.now(),
      source: "system",
    },
  ],
  approvals: [],
  memories: [],
  activity: [],
  settings: DEFAULT_SETTINGS,
  activePanel: "conversation",
  environment: "lab",
  modelUrl: null,
  modelName: "VEKO Prototype",
  modelParts: [],
  partMap: EMPTY_PART_MAP,
  environmentConfig: (() => {
    if (typeof localStorage === "undefined") return DEFAULT_ENVIRONMENT;
    try { return { ...DEFAULT_ENVIRONMENT, ...JSON.parse(localStorage.getItem("veko.environment") || "{}") }; }
    catch { return DEFAULT_ENVIRONMENT; }
  })(),
  setPhase: (phase) => set({ phase }),
  setHealth: (health) => set({ health }),
  setConnected: (connected) => set({ connected }),
  setPairingRequired: (pairingRequired) => set({ pairingRequired }),
  setPartialTranscript: (partialTranscript) => set({ partialTranscript }),
  addMessage: (message) => set((state) => {
    const duplicate = state.messages.some((item) =>
      item.role === message.role && item.text === message.text && Math.abs(item.at - message.at) < 2500,
    );
    return duplicate ? state : { messages: [...state.messages.slice(-99), message] };
  }),
  setApprovals: (approvals) => set({ approvals }),
  setMemories: (memories) => set({ memories }),
  addActivity: (item) => set((state) => ({ activity: [item, ...state.activity].slice(0, 300) })),
  setActivity: (activity) => set({ activity }),
  setSettings: (settings) => set({ settings }),
  setActivePanel: (activePanel) => set({ activePanel }),
  setEnvironment: (environment) => set({ environment }),
  setModel: (modelUrl, modelName = "VEKO model") => set({ modelUrl, modelName }),
  setModelParts: (modelParts) => set({ modelParts }),
  setPartMap: (partMap) => set({ partMap }),
  setEnvironmentConfig: (environmentConfig) => {
    if (typeof localStorage !== "undefined") localStorage.setItem("veko.environment", JSON.stringify(environmentConfig));
    set({ environmentConfig });
  },
}));
