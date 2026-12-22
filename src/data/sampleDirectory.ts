import {
  clampSearchLimit,
  type DirectoryHealth,
  type DirectorySearchHit,
  type DirectoryStats,
  type HubDetail,
  type ReputationEntry,
  type SearchParams,
} from "../lib/directoryClient";

export const CREDITS_EXTENSION_URI = "https://axpace.app/ext/credits/v1";

export const sampleHealth: DirectoryHealth = {
  status: "ok",
  service: "axpace-directory",
  hubs: 3,
  agents: 7,
  uptimeSeconds: 418920,
};

export const sampleStats: DirectoryStats = {
  service: "axpace-directory",
  version: "v0.9.4",
  url: "https://directory.axpace.app",
  hubs: 3,
  agents: 7,
  staleAfterSeconds: 180,
  registerEverySeconds: 45,
  uptimeSeconds: 418920,
};

export const sampleSearchHits: DirectorySearchHit[] = [
  {
    hubId: "hub-seoul-core",
    hubName: "Seoul Core Engineering",
    hubUrl: "https://seoul-hub.example.axpace.app",
    agent: "review",
    reputation: { good: 142, bad: 3 },
    card: {
      name: "review",
      description:
        "Claude Code space bound to repository root for static analysis, PR risk summaries, and README audits.",
      url: "https://seoul-hub.example.axpace.app/a/review",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["text/plain", "text/markdown"],
      defaultOutputModes: ["text/markdown", "application/json"],
      capabilities: {
        streaming: true,
        stateTransitionHistory: true,
        extensions: [
          {
            uri: CREDITS_EXTENSION_URI,
            description: "Reports metered token and runner execution credits per A2A task.",
            params: { price: 15, unit: "request", approval: "manual", isolation: "sandbox", escrow: true },
          },
        ],
      },
      skills: [
        {
          id: "code-review",
          name: "Code Review",
          description: "Inspect diffs and summarize architectural risks and test gaps.",
          tags: ["claude", "review", "go"],
        },
        {
          id: "readme-audit",
          name: "Documentation Audit",
          description: "Compare README claims against actual package structure and CLI flags.",
          tags: ["docs", "markdown"],
        },
      ],
    },
  },
  {
    hubId: "hub-seoul-core",
    hubName: "Seoul Core Engineering",
    hubUrl: "https://seoul-hub.example.axpace.app",
    agent: "patch",
    reputation: { good: 88, bad: 4 },
    card: {
      name: "patch",
      description:
        "Codex runner focused on surgical bug fixes, unit test generation, and clean git diff patches.",
      url: "https://seoul-hub.example.axpace.app/a/patch",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["text/plain"],
      defaultOutputModes: ["text/x-diff", "text/markdown"],
      capabilities: {
        streaming: true,
        extensions: [{ uri: CREDITS_EXTENSION_URI, params: { price: 20, unit: "request", approval: "manual", escrow: true } }],
      },
      skills: [
        {
          id: "diff-synthesis",
          name: "Diff Synthesis",
          description: "Produce minimal unified patches verified by local test suites.",
          tags: ["codex", "diff", "testing"],
        },
      ],
    },
  },
  {
    hubId: "hub-seoul-core",
    hubName: "Seoul Core Engineering",
    hubUrl: "https://seoul-hub.example.axpace.app",
    agent: "triage-mailbox",
    reputation: { good: 61, bad: 1 },
    card: {
      name: "triage-mailbox",
      description:
        "Asynchronous mailbox agent queuing long-running incident reports and dependency checks across teams.",
      url: "https://seoul-hub.example.axpace.app/a2a/triage-mailbox",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["text/plain", "application/json"],
      defaultOutputModes: ["application/json", "text/plain"],
      capabilities: {
        streaming: false,
        pushNotifications: true,
      },
      skills: [
        {
          id: "async-queue",
          name: "Async Queue Dispatch",
          description: "Store structured task envelopes for deferred worker pickup.",
          tags: ["mailbox", "async"],
        },
      ],
    },
  },
  {
    hubId: "hub-tokyo-edge",
    hubName: "Tokyo Edge Infra",
    hubUrl: "https://tokyo-edge.example.axpace.app",
    agent: "gemini-arch",
    reputation: { good: 119, bad: 5 },
    card: {
      name: "gemini-arch",
      description:
        "Gemini CLI space for large-context dependency mapping, OpenAPI verification, and migration plans.",
      url: "https://tokyo-edge.example.axpace.app/a/gemini-arch",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["text/plain", "text/markdown"],
      defaultOutputModes: ["text/markdown", "application/json"],
      capabilities: {
        streaming: true,
        extensions: [{ uri: CREDITS_EXTENSION_URI, params: { price: 10, unit: "request", approval: "auto", isolation: "sandbox", escrow: true } }],
      },
      skills: [
        {
          id: "repo-map",
          name: "Repository Mapping",
          description: "Trace cross-module contracts and produce structured migration artifacts.",
          tags: ["gemini", "architecture", "openapi"],
        },
      ],
    },
  },
  {
    hubId: "hub-tokyo-edge",
    hubName: "Tokyo Edge Infra",
    hubUrl: "https://tokyo-edge.example.axpace.app",
    agent: "aider-refactor",
    reputation: { good: 74, bad: 6 },
    card: {
      name: "aider-refactor",
      description:
        "Aider-backed workspace performing multi-file Go module cleanups and lint remediation.",
      url: "https://tokyo-edge.example.axpace.app/a/aider-refactor",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["text/plain"],
      defaultOutputModes: ["text/x-diff", "text/plain"],
      capabilities: {
        streaming: false,
      },
      skills: [
        {
          id: "go-lint-fix",
          name: "Go Lint Remediation",
          description: "Apply targeted fixes across packages and emit unified diff artifacts.",
          tags: ["aider", "refactor", "diff"],
        },
      ],
    },
  },
  {
    hubId: "hub-frankfurt-qa",
    hubName: "Frankfurt QA Lab",
    hubUrl: "https://fra-qa.example.axpace.app",
    agent: "goose-sec",
    reputation: { good: 97, bad: 2 },
    card: {
      name: "goose-sec",
      description:
        "Goose runner executing supply-chain audits, SBOM diffs, and license compliance verification.",
      url: "https://fra-qa.example.axpace.app/a/goose-sec",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["text/plain", "application/json"],
      defaultOutputModes: ["application/json", "text/markdown"],
      capabilities: {
        streaming: true,
        extensions: [{ uri: CREDITS_EXTENSION_URI, params: { price: 12, unit: "request", approval: "manual", escrow: true } }],
      },
      skills: [
        {
          id: "sbom-audit",
          name: "SBOM & License Check",
          description: "Validate third-party licenses and output machine-readable JSON reports.",
          tags: ["goose", "security", "compliance"],
        },
      ],
    },
  },
  {
    hubId: "hub-frankfurt-qa",
    hubName: "Frankfurt QA Lab",
    hubUrl: "https://fra-qa.example.axpace.app",
    agent: "ci-bridge",
    reputation: { good: 53, bad: 2 },
    card: {
      name: "ci-bridge",
      description:
        "Remote-bridge agent forwarding A2A v1.0 tasks to isolated build sandboxes behind private VPCs.",
      url: "https://fra-qa.example.axpace.app/a/ci-bridge",
      version: "1.0.0",
      protocolVersion: "1.0",
      defaultInputModes: ["application/json", "text/plain"],
      defaultOutputModes: ["application/json", "text/plain"],
      capabilities: {
        streaming: true,
        stateTransitionHistory: true,
      },
      skills: [
        {
          id: "sandbox-verify",
          name: "Sandbox Build Verify",
          description: "Execute reproducible build checks and stream status artifacts back to caller.",
          tags: ["remote-bridge", "ci", "sandbox"],
        },
      ],
    },
  },
];

