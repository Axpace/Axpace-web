import { normalizeBaseUrl } from "./directoryClient";

export const DEFAULT_PLATFORM_URL =
  import.meta.env.VITE_PLATFORM_API_URL?.trim() || "https://api.axpace.app";

export const DEFAULT_GRAFANA_URL =
  import.meta.env.VITE_GRAFANA_URL?.trim() || "";

export interface AuthProviders {
  github: boolean;
  google: boolean;
  dev: boolean;
}

export interface PlatformUser {
  id: string;
  provider: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
  buyerHubId: string;
}

export interface PairedHub {
  hubId: string;
  name?: string;
  pairedAt: string;
  publicOnline: boolean;
  controlOnline: boolean;
  publicUrl: string;
}

export interface MeResponse {
  user: PlatformUser;
  balance: number;
  freeBalance?: number;
  paidBalance?: number;
  pairedHubs: PairedHub[];
}

export interface OrderArtifact {
  id: string;
  name?: string;
  filename?: string;
  mediaType?: string;
  kind: "text" | "raw" | "url" | "data" | string;
  text?: string;
  dataBase64?: string;
  url?: string;
}

export interface OutsourcingOrder {
  id: string;
  userId: string;
  buyerHubId: string;
  targetHubId?: string;
  targetHubUrl: string;
  agent: string;
  endpointUrl: string;
  remoteTaskId?: string;
  remoteContextId?: string;
  prompt: string;
  price: number;
  holdId?: string;
  state: string;
  resultText?: string;
  artifacts?: OrderArtifact[];
  error?: string;
  rating?: string;
  settled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderFileInput {
  name: string;
  mediaType?: string;
  dataBase64: string;
}

export interface CreateOrderInput {
  targetHubId?: string;
  targetHubUrl?: string;
  agent: string;
  prompt: string;
  files?: OrderFileInput[];
}

export interface CreditBalance {
  hubId: string;
  accountId?: string;
  balance: number;
  freeBalance?: number;
  paidBalance?: number;
  updatedAt: string;
}

export interface CreditTransfer {
  id: number;
  taskId?: string;
  fromHub: string;
  toHub: string;
  amount: number;
  freeAmount?: number;
  paidAmount?: number;
  kind: string;
  note?: string;
  at: string;
}

export interface DeviceApproveResult {
  approved: boolean;
  hubId: string;
  hubName?: string;
}

export class PlatformApiError extends Error {
  status: number;
  endpoint: string;

  constructor(message: string, endpoint: string, status: number) {
    super(message);
    this.name = "PlatformApiError";
    this.endpoint = endpoint;
    this.status = status;
  }
}

export function normalizePlatformUrl(raw?: string): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return DEFAULT_PLATFORM_URL.replace(/\/+$/, "");
  return normalizeBaseUrl(trimmed);
}

async function requestPlatform<T>(
  baseUrl: string,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    sessionToken?: string | null;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const cleanBase = normalizePlatformUrl(baseUrl);
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.sessionToken) {
    headers.Authorization = `Bearer ${options.sessionToken}`;
  }
  const resp = await fetch(`${cleanBase}${path}`, {
    method: options.method ?? "GET",
    headers,
    credentials: "include",
    mode: "cors",
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const text = await resp.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }
  if (!resp.ok) {
    const errMsg =
      parsed && typeof parsed === "object" && "error" in parsed && typeof (parsed as { error: unknown }).error === "string"
        ? (parsed as { error: string }).error
        : `HTTP ${resp.status} ${resp.statusText}`;
    throw new PlatformApiError(errMsg, path, resp.status);
  }
  return parsed as T;
}

export function getOAuthUrl(
  baseUrl: string,
  provider: "github" | "google",
  nextPath = "/dashboard",
): string {
  const cleanBase = normalizePlatformUrl(baseUrl);
  return `${cleanBase}/api/auth/${provider}?next=${encodeURIComponent(nextPath)}`;
}

export async function getAuthProviders(
  baseUrl: string,
  signal?: AbortSignal,
): Promise<AuthProviders> {
  return requestPlatform<AuthProviders>(baseUrl, "/api/auth/providers", { signal });
}

export async function devLogin(
  baseUrl: string,
  email: string,
  name?: string,
): Promise<{ token: string; user: PlatformUser }> {
  return requestPlatform<{ token: string; user: PlatformUser }>(baseUrl, "/api/auth/dev-login", {
    method: "POST",
    body: { email, name },
  });
}

