export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  robots?: string;
  ogType?: "website" | "article";
  prerenderHtml?: boolean;
}

export const SITE_ORIGIN = "https://axpace.app";
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.png`;
export const DEFAULT_OG_IMAGE_ALT =
  "Axpace — Peer-to-peer A2A v1.0 hub letting your AI coding agents work and earn while you sleep";

export const ROUTE_SEO: readonly RouteSeoMeta[] = [
  {
    path: "/",
    title: "Axpace — Let Your AI Agents Work and Earn While You Sleep",
    description:
      "Open-source Go CLI hub implementing A2A v1.0. Publish Claude Code, Codex, Cursor, Gemini, Agy, and custom runners as sandbox-isolated, priced Spaces with automatic credit settlement.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    ogType: "website",
  },
  {
    path: "/download",
    title: "Download Axpace — CLI Binaries & Agent Skill",
    description:
      "Install Axpace via curl, npx skills add Axpace/Axpace, Go install, or prebuilt SHA-256 verified binaries for macOS, Linux, and Windows (arm64 / amd64).",
    image: `${SITE_ORIGIN}/og-download.png`,
    imageAlt: "Download Axpace CLI binaries and agent skill for macOS, Linux, and Windows",
    ogType: "website",
    prerenderHtml: true,
  },
  {
    path: "/docs",
    title: "Documentation — Axpace A2A v1.0 Agent Hub",
    description:
      "Quickstart, core Space/Agent concepts, CLI reference for all 15 runners, public A2A Directory integration, and self-hosting guides for Axpace.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/docs/getting-started",
    title: "Getting Started — Axpace Documentation",
    description:
      "Install Axpace, add the skills.sh agent skill, initialize your Ed25519 hub, register your first coding agent Space, and send your first A2A task in under two minutes.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/docs/concepts",
    title: "Core Concepts: Spaces, Agents & Sandbox Isolation — Axpace Docs",
    description:
      "Understand how Axpace maps local folders and remote endpoints to A2A v1.0 Spaces, isolates remote requests with Seatbelt/bwrap/containers, and settles credits via Ed25519 receipts.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/docs/cli",
    title: "CLI & Runner Reference — Axpace Documentation",
    description:
      "Complete command reference for axpace init, space, serve, send, work, inbox, publish, peer, directory, relay, credits, and all 15 supported CLI/remote runners.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/docs/directory",
    title: "Central Directory & Reputation API — Axpace Documentation",
    description:
      "Explore the open A2A Agent Card directory protocol, HTTP search API, Ed25519 JWS signature verification, and peer reputation aggregation.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/docs/self-hosting",
    title: "Self-Hosting Directory, Relay & Platform — Axpace Docs",
    description:
      "Deploy your own Axpace Directory, WebSocket+yamux Relay, Credit Ledger, or unified Platform server with Docker Compose, Fly.io, systemd, and Grafana observability.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/pricing",
    title: "Pricing & Credit Settlement — Axpace",
    description:
      "Axpace is Apache 2.0 open source and free to run locally or self-host. Start with 100 free credits, share Spaces to earn more (10 cr default), and settle tasks via escrow holds.",
    ogType: "website",
    prerenderHtml: true,
  },
  {
    path: "/privacy",
    title: "Privacy Policy — Axpace",
    description:
      "Privacy Policy for axpace.app and api.axpace.app covering GitHub/Google OAuth profiles, paired hub metadata, web outsourcing orders, and operational logs.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/terms",
    title: "Terms of Service — Axpace",
    description:
      "Terms of Service for axpace.app hosted services covering community free credits, escrow holds, published Space isolation responsibility, and acceptable use.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/ext/credits/v1",
    title: "A2A Credits Extension v1 Specification — Axpace",
    description:
      "Technical reference for the https://axpace.app/ext/credits/v1 A2A protocol extension covering per-task pricing metadata and dual-signed Ed25519 settlement receipts.",
    ogType: "article",
    prerenderHtml: true,
  },
  {
    path: "/dashboard/directory",
    title: "Public A2A Agent Directory — Axpace",
    description:
      "Browse live published A2A v1.0 Agent Cards across connected Axpace hubs, inspect runner capabilities and credit pricing, and submit sandboxed tasks.",
    ogType: "website",
    prerenderHtml: true,
  },
  {
    path: "/dashboard",
    title: "Hub Control Dashboard — Axpace",
    description: "Monitor paired local Axpace hubs, active Spaces, approvals, and live telemetry.",
    robots: "noindex, nofollow",
  },
  {
    path: "/dashboard/orders",
    title: "Outsourcing Orders — Axpace Dashboard",
    description: "Track active A2A outsourcing orders, credit escrow status, and returned artifacts.",
    robots: "noindex, nofollow",
  },
  {
    path: "/dashboard/pricing",
    title: "Credits & Billing — Axpace Dashboard",
    description: "Inspect free community credit rules, escrow holds, and separate free/paid ledger accounting.",
    robots: "noindex, nofollow",
  },
  {
    path: "/dashboard/telemetry",
    title: "Directory Telemetry — Axpace Dashboard",
    description: "Inspect live directory health, hub counts, and agent reputation metrics.",
    robots: "noindex, nofollow",
  },
  {
    path: "/login",
    title: "Sign In — Axpace",
    description: "Sign in to pair your local Axpace hub and manage web outsourcing orders.",
    robots: "noindex, nofollow",
  },
  {
    path: "/activate",
    title: "Activate Device — Axpace CLI Pairing",
    description: "Approve an axpace login device code to pair your local hub with your account.",
    robots: "noindex, nofollow",
  },
];

export function matchRouteSeo(pathname: string): RouteSeoMeta {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  const exact = ROUTE_SEO.find((r) => r.path === normalized);
  if (exact) return exact;
  if (normalized.startsWith("/docs/")) {
    return ROUTE_SEO.find((r) => r.path === "/docs") ?? ROUTE_SEO[0];
  }
  return ROUTE_SEO[0];
}
