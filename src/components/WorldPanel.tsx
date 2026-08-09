import { Building2, RotateCcw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { DEFAULT_ENVIRONMENT } from "../lib/defaults";
import { useVekoStore } from "../lib/store";
import type { EnvironmentConfig } from "../types";

export function WorldPanel() {
  const current = useVekoStore((state) => state.environmentConfig);
  const environment = useVekoStore((state) => state.environment);
  const setEnvironment = useVekoStore((state) => state.setEnvironment);
  const setEnvironmentConfig = useVekoStore((state) => state.setEnvironmentConfig);
  const [draft, setDraft] = useState(current);
  useEffect(() => setDraft(current), [current]);
  function update<K extends keyof EnvironmentConfig>(key: K, value: EnvironmentConfig[K]) {
    setDraft((valueNow) => ({ ...valueNow, [key]: value }));
  }
  return (
    <section className="panel world-panel">
      <header className="panel-heading"><div><span className="eyebrow">VIRTUAL ENVIRONMENT</span><h2>World workshop</h2></div><Building2 size={20} /></header>
      <p className="panel-intro">Choose a cinematic space or shape a room-scale digital home. Measurements are in metres and stay on this computer.</p>
      <div className="settings-scroll">
        <div className="setting-group">
          <h3>Environment preset</h3>
          <label>Scene<select value={environment} onChange={(event) => setEnvironment(event.target.value as typeof environment)}><option value="lab">Holographic lab</option><option value="real_room">Real-room studio</option><option value="custom">Custom space</option></select></label>
          <label className="toggle-row"><input type="checkbox" checked={draft.showWalls} onChange={(event) => update("showWalls", event.target.checked)} /><span>Show room boundary walls</span></label>
        </div>
        <div className="setting-group world-grid">
          <h3>Room dimensions</h3>
          <label>Width<input type="number" min="2" max="50" step="0.1" value={draft.width} onChange={(event) => update("width", Number(event.target.value))} /></label>
          <label>Depth<input type="number" min="2" max="50" step="0.1" value={draft.depth} onChange={(event) => update("depth", Number(event.target.value))} /></label>
          <label>Wall height<input type="number" min="1" max="10" step="0.1" value={draft.wallHeight} onChange={(event) => update("wallHeight", Number(event.target.value))} /></label>
        </div>
        <div className="setting-group color-grid">
          <h3>Materials</h3>
          <label>Walls<input type="color" value={draft.wallColor} onChange={(event) => update("wallColor", event.target.value)} /></label>
          <label>Floor<input type="color" value={draft.floorColor} onChange={(event) => update("floorColor", event.target.value)} /></label>
        </div>
        <div className="model-actions world-actions"><button className="text-button primary" onClick={() => setEnvironmentConfig(draft)}><Save size={14} /> Apply world</button><button className="text-button" onClick={() => { setDraft(DEFAULT_ENVIRONMENT); setEnvironmentConfig(DEFAULT_ENVIRONMENT); }}><RotateCcw size={14} /> Reset</button></div>
        <p className="setting-help">A future environment GLB can be added independently of VEKO's body. The current room editor is intentionally lightweight enough for slower laptops.</p>
      </div>
    </section>
  );
}