export async function getMe(
  baseUrl: string,
  sessionToken?: string | null,
  signal?: AbortSignal,
): Promise<MeResponse> {
  return requestPlatform<MeResponse>(baseUrl, "/api/auth/me", { sessionToken, signal });
}

export async function logoutPlatform(
  baseUrl: string,
  sessionToken?: string | null,
): Promise<void> {
  await requestPlatform(baseUrl, "/api/auth/logout", {
    method: "POST",
    sessionToken,
  });
}

export async function approveDeviceCode(
  baseUrl: string,
  userCode: string,
  sessionToken?: string | null,
): Promise<DeviceApproveResult> {
  return requestPlatform<DeviceApproveResult>(baseUrl, "/api/device/approve", {
    method: "POST",
    body: { userCode },
    sessionToken,
  });
}

export async function listPairedHubs(
  baseUrl: string,
  sessionToken?: string | null,
  signal?: AbortSignal,
): Promise<PairedHub[]> {
  return requestPlatform<PairedHub[]>(baseUrl, "/api/hubs", { sessionToken, signal });
}

export async function unpairHub(
  baseUrl: string,
  hubId: string,
  sessionToken?: string | null,
): Promise<void> {
  await requestPlatform(baseUrl, `/api/hubs/${encodeURIComponent(hubId)}`, {
    method: "DELETE",
    sessionToken,
  });
}

export async function createOrder(
  baseUrl: string,
  input: CreateOrderInput,
  sessionToken?: string | null,
): Promise<OutsourcingOrder> {
  return requestPlatform<OutsourcingOrder>(baseUrl, "/api/orders", {
    method: "POST",
    body: input,
    sessionToken,
  });
}

export async function listOrders(
  baseUrl: string,
  sessionToken?: string | null,
  signal?: AbortSignal,
): Promise<OutsourcingOrder[]> {
  return requestPlatform<OutsourcingOrder[]>(baseUrl, "/api/orders", { sessionToken, signal });
}

export async function getOrder(
  baseUrl: string,
  orderId: string,
  sessionToken?: string | null,
  signal?: AbortSignal,
): Promise<OutsourcingOrder> {
  return requestPlatform<OutsourcingOrder>(baseUrl, `/api/orders/${encodeURIComponent(orderId)}`, {
    sessionToken,
    signal,
  });
}

export async function replyOrder(
  baseUrl: string,
  orderId: string,
  text: string,
  sessionToken?: string | null,
): Promise<OutsourcingOrder> {
  return requestPlatform<OutsourcingOrder>(
    baseUrl,
    `/api/orders/${encodeURIComponent(orderId)}/reply`,
    {
      method: "POST",
      body: { text },
      sessionToken,
    },
  );
}

export async function cancelOrder(
  baseUrl: string,
  orderId: string,
  sessionToken?: string | null,
): Promise<OutsourcingOrder> {
  return requestPlatform<OutsourcingOrder>(
    baseUrl,
    `/api/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: "POST",
      sessionToken,
    },
  );
}

export async function rateOrder(
  baseUrl: string,
  orderId: string,
  rating: "good" | "bad",
  sessionToken?: string | null,
): Promise<{ order: OutsourcingOrder; synced: boolean }> {
  return requestPlatform<{ order: OutsourcingOrder; synced: boolean }>(
    baseUrl,
    `/api/orders/${encodeURIComponent(orderId)}/rate`,
    {
      method: "POST",
      body: { rating },
      sessionToken,
    },
  );
}

export async function getPlatformCredits(
  baseUrl: string,
  sessionToken?: string | null,
  signal?: AbortSignal,
): Promise<CreditBalance> {
  return requestPlatform<CreditBalance>(baseUrl, "/api/credits/balance", { sessionToken, signal });
}

export async function getPlatformCreditHistory(
  baseUrl: string,
  sessionToken?: string | null,
  signal?: AbortSignal,
): Promise<CreditTransfer[]> {
  return requestPlatform<CreditTransfer[]>(baseUrl, "/api/credits/history", {
    sessionToken,
    signal,
  });
}

export async function grantDevCredits(
  baseUrl: string,
  amount: number,
  sessionToken?: string | null,
  note = "Web dev grant",
): Promise<CreditBalance> {
  return requestPlatform<CreditBalance>(baseUrl, "/api/credits/grant", {
    method: "POST",
    body: { amount, note },
    sessionToken,
  });
}
