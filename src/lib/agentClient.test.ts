import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentClient, AgentError, isApproval } from "./agentClient";

afterEach(() => vi.unstubAllGlobals());

describe("AgentClient", () => {
  it("talks only to its configured loopback base", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, paired: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new AgentClient("http://127.0.0.1:43821/");
    await client.health();
    expect(fetchMock.mock.calls[0][0]).toBe("http://127.0.0.1:43821/v1/health");
  });

  it("surfaces agent errors instead of silently accepting them", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "Pair first" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    })));
    await expect(new AgentClient("http://127.0.0.1:43821").getSettings()).rejects.toBeInstanceOf(AgentError);
  });
});

describe("approval guards", () => {
  it("recognizes a complete approval payload", () => {
    expect(isApproval({ risk: "purchase", action: { type: "click" } })).toBe(true);
    expect(isApproval({ action: {} })).toBe(false);
  });
});
