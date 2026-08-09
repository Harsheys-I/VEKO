import { AlertTriangle, Check, X } from "lucide-react";
import { agentClient } from "../lib/agentClient";
import { RISK_LABELS } from "../lib/defaults";
import { useVekoStore } from "../lib/store";

export function ApprovalStack() {
  const approvals = useVekoStore((state) => state.approvals);
  const setApprovals = useVekoStore((state) => state.setApprovals);
  if (!approvals.length) return null;

  async function resolve(id: string, approved: boolean) {
    await agentClient.resolveApproval(id, approved).catch(() => undefined);
    setApprovals(approvals.filter((item) => item.id !== id));
  }

  return (
    <div className="approval-stack" role="alertdialog" aria-label="Sensitive action confirmation">
      {approvals.map((approval) => (
        <article className="approval-card" key={approval.id}>
          <header><AlertTriangle size={20} /><div><span>{RISK_LABELS[approval.risk] || approval.risk}</span><h3>{approval.title}</h3></div></header>
          <p>{approval.explanation}</p>
          <pre>{JSON.stringify(approval.action, null, 2)}</pre>
          <div className="approval-actions">
            <button className="text-button" onClick={() => resolve(approval.id, false)}><X size={15} /> Deny</button>
            <button className="text-button approve" onClick={() => resolve(approval.id, true)}><Check size={15} /> Approve once</button>
          </div>
        </article>
      ))}
    </div>
  );
}
