import { Activity, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useVekoStore } from "../lib/store";

export function ActivityPanel() {
  const activity = useVekoStore((state) => state.activity);
  const [levels, setLevels] = useState(new Set(["info", "warning", "error"]));

  function toggle(level: string) {
    setLevels((current) => {
      const next = new Set(current);
      if (next.has(level)) next.delete(level); else next.add(level);
      return next;
    });
  }

  return (
    <section className="panel activity-panel">
      <header className="panel-heading"><div><span className="eyebrow">EXPLAINABLE RUNTIME</span><h2>Activity</h2></div><Activity size={20} /></header>
      <div className="log-filters">
        {["debug", "info", "warning", "error"].map((level) => <button key={level} className={levels.has(level) ? "active" : ""} onClick={() => toggle(level)}>{level}</button>)}
      </div>
      <div className="activity-list">
        {activity.filter((item) => levels.has(item.level)).map((item) => (
          <details className={`activity-row ${item.level}`} key={item.id}>
            <summary><span className="event-level" /><div><strong>{item.name}</strong><p>{item.message}</p></div><time>{new Date(item.at * 1000).toLocaleTimeString()}</time><ChevronDown size={13} /></summary>
            {item.data && <pre>{JSON.stringify(item.data, null, 2)}</pre>}
          </details>
        ))}
        {activity.length === 0 && <div className="empty-state">Runtime events will appear here.</div>}
      </div>
    </section>
  );
}
