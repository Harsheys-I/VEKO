import {
  Activity,
  Bot,
  Box,
  Brain,
  CircleStop,
  Cpu,
  MessageCircle,
  Radio,
  Settings,
  ShieldCheck,
  Unplug,
  Building2,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect } from "react";
import { ActivityPanel } from "./components/ActivityPanel";
import { ApprovalStack } from "./components/ApprovalStack";
import { ConversationPanel } from "./components/ConversationPanel";
import { MemoryPanel } from "./components/MemoryPanel";
import { ModelPanel } from "./components/ModelPanel";
import { PairDialog } from "./components/PairDialog";
import { SettingsPanel } from "./components/SettingsPanel";
import { WorldPanel } from "./components/WorldPanel";
import { AgentError, agentClient, isApproval } from "./lib/agentClient";
import { loadModel } from "./lib/modelStorage";
import { useVekoStore } from "./lib/store";
import type { ActivityEvent, AgentEvent, ApprovalRequest, ChatMessage, MemoryItem, VekoPhase, VekoSettings } from "./types";

const VekoScene = lazy(() => import("./components/VekoScene").then((module) => ({ default: module.VekoScene })));

const PANELS = [
  ["conversation", MessageCircle, "Talk"],
  ["memory", Brain, "Memory"],
  ["activity", Activity, "Activity"],
  ["model", Box, "Model"],
  ["world", Building2, "World"],
  ["settings", Settings, "Settings"],
] as const;

