export interface DirectoryHealth {
  status: string;
  service: string;
  hubs: number;
  agents: number;
  uptimeSeconds: number;
}

export interface DirectoryStats {
  service: string;
  version: string;
  url: string;
  hubs: number;
  agents: number;
  staleAfterSeconds: number;
  registerEverySeconds: number;
  uptimeSeconds: number;
}

export interface A2AAgentSkill {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  examples?: string[];
  inputModes?: string[];
  outputModes?: string[];
}

export interface A2AAgentExtension {
  uri: string;
  description?: string;
  required?: boolean;
  params?: Record<string, unknown>;
}

export interface A2AAgentInterface {
  url: string;
  protocolBinding?: string;
}

export interface A2AAgentCard {
  name: string;
  description?: string;
  url?: string;
  supportedInterfaces?: A2AAgentInterface[];
  version?: string;
  protocolVersion?: string;
  documentationUrl?: string;
  defaultInputModes?: string[];
  defaultOutputModes?: string[];
  capabilities?: {
    streaming?: boolean;
    pushNotifications?: boolean;
    stateTransitionHistory?: boolean;
    extensions?: A2AAgentExtension[];
  };
  skills?: A2AAgentSkill[];
  provider?: {
    organization?: string;
    url?: string;
  };
}

export const CREDITS_EXTENSION_URI = "https://axpace.app/ext/credits/v1";

export interface CreditsMeta {
  hasCredits: boolean;
  price: number;
  unit: string;
  approval?: string;
  isolation?: string;
  concurrent?: number;
  escrow?: boolean;
  ledgerUrl?: string;
}

export function resolveAgentUrl(
  card: A2AAgentCard | undefined,
  hubUrl: string,
  agentName: string,
): string {
  const ifaceUrl = card?.supportedInterfaces?.[0]?.url?.trim();
  if (ifaceUrl) return ifaceUrl;
  const legacyUrl = card?.url?.trim();
  if (legacyUrl) return legacyUrl;
  const cleanHub = normalizeBaseUrl(hubUrl);
  return `${cleanHub}/a/${encodeURIComponent(agentName)}`;
}

export function extractCreditsMeta(card: A2AAgentCard | undefined): CreditsMeta {
  const ext = card?.capabilities?.extensions?.find((e) => e.uri === CREDITS_EXTENSION_URI);
  if (!ext) {
    return { hasCredits: false, price: 0, unit: "request" };
  }
  const params = ext.params ?? {};
  const rawPrice = params.price;
  const price =
    typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice >= 0
      ? Math.floor(rawPrice)
      : 0;
  return {
    hasCredits: true,
    price,
    unit: typeof params.unit === "string" && params.unit ? params.unit : "request",
    approval: typeof params.approval === "string" ? params.approval : undefined,
    isolation: typeof params.isolation === "string" ? params.isolation : undefined,
    concurrent:
      typeof params.concurrent === "number" && Number.isFinite(params.concurrent)
        ? params.concurrent
        : undefined,
    escrow: typeof params.escrow === "boolean" ? params.escrow : undefined,
    ledgerUrl: typeof params.ledgerUrl === "string" ? params.ledgerUrl : undefined,
  };
}

export interface ReputationScore {
  good: number;
  bad: number;
}

export interface DirectorySearchHit {
  hubId: string;
  hubName?: string;
  hubUrl: string;
  agent: string;
  card: A2AAgentCard;
  reputation?: ReputationScore;
}

export interface HubDetail {
  hubId: string;
  name?: string;
  url: string;
  agents: A2AAgentCard[];
  lastSeen: string;
}

export interface ReputationEntry {
  key: string;
  agent: string;
  hubId?: string;
  hubName?: string;
  good: number;
  bad: number;
}

export interface SearchParams {
  q?: string;
  output?: string;
  limit?: number;
}

export interface RequestTrace {
  id: string;
  endpoint: string;
  status: number | "ERR";
  latencyMs: number;
  ok: boolean;
  timestamp: string;
  error?: string;
}

export class DirectoryApiError extends Error {
  status: number | null;
  endpoint: string;

  constructor(message: string, endpoint: string, status: number | null = null) {
    super(message);
    this.name = "DirectoryApiError";
    this.endpoint = endpoint;
    this.status = status;
  }
}

export const DEFAULT_DIRECTORY_URL =
  import.meta.env.VITE_DIRECTORY_API_URL?.trim() || "https://directory.axpace.app";

export function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return DEFAULT_DIRECTORY_URL.replace(/\/+$/, "");
  return trimmed.replace(/\/+$/, "");
}

export function clampSearchLimit(limit?: number): number {
  if (typeof limit !== "number" || !Number.isFinite(limit)) return 30;
  const rounded = Math.floor(limit);
  if (rounded < 1) return 1;
  if (rounded > 30) return 30;
  return rounded;
}

