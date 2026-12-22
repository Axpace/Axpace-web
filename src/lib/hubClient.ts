import type { CreditBalance, CreditTransfer } from "./platformClient";
import { normalizePlatformUrl } from "./platformClient";

export type HubTarget =
  | {
      mode: "local";
      baseUrl: string;
      token: string;
    }
  | {
      mode: "remote";
      platformUrl: string;
      hubId: string;
      sessionToken?: string | null;
    };

export interface HubInfo {
  hubId: string;
  socket: string;
  spaces: string[];
  publicUrl?: string;
  name?: string;
  published?: string[];
  relayUrl?: string;
  directoryUrl?: string;
  ledgerUrl?: string;
  pendingApprovals: number;
}

export interface SpaceIsolation {
  mode?: "process" | "sandbox" | "container" | string;
  runtime?: string;
  image?: string;
  network?: string;
  memory?: string;
  cpus?: string;
  pidsLimit?: number;
  readOnly?: boolean;
  passEnv?: string[];
}

export interface SpaceApproval {
  default?: "manual" | "auto" | "deny" | string;
  rules?: Array<{ from: string; action: string }>;
  limits?: {
    perPeerPerDay?: number;
    concurrent?: number;
    maxInputMB?: number;
    pendingHours?: number;
  };
}

export interface SpacePublish {
  skill?: string;
  tags?: string[];
  output?: string[];
  input?: string[];
  examples?: string[];
  approval: SpaceApproval;
  price?: number;
  isolation?: SpaceIsolation;
}

export interface SpaceInfo {
  name: string;
  runner: string;
  cwd?: string;
  model?: string;
  bin?: string;
  args?: string[];
  remoteUrl?: string;
  description: string;
  url: string;
  publicUrl?: string;
  publish?: SpacePublish;
}

export interface CreateSpaceInput {
  name: string;
  runner: string;
  description?: string;
  cwd?: string;
  model?: string;
  bin?: string;
  args?: string[];
  url?: string;
}

export interface PendingApproval {
  taskId: string;
  agent: string;
  sender: string;
  status: string;
  reason?: string;
  createdAt: string;
  text: string;
  files?: string[];
}

export interface WorkItem {
  taskId: string;
  contextId?: string;
  space: string;
  from?: string;
  text: string;
  status: string;
  createdAt: string;
  files?: string[];
}

export interface HubTaskRecord {
  space: string;
  task: {
    id: string;
    contextId?: string;
    status: {
      state: string;
      message?: {
        parts?: Array<{ text?: string; filename?: string }>;
      };
      timestamp?: string;
    };
    artifacts?: Array<{
      artifactId?: string;
      id?: string;
      name?: string;
    }>;
  };
}

export interface TaskArtifactSummary {
  id: string;
  name?: string;
  parts: Array<{
    index: number;
    kind: string;
    filename?: string;
    mediaType?: string;
    size?: number;
    textPreview?: string;
    url?: string;
  }>;
}

export class HubApiError extends Error {
  status: number;
  endpoint: string;

  constructor(message: string, endpoint: string, status: number) {
    super(message);
    this.name = "HubApiError";
    this.endpoint = endpoint;
    this.status = status;
  }
}

export function resolveHubApiBase(target: HubTarget): string {
  if (target.mode === "local") {
    return target.baseUrl.trim().replace(/\/+$/, "");
  }
  return `${normalizePlatformUrl(target.platformUrl)}/api/hubs/${encodeURIComponent(target.hubId)}/control`;
}

function buildHubHeaders(target: HubTarget, hasBody: boolean): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }
  if (target.mode === "local" && target.token.trim()) {
    headers.Authorization = `Bearer ${target.token.trim()}`;
  } else if (target.mode === "remote" && target.sessionToken) {
    headers.Authorization = `Bearer ${target.sessionToken}`;
  }
  return headers;
}

