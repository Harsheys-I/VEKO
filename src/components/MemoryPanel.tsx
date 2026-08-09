import { Brain, Clock3, Trash2 } from "lucide-react";
import { agentClient } from "../lib/agentClient";
import { useVekoStore } from "../lib/store";

export function MemoryPanel() {
  const memories = useVekoStore((state) => state.memories);
  const setMemories = useVekoStore((state) => state.setMemories);

  async function remove(id: string) {
    await agentClient.deleteMemory(id);
    setMemories(memories.filter((item) => item.id !== id));
  }

  return (
    <section className="panel memory-panel">
      <header className="panel-heading"><div><span className="eyebrow">SELECTIVE RECALL</span><h2>Memory</h2></div><Brain size={20} /></header>
      <p className="panel-intro">VEKO retrieves only recent and relevant memories for each request. Raw captures follow your expiry policy.</p>
      <div className="memory-list">
        {memories.length === 0 && <div className="empty-state">No persistent memories yet.</div>}
        {memories.map((item) => (
          <article className="memory-card" key={item.id}>
            <div className="memory-card-top"><span>{item.kind}</span><span>{Math.round(item.importance * 100)}%</span></div>
            <p>{item.text}</p>
            <footer><span><Clock3 size={12} /> {new Date(item.createdAt * 1000).toLocaleString()}</span><button aria-label="Delete memory" onClick={() => remove(item.id)}><Trash2 size={14} /></button></footer>
          </article>
        ))}
      </div>
    </section>
  );
}
