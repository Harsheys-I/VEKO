import { ChangeEvent, useState } from "react";
import { Box, RotateCcw, Save, Upload } from "lucide-react";
import { clearModel, saveModel } from "../lib/modelStorage";
import { useVekoStore } from "../lib/store";
import type { ModelPartMap } from "../types";

const ROLES: (keyof ModelPartMap)[] = ["eyes", "screen", "wheels", "motors", "body"];

export function ModelPanel() {
  const modelName = useVekoStore((state) => state.modelName);
  const modelParts = useVekoStore((state) => state.modelParts);
  const partMap = useVekoStore((state) => state.partMap);
  const setPartMap = useVekoStore((state) => state.setPartMap);
  const setModel = useVekoStore((state) => state.setModel);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [notice, setNotice] = useState("");

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/\.(glb|gltf)$/i.test(file.name)) {
      setNotice("Use a GLB or self-contained GLTF file. GLB is strongly recommended.");
      return;
    }
    setBlob(file);
    setModel(URL.createObjectURL(file), file.name);
    setNotice("Model loaded. Map named meshes after the part list appears.");
  }

  function setRole(part: string, role: keyof ModelPartMap | "none") {
    const next = Object.fromEntries(
      ROLES.map((key) => [key, partMap[key].filter((name) => name !== part)]),
    ) as unknown as ModelPartMap;
    if (role !== "none") next[role] = [...next[role], part];
    setPartMap(next);
  }

  function roleFor(part: string): keyof ModelPartMap | "none" {
    return ROLES.find((role) => partMap[role].includes(part)) ?? "none";
  }

  async function persist() {
    if (!blob) {
      setNotice("Upload the model again before saving a changed mapping.");
      return;
    }
    await saveModel(blob, modelName, partMap);
    setNotice("Model and part mapping saved on this computer.");
  }

  async function reset() {
    await clearModel();
    setBlob(null);
    setModel(null, "VEKO Prototype");
    setPartMap({ eyes: [], wheels: [], motors: [], screen: [], body: [] });
    setNotice("Restored the temporary VEKO model.");
  }

  return (
    <section className="panel model-panel">
      <header className="panel-heading"><div><span className="eyebrow">DIGITAL BODY</span><h2>Model workshop</h2></div><Box size={20} /></header>
      <p className="panel-intro">Upload your assembled EKO as GLB, then identify the named parts that should react to VEKO’s live state.</p>
      <div className="model-actions">
        <label className="upload-button"><Upload size={15} /> Upload GLB/GLTF<input hidden type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={upload} /></label>
        <button className="text-button" onClick={persist}><Save size={14} /> Save mapping</button>
        <button className="text-button danger" onClick={reset}><RotateCcw size={14} /> Prototype</button>
      </div>
      <div className="model-summary"><strong>{modelName}</strong><span>{modelParts.length} named mesh parts</span></div>
      <div className="part-mapper">
        {modelParts.map((part) => (
          <label key={part}><span title={part}>{part}</span><select value={roleFor(part)} onChange={(event) => setRole(part, event.target.value as keyof ModelPartMap | "none")}>
            <option value="none">Unmapped</option>
            {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
          </select></label>
        ))}
        {modelParts.length === 0 && <div className="empty-state">The prototype has built-in reactive parts. Upload your model to open the mapping wizard.</div>}
      </div>
      {notice && <p className="notice">{notice}</p>}
    </section>
  );
}
