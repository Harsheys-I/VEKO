import { Camera, CameraOff, ScanEye, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { agentClient } from "../lib/agentClient";
import { useVekoStore } from "../lib/store";

export function CameraCapture() {
  const settings = useVekoStore((state) => state.settings);
  const connected = useVekoStore((state) => state.connected);
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("What do you see in this image?");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [lastFrame, setLastFrame] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);

  function release() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setReady(false);
    if (video.current) video.current.srcObject = null;
  }

  useEffect(() => release, []);

  async function start() {
    setError("");
    setOpen(true);
    try {
      release();
      const deviceId = settings.cameraId === "default" ? undefined : { exact: settings.cameraId };
      const media = await navigator.mediaDevices.getUserMedia({
        video: { deviceId, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      stream.current = media;
      if (video.current) {
        video.current.srcObject = media;
        await video.current.play();
        setReady(true);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Camera permission was denied.");
      release();
    }
  }

  function close() {
    release();
    setOpen(false);
  }

  async function capture() {
    const source = video.current;
    if (!source || source.videoWidth < 1 || !connected) return;
    setBusy(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1280 / source.videoWidth);
      canvas.width = Math.round(source.videoWidth * scale);
      canvas.height = Math.round(source.videoHeight * scale);
      canvas.getContext("2d")?.drawImage(source, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not encode camera frame")), "image/jpeg", 0.72);
      });
      if (lastFrame) URL.revokeObjectURL(lastFrame);
      setLastFrame(URL.createObjectURL(blob));
      await agentClient.analyzeFrame(blob, prompt.trim() || "What do you see?");
      close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Camera analysis failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="camera-button" onClick={start} disabled={!connected} title="Open camera on demand">
        <Camera size={14} /> Camera
      </button>
    );
  }

  return (
    <div className="camera-popover">
      <header><span><ScanEye size={14} /> ON-DEMAND CAMERA</span><button onClick={close} aria-label="Close camera"><X size={14} /></button></header>
      {error && <div className="camera-error"><CameraOff size={16} /> {error}</div>}
      <video ref={video} muted playsInline />
      <input value={prompt} onChange={(event) => setPrompt(event.target.value)} aria-label="Question about camera frame" />
      <button className="text-button primary" onClick={capture} disabled={busy || !ready}>
        <Camera size={14} /> {busy ? "Understanding…" : "Capture one frame"}
      </button>
      {lastFrame && <img className="last-frame" src={lastFrame} alt="Last frame sent to VEKO" />}
      <p>The stream stays local. Only the captured JPEG is sent when you press this button.</p>
    </div>
  );
}
