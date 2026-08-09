import { FormEvent, useState } from "react";
import { Link2, ShieldCheck } from "lucide-react";
import { agentClient } from "../lib/agentClient";
import { useVekoStore } from "../lib/store";

export function PairDialog() {
  const required = useVekoStore((state) => state.pairingRequired);
  const setPairingRequired = useVekoStore((state) => state.setPairingRequired);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  if (!required) return null;

  async function pair(event: FormEvent) {
    event.preventDefault();
    try {
      await agentClient.pair(code);
      setPairingRequired(false);
      window.location.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pairing failed.");
    }
  }

  return (
    <div className="modal-backdrop">
      <form className="pair-dialog" onSubmit={pair}>
        <div className="pair-icon"><Link2 size={26} /></div>
        <span className="eyebrow">SECURE LOCAL CONNECTION</span>
        <h2>Pair this browser</h2>
        <p>Enter the six-digit code shown by the VEKO Agent. The resulting session is kept only until this browser tab is closed.</p>
        <input inputMode="numeric" autoFocus maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} placeholder="000000" />
        {error && <p className="form-error">{error}</p>}
        <button className="pair-submit" disabled={code.length !== 6}><ShieldCheck size={16} /> Pair securely</button>
      </form>
    </div>
  );
}
