import { ChangeEvent, useEffect, useState } from "react";
import { Eye, KeyRound, Mic, MonitorCog, Save, Speaker, Upload } from "lucide-react";
import { agentClient } from "../lib/agentClient";
import { useVekoStore } from "../lib/store";
import type { VekoSettings } from "../types";

interface DeviceChoice {
  deviceId: string;
  label: string;
}

export function SettingsPanel() {
  const settings = useVekoStore((state) => state.settings);
  const setSettings = useVekoStore((state) => state.setSettings);
  const connected = useVekoStore((state) => state.connected);
  const [draft, setDraft] = useState(settings);
  const [inputs, setInputs] = useState<DeviceChoice[]>([]);
  const [outputs, setOutputs] = useState<DeviceChoice[]>([]);
  const [cameras, setCameras] = useState<DeviceChoice[]>([]);
  const [secretName, setSecretName] = useState("groq");
  const [secretValue, setSecretValue] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => setDraft(settings), [settings]);

  useEffect(() => {
    if (connected) {
      agentClient.audioDevices().then(({ items }) => {
        setInputs(items.filter((item) => item.inputs > 0).map((item) => ({ deviceId: item.id, label: item.name })));
        setOutputs(items.filter((item) => item.outputs > 0).map((item) => ({ deviceId: item.id, label: item.name })));
      }).catch(() => undefined);
    }
    navigator.mediaDevices?.enumerateDevices().then((devices) => {
      setCameras(devices.filter((item) => item.kind === "videoinput").map((item, index) => ({
        deviceId: item.deviceId,
        label: item.label || `Camera ${index + 1}`,
      })));
    }).catch(() => undefined);
  }, [connected]);

  function update<K extends keyof VekoSettings>(key: K, value: VekoSettings[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    if (!connected) return;
    try {
      const saved = await agentClient.setSettings(draft);
      setSettings(saved);
      setNotice("Settings applied live.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save settings.");
    }
  }

  async function saveSecret() {
    if (!secretValue.trim()) return;
    try {
      await agentClient.setSecret(secretName, secretValue.trim());
      setSecretValue("");
      setNotice(`${secretName} credential stored in your operating-system keyring.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not store credential.");
    }
  }

  async function uploadWakeword(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await agentClient.uploadWakeword(file);
      setDraft((current) => ({ ...current, wakeModelName: file.name }));
      setNotice(`Wake-word model ${file.name} installed.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Wake-word upload failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <section className="panel settings-panel">
      <header className="panel-heading">
        <div><span className="eyebrow">LOCAL RUNTIME</span><h2>Configuration</h2></div>
        <button className="text-button primary" onClick={save} disabled={!connected}><Save size={15} /> Apply</button>
      </header>
      <div className="settings-scroll">
        <div className="setting-group">
          <h3><Mic size={15} /> Presence and listening</h3>
          <label>Listening mode
            <select value={draft.listeningMode} onChange={(e) => update("listeningMode", e.target.value as VekoSettings["listeningMode"])}>
              <option value="ambient">Ambient presence</option>
              <option value="wakeword">Wake word</option>
              <option value="push_to_talk">Push to talk</option>
              <option value="off">Off</option>
            </select>
          </label>
          <label>Proactiveness <output>{Math.round(draft.proactivity * 100)}%</output>
            <input type="range" min="0" max="1" step="0.05" value={draft.proactivity} onChange={(e) => update("proactivity", Number(e.target.value))} />
          </label>
          <label>Minimum ambient cooldown
            <div className="inline-unit"><input type="number" min="10" max="1800" value={draft.ambientCooldownSeconds} onChange={(e) => update("ambientCooldownSeconds", Number(e.target.value))} /><span>seconds</span></div>
          </label>
          <label>Wake phrase<input value={draft.wakePhrase} onChange={(e) => update("wakePhrase", e.target.value)} /></label>
          <label>Wake confidence <output>{draft.wakewordThreshold.toFixed(2)}</output>
            <input type="range" min="0.05" max="0.99" step="0.01" value={draft.wakewordThreshold} onChange={(e) => update("wakewordThreshold", Number(e.target.value))} />
          </label>
          <label className="upload-button"><Upload size={14} /> Upload OpenWakeWord ONNX
            <input hidden type="file" accept=".onnx" onChange={uploadWakeword} disabled={!connected} />
          </label>
        </div>

        <div className="setting-group">
          <h3><Eye size={15} /> Screen awareness</h3>
          <label>Mode
            <select value={draft.awarenessMode} onChange={(e) => update("awarenessMode", e.target.value as VekoSettings["awarenessMode"])}>
              <option value="off">Off</option>
              <option value="on_demand">Only when needed</option>
              <option value="periodic">Periodic local scan</option>
              <option value="continuous_local">Continuous local understanding</option>
            </select>
          </label>
          <label>Periodic interval
            <div className="inline-unit"><input type="number" min="5" max="600" value={draft.awarenessIntervalSeconds} onChange={(e) => update("awarenessIntervalSeconds", Number(e.target.value))} /><span>seconds</span></div>
          </label>
          <label className="toggle-row"><input type="checkbox" checked={draft.cloudVisionFallback} onChange={(e) => update("cloudVisionFallback", e.target.checked)} /><span>Allow cloud vision only when local understanding fails</span></label>
        </div>

        <div className="setting-group">
          <h3><Speaker size={15} /> Speech</h3>
          <label>TTS engine
            <select value={draft.ttsEngine} onChange={(e) => update("ttsEngine", e.target.value as VekoSettings["ttsEngine"])}>
              <option value="auto">Automatic for this hardware</option>
              <option value="piper">Piper — fastest local</option>
              <option value="kokoro">Kokoro — balanced local</option>
              <option value="f5">F5-TTS — custom voice</option>
              <option value="elevenlabs">ElevenLabs — cloud</option>
              <option value="browser">Browser voice</option>
            </select>
          </label>
          <label>Voice or model ID<input value={draft.ttsVoice} onChange={(e) => update("ttsVoice", e.target.value)} /></label>
          <label><Mic size={13} /> Microphone
            <select value={draft.microphoneId} onChange={(e) => update("microphoneId", e.target.value)}>
              <option value="default">System default</option>
              {inputs.map((device) => <option value={device.deviceId} key={device.deviceId}>{device.label}</option>)}
            </select>
          </label>
          <label><Speaker size={13} /> Speaker
            <select value={draft.speakerId} onChange={(e) => update("speakerId", e.target.value)}>
              <option value="default">System default</option>
              {outputs.map((device) => <option value={device.deviceId} key={device.deviceId}>{device.label}</option>)}
            </select>
          </label>
          <label><Eye size={13} /> Camera
            <select value={draft.cameraId} onChange={(e) => update("cameraId", e.target.value)}>
              <option value="default">Browser default</option>
              {cameras.map((device) => <option value={device.deviceId} key={device.deviceId}>{device.label}</option>)}
            </select>
          </label>
        </div>

        <div className="setting-group">
          <h3><MonitorCog size={15} /> Compute and memory</h3>
          <label>Compute profile
            <select value={draft.computeProfile} onChange={(e) => update("computeProfile", e.target.value as VekoSettings["computeProfile"])}>
              <option value="auto">Detect automatically</option>
              <option value="lite">CPU Lite</option>
              <option value="balanced">Balanced</option>
              <option value="quality">GPU Quality</option>
            </select>
          </label>
          <label>Local OpenAI-compatible URL<input value={draft.localAiUrl} onChange={(e) => update("localAiUrl", e.target.value)} /></label>
          <label>Local model<input value={draft.localAiModel} onChange={(e) => update("localAiModel", e.target.value)} /></label>
          <label>Groq chat model<input value={draft.cloudAiModel} onChange={(e) => update("cloudAiModel", e.target.value)} /></label>
          <label>Groq vision model<input value={draft.cloudVisionModel} onChange={(e) => update("cloudVisionModel", e.target.value)} /></label>
          <label>Live STT model<input value={draft.liveSttModel} onChange={(e) => update("liveSttModel", e.target.value)} /></label>
          <label>Minimum speech<div className="inline-unit"><input type="number" min="0.2" max="4" step="0.1" value={draft.speechMinimumSeconds} onChange={(e) => update("speechMinimumSeconds", Number(e.target.value))} /><span>seconds</span></div></label>
          <label>Approximate silence<div className="inline-unit"><input type="number" min="0.25" max="3" step="0.05" value={draft.speechSilenceSeconds} onChange={(e) => update("speechSilenceSeconds", Number(e.target.value))} /><span>seconds</span></div></label>
          <label>Maximum utterance<div className="inline-unit"><input type="number" min="3" max="120" step="1" value={draft.speechMaximumSeconds} onChange={(e) => update("speechMaximumSeconds", Number(e.target.value))} /><span>seconds</span></div></label>
          <label>Personality profile<input value={draft.personalityProfile} onChange={(e) => update("personalityProfile", e.target.value)} /></label>
          <label>Personality instructions<textarea value={draft.personalityInstructions} onChange={(e) => update("personalityInstructions", e.target.value)} rows={4} /></label>
          <label>Humor <output>{Math.round(draft.humor * 100)}%</output><input type="range" min="0" max="1" step="0.05" value={draft.humor} onChange={(e) => update("humor", Number(e.target.value))} /></label>
          <label>Warmth <output>{Math.round(draft.warmth * 100)}%</output><input type="range" min="0" max="1" step="0.05" value={draft.warmth} onChange={(e) => update("warmth", Number(e.target.value))} /></label>
          <label>Answer detail <output>{Math.round(draft.responseDetail * 100)}%</output><input type="range" min="0" max="1" step="0.05" value={draft.responseDetail} onChange={(e) => update("responseDetail", Number(e.target.value))} /></label>
          <label>Raw-data expiry
            <div className="inline-unit"><input type="number" min="1" max="8760" value={draft.retentionHours} onChange={(e) => update("retentionHours", Number(e.target.value))} /><span>hours</span></div>
          </label>
          <label>Durable memory expiry
            <div className="inline-unit"><input type="number" min="0" max="3650" value={draft.memoryExpiryDays} onChange={(e) => update("memoryExpiryDays", Number(e.target.value))} /><span>days (0 = never)</span></div>
          </label>
          <label className="toggle-row"><input type="checkbox" checked={draft.retainRawAudio} onChange={(e) => update("retainRawAudio", e.target.checked)} /><span>Temporarily retain raw audio</span></label>
          <label className="toggle-row"><input type="checkbox" checked={draft.retainScreenshots} onChange={(e) => update("retainScreenshots", e.target.checked)} /><span>Temporarily retain screenshots</span></label>
        </div>

        <div className="setting-group">
          <h3><KeyRound size={15} /> Protected credentials</h3>
          <p className="setting-help">Sent directly to the loopback agent and stored in the OS keyring. They are never saved by GitHub Pages.</p>
          <label>Provider
            <select value={secretName} onChange={(e) => setSecretName(e.target.value)}>
              <option value="groq">Groq API key</option>
              <option value="elevenlabs">ElevenLabs API key</option>
              <option value="tavily">Tavily API key</option>
            </select>
          </label>
          <div className="secret-row"><input type="password" value={secretValue} onChange={(e) => setSecretValue(e.target.value)} placeholder="Write-only secret" /><button onClick={saveSecret} disabled={!connected}>Store</button></div>
        </div>
        {notice && <p className="notice">{notice}</p>}
      </div>
    </section>
  );
}