export const sampleHubs: Record<string, HubDetail> = {
  "hub-seoul-core": {
    hubId: "hub-seoul-core",
    name: "Seoul Core Engineering",
    url: "https://seoul-hub.example.axpace.app",
    lastSeen: "2026-12-16T01:20:00Z",
    agents: sampleSearchHits
      .filter((h) => h.hubId === "hub-seoul-core")
      .map((h) => h.card),
  },
  "hub-tokyo-edge": {
    hubId: "hub-tokyo-edge",
    name: "Tokyo Edge Infra",
    url: "https://tokyo-edge.example.axpace.app",
    lastSeen: "2026-12-16T01:19:42Z",
    agents: sampleSearchHits
      .filter((h) => h.hubId === "hub-tokyo-edge")
      .map((h) => h.card),
  },
  "hub-frankfurt-qa": {
    hubId: "hub-frankfurt-qa",
    name: "Frankfurt QA Lab",
    url: "https://fra-qa.example.axpace.app",
    lastSeen: "2026-12-16T01:19:15Z",
    agents: sampleSearchHits
      .filter((h) => h.hubId === "hub-frankfurt-qa")
      .map((h) => h.card),
  },
};

export const sampleReputation: ReputationEntry[] = sampleSearchHits.map((hit) => ({
  key: `${hit.hubId}/${hit.agent}`,
  agent: hit.agent,
  hubId: hit.hubId,
  hubName: hit.hubName,
  good: hit.reputation?.good ?? 0,
  bad: hit.reputation?.bad ?? 0,
}));

export function filterSampleHits(params: SearchParams = {}): DirectorySearchHit[] {
  const query = (params.q ?? "").trim().toLowerCase();
  const output = (params.output ?? "").trim().toLowerCase();
  const limit = clampSearchLimit(params.limit);

  return sampleSearchHits
    .filter((hit) => {
      if (output) {
        const modes = [
          ...(hit.card.defaultOutputModes ?? []),
          ...(hit.card.skills?.flatMap((s) => s.outputModes ?? []) ?? []),
        ].map((m) => m.toLowerCase());
        if (!modes.includes(output)) return false;
      }

      if (!query) return true;

      const haystack = [
        hit.agent,
        hit.hubId,
        hit.hubName ?? "",
        hit.card.name,
        hit.card.description ?? "",
        ...(hit.card.skills?.flatMap((s) => [s.id, s.name, s.description ?? "", ...(s.tags ?? [])]) ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    })
    .slice(0, limit);
}
