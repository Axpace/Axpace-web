import { afterEach, describe, expect, it, vi } from "vitest";
import {
  decideApproval,
  getHubInfo,
  HubApiError,
  publishSpace,
  resolveHubApiBase,
  type HubTarget,
} from "./hubClient";

describe("hubClient", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("resolves local vs remote control URLs", () => {
    expect(
      resolveHubApiBase({ mode: "local", baseUrl: "http://127.0.0.1:7777/", token: "abc" }),
    ).toBe("http://127.0.0.1:7777");

    expect(
      resolveHubApiBase({
        mode: "remote",
        platformUrl: "https://api.axpace.app/",
        hubId: "hub:1234",
      }),
    ).toBe("https://api.axpace.app/api/hubs/hub%3A1234/control");
  });

  it("calls local hub with bearer token and remote hub with credentials + session token", async () => {
    const localTarget: HubTarget = {
      mode: "local",
      baseUrl: "http://127.0.0.1:7777",
      token: "local-secret",
    };
    const remoteTarget: HubTarget = {
      mode: "remote",
      platformUrl: "https://api.axpace.app",
      hubId: "hub:99",
      sessionToken: "sess-1",
    };

    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ hubId: "hub:local", spaces: ["review"], pendingApprovals: 0 }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ name: "review", runner: "claude", description: "r" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ task: "t-1", approved: true }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "sandbox required" }), { status: 400 }),
      );

    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const info = await getHubInfo(localTarget);
    expect(info.hubId).toBe("hub:local");
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      "http://127.0.0.1:7777/axpace/api/hub",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer local-secret" }),
        credentials: "omit",
      }),
    );

    await publishSpace(remoteTarget, "review", {
      skill: "Review code",
      price: 20,
      approval: { default: "manual" },
      isolation: { mode: "sandbox" },
    });
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      "https://api.axpace.app/api/hubs/hub%3A99/control/axpace/api/spaces/review/publish",
      expect.objectContaining({
        method: "PUT",
        credentials: "include",
        headers: expect.objectContaining({ Authorization: "Bearer sess-1" }),
      }),
    );

    const dec = await decideApproval(remoteTarget, "t-1", "approve", "ok");
    expect(dec.approved).toBe(true);

    await expect(
      publishSpace(localTarget, "gem", { approval: { default: "manual" } }),
    ).rejects.toMatchObject({
      name: "HubApiError",
      status: 400,
      message: "sandbox required",
    } satisfies Partial<HubApiError>);
  });
});