async function requestHub<T>(
  target: HubTarget,
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const base = resolveHubApiBase(target);
  const resp = await fetch(`${base}${path}`, {
    method: options.method ?? "GET",
    headers: buildHubHeaders(target, options.body !== undefined),
    credentials: target.mode === "remote" ? "include" : "omit",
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
    const msg =
      parsed && typeof parsed === "object" && "error" in parsed && typeof (parsed as { error: unknown }).error === "string"
        ? (parsed as { error: string }).error
        : text.trim() || `HTTP ${resp.status} ${resp.statusText}`;
    throw new HubApiError(msg, path, resp.status);
  }
  return parsed as T;
}

export function getHubInfo(target: HubTarget, signal?: AbortSignal): Promise<HubInfo> {
  return requestHub<HubInfo>(target, "/axpace/api/hub", { signal });
}

export function listSpaces(target: HubTarget, signal?: AbortSignal): Promise<SpaceInfo[]> {
  return requestHub<SpaceInfo[]>(target, "/axpace/api/spaces", { signal });
}

export function createSpace(target: HubTarget, input: CreateSpaceInput): Promise<SpaceInfo> {
  return requestHub<SpaceInfo>(target, "/axpace/api/spaces", {
    method: "POST",
    body: input,
  });
}

export function updateSpace(
  target: HubTarget,
  name: string,
  patch: Partial<Pick<CreateSpaceInput, "description" | "cwd" | "model" | "bin" | "args" | "url">>,
): Promise<SpaceInfo> {
  return requestHub<SpaceInfo>(target, `/axpace/api/spaces/${encodeURIComponent(name)}`, {
    method: "PATCH",
    body: patch,
  });
}

export function deleteSpace(target: HubTarget, name: string): Promise<{ removed: string }> {
  return requestHub<{ removed: string }>(target, `/axpace/api/spaces/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
}

export function publishSpace(
  target: HubTarget,
  name: string,
  publish: SpacePublish,
): Promise<SpaceInfo> {
  return requestHub<SpaceInfo>(
    target,
    `/axpace/api/spaces/${encodeURIComponent(name)}/publish`,
    {
      method: "PUT",
      body: publish,
    },
  );
}

export function unpublishSpace(target: HubTarget, name: string): Promise<SpaceInfo> {
  return requestHub<SpaceInfo>(
    target,
    `/axpace/api/spaces/${encodeURIComponent(name)}/publish`,
    {
      method: "DELETE",
    },
  );
}

export function listApprovals(target: HubTarget, signal?: AbortSignal): Promise<PendingApproval[]> {
  return requestHub<PendingApproval[]>(target, "/axpace/api/approvals", { signal });
}

export function decideApproval(
  target: HubTarget,
  taskId: string,
  action: "approve" | "reject",
  reason = "",
): Promise<{ task: string; approved: boolean }> {
  return requestHub<{ task: string; approved: boolean }>(
    target,
    `/axpace/api/approvals/${encodeURIComponent(taskId)}/${action}`,
    {
      method: "POST",
      body: { reason },
    },
  );
}

export function listWork(
  target: HubTarget,
  status = "pending",
  signal?: AbortSignal,
): Promise<WorkItem[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return requestHub<WorkItem[]>(target, `/axpace/api/work${qs}`, { signal });
}

export function claimWork(target: HubTarget, taskId: string): Promise<WorkItem> {
  return requestHub<WorkItem>(target, `/axpace/api/work/${encodeURIComponent(taskId)}/claim`, {
    method: "POST",
    body: {},
  });
}

export function doneWork(target: HubTarget, taskId: string, text: string): Promise<unknown> {
  return requestHub(target, `/axpace/api/work/${encodeURIComponent(taskId)}/done`, {
    method: "POST",
    body: { text },
  });
}

export function askWork(target: HubTarget, taskId: string, question: string): Promise<unknown> {
  return requestHub(target, `/axpace/api/work/${encodeURIComponent(taskId)}/ask`, {
    method: "POST",
    body: { question },
  });
}

export function failWork(target: HubTarget, taskId: string, error: string): Promise<unknown> {
  return requestHub(target, `/axpace/api/work/${encodeURIComponent(taskId)}/fail`, {
    method: "POST",
    body: { error },
  });
}

export function listTasks(
  target: HubTarget,
  limit = 20,
  signal?: AbortSignal,
): Promise<HubTaskRecord[]> {
  return requestHub<HubTaskRecord[]>(target, `/axpace/api/tasks?limit=${limit}`, { signal });
}

export function listTaskArtifacts(
  target: HubTarget,
  taskId: string,
  signal?: AbortSignal,
): Promise<TaskArtifactSummary[]> {
  return requestHub<TaskArtifactSummary[]>(
    target,
    `/axpace/api/tasks/${encodeURIComponent(taskId)}/artifacts`,
    { signal },
  );
}

export async function downloadArtifact(
  target: HubTarget,
  taskId: string,
  artifactId: string,
  partIndex: number,
): Promise<Blob> {
  const base = resolveHubApiBase(target);
  const path = `/axpace/api/tasks/${encodeURIComponent(taskId)}/artifacts/${encodeURIComponent(artifactId)}/${partIndex}`;
  const resp = await fetch(`${base}${path}`, {
    method: "GET",
    headers: buildHubHeaders(target, false),
    credentials: target.mode === "remote" ? "include" : "omit",
    mode: "cors",
  });
  if (!resp.ok) {
    throw new HubApiError(`Download failed (HTTP ${resp.status})`, path, resp.status);
  }
  return resp.blob();
}

export function getHubCreditBalance(
  target: HubTarget,
  signal?: AbortSignal,
): Promise<CreditBalance> {
  return requestHub<CreditBalance>(target, "/axpace/api/credits/balance", { signal });
}

export function getHubCreditHistory(
  target: HubTarget,
  signal?: AbortSignal,
): Promise<CreditTransfer[]> {
  return requestHub<CreditTransfer[]>(target, "/axpace/api/credits/history", { signal });
}

export interface HubEventMessage {
  event: string;
  data: unknown;
}

export function subscribeHubEvents(
  target: HubTarget,
  onEvent: (msg: HubEventMessage) => void,
  onStateChange?: (connected: boolean) => void,
): () => void {
  const controller = new AbortController();
  const base = resolveHubApiBase(target);
  const headers = buildHubHeaders(target, false);
  headers.Accept = "text/event-stream";

  void (async () => {
    try {
      const resp = await fetch(`${base}/axpace/api/events`, {
        method: "GET",
        headers,
        credentials: target.mode === "remote" ? "include" : "omit",
        mode: "cors",
        signal: controller.signal,
      });
      if (!resp.ok || !resp.body) {
        onStateChange?.(false);
        return;
      }
      onStateChange?.(true);
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (!controller.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let sepIdx = buf.indexOf("\n\n");
        while (sepIdx >= 0) {
          const rawBlock = buf.slice(0, sepIdx);
          buf = buf.slice(sepIdx + 2);
          let eventName = "message";
          const dataLines: string[] = [];
          for (const line of rawBlock.split("\n")) {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trim());
            }
          }
          if (dataLines.length > 0) {
            const joined = dataLines.join("\n");
            let parsed: unknown = joined;
            try {
              parsed = JSON.parse(joined);
            } catch {
              // keep raw string
            }
            onEvent({ event: eventName, data: parsed });
          }
          sepIdx = buf.indexOf("\n\n");
        }
      }
    } catch {
      // Ignore abort errors
    } finally {
      onStateChange?.(false);
    }
  })();

  return () => controller.abort();
}
