import type {
  ActivityEvent,
  AgentEvent,
  AgentHealth,
  ApprovalRequest,
  MemoryItem,
  VekoSettings,
  AudioDevice,
} from "../types";

export class AgentError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload?: Record<string, unknown>,
  ) {
    super(message);
  }
}

const DEFAULT_BASE = import.meta.env.VITE_VEKO_AGENT_URL || "http://127.0.0.1:43821";

export class AgentClient {
  private token: string | null = typeof sessionStorage === "undefined" ? null : sessionStorage.getItem("veko.session");
  private source: EventSource | null = null;
  readonly baseUrl: string;

  constructor(baseUrl = DEFAULT_BASE) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        ...init.headers,
      },
    });
    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      throw new AgentError(String(payload.detail || payload.error || response.statusText), response.status, payload);
    }
    return payload as T;
  }

  health(): Promise<AgentHealth> {
    return this.request<AgentHealth>("/v1/health", { headers: {} });
  }

  async pair(code: string): Promise<void> {
    const result = await this.request<{ token: string }>("/v1/pair", {
      method: "POST",
      body: JSON.stringify({ code: code.trim() }),
    });
    this.token = result.token;
    if (typeof sessionStorage !== "undefined") sessionStorage.setItem("veko.session", result.token);
  }

  forgetSession(): void {
    this.token = null;
    if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("veko.session");
    this.disconnectEvents();
  }

  getSettings(): Promise<VekoSettings> {
    return this.request<VekoSettings>("/v1/settings");
  }

  setSettings(settings: Partial<VekoSettings>): Promise<VekoSettings> {
    return this.request<VekoSettings>("/v1/settings", {
      method: "PATCH",
      body: JSON.stringify(settings),
    });
  }

  setSecret(name: string, value: string): Promise<{ configured: boolean }> {
    return this.request("/v1/secrets", {
      method: "POST",
      body: JSON.stringify({ name, value }),
    });
  }

  sendMessage(text: string): Promise<Record<string, unknown>> {
    return this.request("/v1/chat", {
      method: "POST",
      body: JSON.stringify({ text, source: "typed" }),
    });
  }

  stop(): Promise<Record<string, unknown>> {
    return this.request("/v1/stop", { method: "POST", body: "{}" });
  }

  pushToTalk(active: boolean): Promise<Record<string, unknown>> {
    return this.request(`/v1/voice/push/${active ? "start" : "stop"}`, { method: "POST", body: "{}" });
  }

  resolveApproval(id: string, approved: boolean): Promise<Record<string, unknown>> {
    return this.request(`/v1/approvals/${encodeURIComponent(id)}`, {
      method: "POST",
      body: JSON.stringify({ approved }),
    });
  }

  listMemories(): Promise<{ items: MemoryItem[] }> {
    return this.request("/v1/memories");
  }

  deleteMemory(id: string): Promise<Record<string, unknown>> {
    return this.request(`/v1/memories/${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  activities(limit = 100): Promise<{ items: ActivityEvent[] }> {
    return this.request(`/v1/activity?limit=${limit}`);
  }

  audioDevices(): Promise<{ items: AudioDevice[]; error?: string }> {
    return this.request("/v1/devices/audio");
  }

  async analyzeFrame(file: Blob, prompt: string): Promise<{ description: string }> {
    const data = new FormData();
    data.append("image", file, "camera.jpg");
    const response = await fetch(`${this.baseUrl}/v1/vision/frame?prompt=${encodeURIComponent(prompt)}`, {
      method: "POST",
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
      body: data,
    });
    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) throw new AgentError(String(payload.detail || "Vision request failed"), response.status, payload);
    return payload as unknown as { description: string };
  }

  uploadWakeword(file: File): Promise<Record<string, unknown>> {
    const data = new FormData();
    data.append("model", file);
    return fetch(`${this.baseUrl}/v1/wakeword/model`, {
      method: "POST",
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
      body: data,
    }).then(async (response) => {
      const payload = (await response.json()) as Record<string, unknown>;
      if (!response.ok) throw new AgentError(String(payload.detail || "Upload failed"), response.status, payload);
      return payload;
    });
  }

  connectEvents(handler: (event: AgentEvent) => void): void {
    this.disconnectEvents();
    if (!this.token) return;
    const url = new URL(`${this.baseUrl}/v1/events`);
    url.searchParams.set("token", this.token);
    this.source = new EventSource(url);
    this.source.onmessage = (message) => {
      try {
        handler(JSON.parse(message.data) as AgentEvent);
      } catch {
        // Ignore malformed diagnostic messages without killing the live stream.
      }
    };
  }

  disconnectEvents(): void {
    this.source?.close();
    this.source = null;
  }
}

export const agentClient = new AgentClient();

export function isApproval(value: unknown): value is ApprovalRequest {
  return Boolean(value && typeof value === "object" && "risk" in value && "action" in value);
}
