import { describe, expect, it, vi, afterEach } from "vitest";
import {
  buildSearchPath,
  clampSearchLimit,
  DirectoryApiError,
  extractCreditsMeta,
  getDirectoryHealth,
  getDirectoryReputation,
  getDirectoryStats,
  getHubDetail,
  normalizeBaseUrl,
  normalizeReputationResponse,
  resolveAgentUrl,
  searchDirectory,
} from "./directoryClient";

describe("directoryClient", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("normalizes base URLs and clamps search limits to 1..30", () => {
    expect(normalizeBaseUrl("https://directory.axpace.app/")).toBe("https://directory.axpace.app");
    expect(clampSearchLimit(undefined)).toBe(30);
    expect(clampSearchLimit(0)).toBe(1);
    expect(clampSearchLimit(99)).toBe(30);
    expect(clampSearchLimit(12.9)).toBe(12);
    expect(buildSearchPath({ q: "claude review", output: "text/markdown", limit: 50 })).toBe(
      "/v1/search?q=claude+review&output=text%2Fmarkdown&limit=30",
    );
  });

  it("fetches /healthz and /v1/stats with CORS and JSON headers", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "ok",
            service: "axpace-directory",
            hubs: 2,
            agents: 5,
            uptimeSeconds: 120,
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            service: "axpace-directory",
            version: "v1.0.0",
            url: "https://directory.axpace.app",
            hubs: 2,
            agents: 5,
            staleAfterSeconds: 180,
            registerEverySeconds: 30,
            uptimeSeconds: 120,
          }),
          { status: 200 },
        ),
      );

    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const health = await getDirectoryHealth("https://directory.axpace.app/");
    const stats = await getDirectoryStats("https://directory.axpace.app");

    expect(health.status).toBe("ok");
    expect(health.agents).toBe(5);
    expect(stats.staleAfterSeconds).toBe(180);
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      "https://directory.axpace.app/healthz",
      expect.objectContaining({ method: "GET", mode: "cors" }),
    );
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      "https://directory.axpace.app/v1/stats",
      expect.objectContaining({ method: "GET", mode: "cors" }),
    );
  });

  it("searches /v1/search and fetches URL-encoded /v1/hubs/{hubId}", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              hubId: "hub-1",
              hubUrl: "https://hub1.example.com",
              agent: "review",
              card: { name: "review", description: "Code review" },
              reputation: { good: 10, bad: 1 },
            },
          ]),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            hubId: "hub/alpha",
            name: "Alpha Hub",
            url: "https://alpha.example.com",
            agents: [{ name: "review" }],
            lastSeen: "2026-12-16T00:00:00Z",
          }),
          { status: 200 },
        ),
      );

    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const hits = await searchDirectory("https://directory.axpace.app", {
      q: "review",
      limit: 100,
    });
    expect(hits).toHaveLength(1);
    expect(hits[0].agent).toBe("review");
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      "https://directory.axpace.app/v1/search?q=review&limit=30",
      expect.any(Object),
    );

    const detail = await getHubDetail("https://directory.axpace.app", "hub/alpha");
    expect(detail.name).toBe("Alpha Hub");
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      "https://directory.axpace.app/v1/hubs/hub%2Falpha",
      expect.any(Object),
    );
  });

  it("normalizes /v1/reputation across map and array payload shapes", async () => {
    const fromMap = normalizeReputationResponse({
      "hub-a/review": { good: 12, bad: 1 },
      "hub-b/patch": { good: 4, bad: 0 },
    });
    expect(fromMap).toEqual([
      { key: "hub-a/review", agent: "review", hubId: "hub-a", hubName: undefined, good: 12, bad: 1 },
      { key: "hub-b/patch", agent: "patch", hubId: "hub-b", hubName: undefined, good: 4, bad: 0 },
    ]);

    const mockFetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify([{ agent: "gemini", hubId: "hub-c", good: 8, bad: 2 }]),
        { status: 200 },
      ),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const fromArray = await getDirectoryReputation("https://directory.axpace.app");
    expect(fromArray[0]).toMatchObject({
      key: "hub-c:gemini",
      agent: "gemini",
      hubId: "hub-c",
      good: 8,
      bad: 2,
    });
  });

  it("throws DirectoryApiError on HTTP failure", async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce(new Response("Not Found", { status: 404 }));
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    await expect(getDirectoryHealth("https://directory.axpace.app")).rejects.toBeInstanceOf(
      DirectoryApiError,
    );
  });

  it("resolves A2A v1.0 supportedInterfaces URLs, /a/ fallback, and credits metadata", () => {
    expect(
      resolveAgentUrl(
        {
          name: "review",
          supportedInterfaces: [{ url: "https://relay.axpace.app/h/hub:abc/a/review" }],
        },
        "https://relay.axpace.app/h/hub:abc",
        "review",
      ),
    ).toBe("https://relay.axpace.app/h/hub:abc/a/review");

    expect(
      resolveAgentUrl({ name: "echo" }, "https://hub.example.com/", "echo"),
    ).toBe("https://hub.example.com/a/echo");

    expect(
      extractCreditsMeta({
        name: "review",
        capabilities: {
          extensions: [
            {
              uri: "https://axpace.app/ext/credits/v1",
              params: { price: 25, unit: "request", approval: "manual", isolation: "sandbox", escrow: true },
            },
          ],
        },
      }),
    ).toEqual({
      hasCredits: true,
      price: 25,
      unit: "request",
      approval: "manual",
      isolation: "sandbox",
      concurrent: undefined,
      escrow: true,
      ledgerUrl: undefined,
    });
  });
});