export default function App() {
  const phase = useVekoStore((state) => state.phase);
  const connected = useVekoStore((state) => state.connected);
  const health = useVekoStore((state) => state.health);
  const activePanel = useVekoStore((state) => state.activePanel);
  const settings = useVekoStore((state) => state.settings);
  const environment = useVekoStore((state) => state.environment);
  const setPhase = useVekoStore((state) => state.setPhase);
  const setConnected = useVekoStore((state) => state.setConnected);
  const setHealth = useVekoStore((state) => state.setHealth);
  const setPairingRequired = useVekoStore((state) => state.setPairingRequired);
  const setActivePanel = useVekoStore((state) => state.setActivePanel);
  const setEnvironment = useVekoStore((state) => state.setEnvironment);
  const setPartialTranscript = useVekoStore((state) => state.setPartialTranscript);
  const addMessage = useVekoStore((state) => state.addMessage);
  const approvals = useVekoStore((state) => state.approvals);
  const setApprovals = useVekoStore((state) => state.setApprovals);
  const setMemories = useVekoStore((state) => state.setMemories);
  const addActivity = useVekoStore((state) => state.addActivity);
  const setActivity = useVekoStore((state) => state.setActivity);
  const setSettings = useVekoStore((state) => state.setSettings);
  const setModel = useVekoStore((state) => state.setModel);
  const setPartMap = useVekoStore((state) => state.setPartMap);

  const handleEvent = useCallback((event: AgentEvent) => {
    if (event.type === "phase") setPhase(String(event.payload.phase) as VekoPhase);
    if (event.type === "transcript.partial") setPartialTranscript(String(event.payload.text || ""));
    if (event.type === "transcript.final") setPartialTranscript("");
    if (event.type === "message") addMessage(event.payload as unknown as ChatMessage);
    if (event.type === "approval" && isApproval(event.payload)) {
      setApprovals([...useVekoStore.getState().approvals, event.payload as unknown as ApprovalRequest]);
    }
    if (event.type === "activity") addActivity(event.payload as unknown as ActivityEvent);
    if (event.type === "settings") setSettings(event.payload as unknown as VekoSettings);
    if (event.type === "memory") setMemories(event.payload.items as MemoryItem[]);
    if (event.type === "speech.request" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(event.payload.text || ""));
      const requested = String(event.payload.voice || "").toLowerCase();
      utterance.voice = window.speechSynthesis.getVoices().find((voice) =>
        voice.name.toLowerCase().includes(requested),
      ) ?? null;
      window.speechSynthesis.speak(utterance);
    }
  }, [addActivity, addMessage, setApprovals, setMemories, setPartialTranscript, setPhase, setSettings]);

  useEffect(() => {
    let cancelled = false;
    async function connect() {
      try {
        const result = await agentClient.health();
        if (cancelled) return;
        setHealth(result);
        if (!result.paired) {
          setPairingRequired(true);
          setConnected(false);
          return;
        }
        const [runtimeSettings, memory, activity] = await Promise.all([
          agentClient.getSettings(),
          agentClient.listMemories(),
          agentClient.activities(),
        ]);
        if (cancelled) return;
        setConnected(true);
        setPhase(result.phase);
        setSettings(runtimeSettings);
        setMemories(memory.items);
        setActivity(activity.items);
        agentClient.connectEvents(handleEvent);
      } catch (error) {
        if (cancelled) return;
        if (error instanceof AgentError && error.status === 401) setPairingRequired(true);
        setConnected(false);
        setPhase("offline");
      }
    }
    connect();
    const interval = window.setInterval(connect, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      agentClient.disconnectEvents();
    };
  }, [handleEvent, setActivity, setConnected, setHealth, setMemories, setPairingRequired, setPhase, setSettings]);

  useEffect(() => {
    loadModel().then((stored) => {
      if (!stored) return;
      setModel(URL.createObjectURL(stored.blob), stored.name);
      setPartMap(stored.partMap);
    }).catch(() => undefined);
  }, [setModel, setPartMap]);

  async function emergencyStop() {
    window.speechSynthesis?.cancel();
    setPhase("stopped");
    setPartialTranscript("");
    if (connected) await agentClient.stop().catch(() => undefined);
  }

  return (
    <main className="app-shell">
      <Suspense fallback={<div className="scene-loading">INITIALIZING VIRTUAL SPACE</div>}><VekoScene /></Suspense>
      <header className="topbar glass">
        <div className="brand"><div className="brand-mark"><Bot size={21} /></div><div><strong>VEKO</strong><span>VIRTUAL EKO // 0.1.0</span></div></div>
        <div className="system-strip">
          <span className={connected ? "online" : "offline"}>{connected ? <Radio size={13} /> : <Unplug size={13} />}{connected ? "LOCAL AGENT" : "WEB-ONLY"}</span>
          <span><Cpu size={13} /> {health?.engines.router || settings.computeProfile}</span>
          <span><ShieldCheck size={13} /> LOCAL-FIRST</span>
        </div>
        <button className="stop-button" onClick={emergencyStop}><CircleStop size={18} /> STOP</button>
      </header>

      <aside className="phase-rail glass">
        <span className="rail-label">STATE</span>
        <strong>{phase.replace("_", " ")}</strong>
        <div className={`phase-pulse ${phase}`} />
        <span className="rail-label">ENVIRONMENT</span>
        <select value={environment} onChange={(event) => setEnvironment(event.target.value as typeof environment)}>
          <option value="lab">Holographic lab</option>
          <option value="real_room">Real-room studio</option>
          <option value="custom">Custom space</option>
        </select>
        <div className="privacy-readout">
          <span>MIC</span><strong>{settings.listeningMode}</strong>
          <span>SCREEN</span><strong>{settings.awarenessMode}</strong>
          <span>RAW EXPIRY</span><strong>{settings.retentionHours}h</strong>
        </div>
      </aside>

      <nav className="dock glass" aria-label="VEKO sections">
        {PANELS.map(([panel, Icon, label]) => (
          <button key={panel} className={activePanel === panel ? "active" : ""} onClick={() => setActivePanel(panel)} title={label}>
            <Icon size={19} /><span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="panel-host">
        {activePanel === "conversation" && <ConversationPanel />}
        {activePanel === "memory" && <MemoryPanel />}
        {activePanel === "activity" && <ActivityPanel />}
        {activePanel === "model" && <ModelPanel />}
        {activePanel === "world" && <WorldPanel />}
        {activePanel === "settings" && <SettingsPanel />}
      </div>

      <footer className="status-footer glass">
        <span>AMBIENT PRESENCE <strong>{settings.proactivity.toFixed(2)}</strong></span>
        <span>APPROVAL QUEUE <strong>{approvals.length}</strong></span>
        <span>ROUTING <strong>VIRTUAL ONLY</strong></span>
      </footer>
      <ApprovalStack />
      <PairDialog />
    </main>
  );
}