export async function fetchDirectoryJson<T>(
  baseUrl: string,
  path: string,
  options?: {
    timeoutMs?: number;
    signal?: AbortSignal;
    onTrace?: (trace: RequestTrace) => void;
  },
): Promise<T> {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const url = `${cleanBase}${path}`;
  const timeoutMs = options?.timeoutMs ?? 4500;
  const controller = new AbortController();
  const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();

  let timedOut = false;
  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  options?.signal?.addEventListener("abort", onExternalAbort);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      mode: "cors",
      signal: controller.signal,
    });

    const elapsed = Math.round(
      (typeof performance !== "undefined" ? performance.now() : Date.now()) - startedAt,
    );

    if (!response.ok) {
      options?.onTrace?.({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        endpoint: path,
        status: response.status,
        latencyMs: elapsed,
        ok: false,
        timestamp: new Date().toISOString(),
        error: `HTTP ${response.status} ${response.statusText}`,
      });
      throw new DirectoryApiError(
        `Directory request failed with HTTP ${response.status}`,
        path,
        response.status,
      );
    }

    const data = (await response.json()) as T;
    options?.onTrace?.({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      endpoint: path,
      status: response.status,
      latencyMs: elapsed,
      ok: true,
      timestamp: new Date().toISOString(),
    });
    return data;
  } catch (err) {
    const elapsed = Math.round(
      (typeof performance !== "undefined" ? performance.now() : Date.now()) - startedAt,
    );
    if (err instanceof DirectoryApiError) {
      throw err;
    }
    const message = timedOut
      ? `Request timed out after ${timeoutMs}ms`
      : err instanceof Error
        ? err.message
        : "Network request failed";

    options?.onTrace?.({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      endpoint: path,
      status: "ERR",
      latencyMs: elapsed,
      ok: false,
      timestamp: new Date().toISOString(),
      error: message,
    });
    throw new DirectoryApiError(message, path, null);
  } finally {
    globalThis.clearTimeout(timer);
    options?.signal?.removeEventListener("abort", onExternalAbort);
  }
}

export async function getDirectoryHealth(
  baseUrl: string,
  options?: { timeoutMs?: number; signal?: AbortSignal; onTrace?: (trace: RequestTrace) => void },
): Promise<DirectoryHealth> {
  return fetchDirectoryJson<DirectoryHealth>(baseUrl, "/healthz", options);
}

export async function getDirectoryStats(
  baseUrl: string,
  options?: { timeoutMs?: number; signal?: AbortSignal; onTrace?: (trace: RequestTrace) => void },
): Promise<DirectoryStats> {
  return fetchDirectoryJson<DirectoryStats>(baseUrl, "/v1/stats", options);
}

export function buildSearchPath(params: SearchParams = {}): string {
  const sp = new URLSearchParams();
  if (params.q && params.q.trim()) {
    sp.set("q", params.q.trim());
  }
  if (params.output && params.output.trim()) {
    sp.set("output", params.output.trim());
  }
  sp.set("limit", String(clampSearchLimit(params.limit)));
  return `/v1/search?${sp.toString()}`;
}

export async function searchDirectory(
  baseUrl: string,
  params: SearchParams = {},
  options?: { timeoutMs?: number; signal?: AbortSignal; onTrace?: (trace: RequestTrace) => void },
): Promise<DirectorySearchHit[]> {
  const path = buildSearchPath(params);
  const raw = await fetchDirectoryJson<
    DirectorySearchHit[] | { results?: DirectorySearchHit[]; items?: DirectorySearchHit[] }
  >(baseUrl, path, options);

  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.results)) return raw.results;
  if (raw && Array.isArray(raw.items)) return raw.items;
  return [];
}

export async function getHubDetail(
  baseUrl: string,
  hubId: string,
  options?: { timeoutMs?: number; signal?: AbortSignal; onTrace?: (trace: RequestTrace) => void },
): Promise<HubDetail> {
  const encodedId = encodeURIComponent(hubId);
  return fetchDirectoryJson<HubDetail>(baseUrl, `/v1/hubs/${encodedId}`, options);
}

function toSafeCount(val: unknown): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
}

export function normalizeReputationResponse(payload: unknown): ReputationEntry[] {
  if (!payload) return [];

  if (Array.isArray(payload)) {
    return payload
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item, idx) => {
        const agent = String(item.agent ?? item.name ?? item.id ?? `agent-${idx}`);
        const hubId = typeof item.hubId === "string" ? item.hubId : undefined;
        const hubName = typeof item.hubName === "string" ? item.hubName : undefined;
        return {
          key: hubId ? `${hubId}:${agent}` : agent,
          agent,
          hubId,
          hubName,
          good: toSafeCount(item.good),
          bad: toSafeCount(item.bad),
        };
      });
  }

  if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.reputation)) return normalizeReputationResponse(obj.reputation);
    if (Array.isArray(obj.agents)) return normalizeReputationResponse(obj.agents);
    if (Array.isArray(obj.items)) return normalizeReputationResponse(obj.items);

    const source =
      obj.reputation && typeof obj.reputation === "object" && !Array.isArray(obj.reputation)
        ? (obj.reputation as Record<string, unknown>)
        : obj;

    return Object.entries(source)
      .filter(([, value]) => Boolean(value && typeof value === "object"))
      .map(([key, value]) => {
        const score = value as Record<string, unknown>;
        const slashIdx = key.indexOf("/");
        const hubId =
          typeof score.hubId === "string"
            ? score.hubId
            : slashIdx > 0
              ? key.slice(0, slashIdx)
              : undefined;
        const agent =
          typeof score.agent === "string"
            ? score.agent
            : slashIdx > 0
              ? key.slice(slashIdx + 1)
              : key;
        return {
          key,
          agent,
          hubId,
          hubName: typeof score.hubName === "string" ? score.hubName : undefined,
          good: toSafeCount(score.good),
          bad: toSafeCount(score.bad),
        };
      });
  }

  return [];
}

export async function getDirectoryReputation(
  baseUrl: string,
  options?: { timeoutMs?: number; signal?: AbortSignal; onTrace?: (trace: RequestTrace) => void },
): Promise<ReputationEntry[]> {
  const payload = await fetchDirectoryJson<unknown>(baseUrl, "/v1/reputation", options);
  return normalizeReputationResponse(payload);
}
