# Voice, vision, and token use

## Voice pipeline

The microphone is processed locally in 50 ms blocks. An adaptive noise floor decides when speech starts. `faster-whisper` produces rolling partial transcripts; a local sentence-completeness gate finalizes after configurable minimum speech and approximate silence. In ambient mode a small deterministic presence classifier filters background speech, private phrases, and self-talk before any main model is called.

Wake-word mode runs the uploaded OpenWakeWord ONNX model locally. Upload the ONNX file in Settings, set the displayed phrase and threshold, then select Wake word. The model determines detection; the display phrase is only a label.

## TTS options

| Engine | Network | Best use | Notes |
|---|---|---|---|
| Piper | No | slow hardware | fastest, voice model path required |
| Kokoro | No | default quality/speed balance | compact 82M model, many voices |
| F5-TTS | No | custom/clone voice experiments | heavier GPU/CPU load |
| Browser | No | zero-install fallback | requires the UI/webview to be active |
| ElevenLabs | Yes | optional cloud voice | not required and can consume quota |

`auto` chooses a locally installed engine appropriate to the compute profile, then browser speech. Cloud TTS is never mandatory.

## Why screen awareness is not constantly expensive

1. Windows UI Automation or Linux AT-SPI reads names, roles, and active-window metadata without screenshots.
2. If metadata is insufficient, VEKO captures pixels locally and runs OCR locally.
3. A hash suppresses unchanged-screen processing.
4. Only when the user enabled cloud fallback, the request needs the screen, and local evidence is empty does VEKO create one compressed screenshot for Groq vision.

The cloud image is not retained by VEKO unless screenshot retention was separately enabled. Camera capture is always explicit in v0.1.0.
