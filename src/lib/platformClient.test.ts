import { afterEach, describe, expect, it, vi } from "vitest";
import {
  approveDeviceCode,
  createOrder,
  devLogin,
  getMe,
  getOAuthUrl,
  getPlatformCreditHistory,
  getPlatformCredits,
  PlatformApiError,
  rateOrder,
} from "./platformClient";

describe("platformClient", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("builds OAuth URLs and performs devLogin + getMe with Bearer token", async () => {
    expect(getOAuthUrl("https://api.axpace.app/", "github", "/activate?code=ABCD-1234")).toBe(
      "https://api.axpace.app/api/auth/github?next=%2Factivate%3Fcode%3DABCD-1234",
    );

    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            token: "axps_123",
            user: { id: "usr_1", provider: "dev", email: "a@b.c", buyerHubId: "hub:1234" },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: "usr_1", provider: "dev", buyerHubId: "hub:1234" },
            balance: 100,
            freeBalance: 100,
            paidBalance: 0,
            pairedHubs: [],
          }),
          { status: 200 },
        ),
      );

    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const loginRes = await devLogin("http://127.0.0.1:7800/", "a@b.c", "Alice");
    expect(loginRes.token).toBe("axps_123");

    const me = await getMe("http://127.0.0.1:7800", loginRes.token);
    expect(me.balance).toBe(100);
    expect(me.freeBalance).toBe(100);
    expect(me.paidBalance).toBe(0);
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      "http://127.0.0.1:7800/api/auth/me",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer axps_123" }),
        credentials: "include",
      }),
    );
  });

  it("creates orders, approves devices, rates orders, and throws PlatformApiError", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ approved: true, hubId: "hub:abc", hubName: "MyHub" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "ord_1",
            state: "submitted",
            price: 25,
            settled: false,
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ order: { id: "ord_1", state: "completed", rating: "good" }, synced: true }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "insufficient balance" }), { status: 402 }),
      );

    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const approved = await approveDeviceCode("http://127.0.0.1:7800", "ABCD-1234", "tok");
    expect(approved.hubId).toBe("hub:abc");

    const ord = await createOrder(
      "http://127.0.0.1:7800",
      { targetHubId: "hub:abc", agent: "review", prompt: "check PR" },
      "tok",
    );
    expect(ord.id).toBe("ord_1");

    const rated = await rateOrder("http://127.0.0.1:7800", "ord_1", "good", "tok");
    expect(rated.synced).toBe(true);

    await expect(
      createOrder("http://127.0.0.1:7800", { agent: "review", prompt: "fail" }, "tok"),
    ).rejects.toMatchObject({
      name: "PlatformApiError",
      status: 402,
      message: "insufficient balance",
    } satisfies Partial<PlatformApiError>);
  });

  it("parses free/paid credit balances and transfer breakdowns", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            hubId: "hub:1234",
            balance: 120,
            freeBalance: 95,
            paidBalance: 25,
            updatedAt: "2026-12-24T00:00:00Z",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 1,
              taskId: "task-1",
              fromHub: "hub:1234",
              toHub: "hub:5678",
              amount: 15,
              freeAmount: 10,
              paidAmount: 5,
              kind: "settle",
              note: "review",
              at: "2026-12-24T00:00:00Z",
            },
          ]),
          { status: 200 },
        ),
      );

    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const bal = await getPlatformCredits("http://127.0.0.1:7800", "tok");
    expect(bal.balance).toBe(120);
    expect(bal.freeBalance).toBe(95);
    expect(bal.paidBalance).toBe(25);

    const hist = await getPlatformCreditHistory("http://127.0.0.1:7800", "tok");
    expect(hist).toHaveLength(1);
    expect(hist[0].freeAmount).toBe(10);
    expect(hist[0].paidAmount).toBe(5);
  });
});
