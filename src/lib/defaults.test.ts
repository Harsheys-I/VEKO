import { describe, expect, it } from "vitest";
import { DEFAULT_ENVIRONMENT, DEFAULT_SETTINGS, EMPTY_PART_MAP, RISK_LABELS } from "./defaults";

describe("VEKO web defaults", () => {
  it("starts as an ambient, local-first companion", () => {
    expect(DEFAULT_SETTINGS.listeningMode).toBe("ambient");
    expect(DEFAULT_SETTINGS.cloudVisionFallback).toBe(false);
    expect(DEFAULT_SETTINGS.retainRawAudio).toBe(false);
    expect(DEFAULT_SETTINGS.retainScreenshots).toBe(false);
  });

  it("offers local TTS first without requiring ElevenLabs", () => {
    expect(DEFAULT_SETTINGS.ttsEngine).toBe("auto");
    expect(DEFAULT_SETTINGS.ttsVoice).toBe("af_heart");
  });

  it("starts with a lightweight room and empty custom model map", () => {
    expect(DEFAULT_ENVIRONMENT.width).toBeGreaterThan(2);
    expect(DEFAULT_ENVIRONMENT.depth).toBeGreaterThan(2);
    expect(Object.values(EMPTY_PART_MAP).every((items) => items.length === 0)).toBe(true);
  });

  it("labels every approval category selected for v0.1", () => {
    expect(Object.keys(RISK_LABELS).sort()).toEqual([
      "administrator", "credentials", "delete", "install", "purchase", "send", "system_settings", "unsaved_work",
    ]);
  });
});
