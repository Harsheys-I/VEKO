import { FormEvent, useState } from "react";
import { Mic, Send, Square } from "lucide-react";
import { agentClient } from "../lib/agentClient";
import { useVekoStore } from "../lib/store";
import { CameraCapture } from "./CameraCapture";

export function ConversationPanel() {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const connected = useVekoStore((state) => state.connected);
  const messages = useVekoStore((state) => state.messages);
  const partial = useVekoStore((state) => state.partialTranscript);
  const settings = useVekoStore((state) => state.settings);
  const addMessage = useVekoStore((state) => state.addMessage);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value || !connected || sending) return;
    setText("");
    setSending(true);
    addMessage({ id: crypto.randomUUID(), role: "user", text: value, at: Date.now(), source: "typed" });
    try {
      await agentClient.sendMessage(value);
    } catch (error) {
      addMessage({
        id: crypto.randomUUID(),
        role: "system",
        text: error instanceof Error ? error.message : "The local agent did not accept the message.",
        at: Date.now(),
        source: "system",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="panel conversation-panel">
      <header className="panel-heading">
        <div>
          <span className="eyebrow">CONVERSATION STREAM</span>
          <h2>Ambient presence</h2>
        </div>
        <div className="heading-actions"><CameraCapture /><span className={`mode-chip ${settings.listeningMode}`}><Mic size={13} /> {settings.listeningMode}</span></div>
      </header>
      <div className="message-list">
        {messages.map((message) => (
          <article className={`message ${message.role}`} key={message.id}>
            <div className="message-meta">
              <span>{message.role === "assistant" ? "VEKO" : message.role.toUpperCase()}</span>
              <time>{new Date(message.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
            </div>
            <p>{message.text}</p>
          </article>
        ))}
        {partial && (
          <article className="message partial">
            <div className="message-meta"><span>LIVE TRANSCRIPT</span><span className="live-dot" /></div>
            <p>{partial}</p>
          </article>
        )}
      </div>
      <form className="command-bar" onSubmit={submit}>
        {settings.listeningMode === "push_to_talk" && (
          <button
            type="button"
            className="icon-button"
            aria-label="Hold to talk"
            onPointerDown={() => agentClient.pushToTalk(true)}
            onPointerUp={() => agentClient.pushToTalk(false)}
            onPointerLeave={() => agentClient.pushToTalk(false)}
          ><Mic size={17} /></button>
        )}
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={connected ? "Ask VEKO or describe an action…" : "Pair the local VEKO Agent first"}
          disabled={!connected}
        />
        <button type="submit" className="icon-button primary" aria-label="Send" disabled={!connected || sending}>
          {sending ? <Square size={17} /> : <Send size={17} />}
        </button>
      </form>
    </section>
  );
}
