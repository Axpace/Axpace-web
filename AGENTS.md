# AGENTS.md

## Project Overview

This repository hosts the official web application for **axpace.app**, built with React 19, TypeScript, Vite, Tailwind CSS v4, and deployed to **Cloudflare Workers Static Assets** (`wrangler.jsonc`).

### Linked Upstream Repository

- **Core Repository**: https://github.com/Axpace/Axpace (Apache 2.0, Go 1.26+ CLI Hub & Go Directory Server)
- All CLI examples, Space/Agent concepts, supported runners, A2A Protocol v1.0 specs, and directory API schemas in this web app must stay aligned with `https://github.com/Axpace/Axpace`.
- Install command referenced across docs and landing page:
  - `go install github.com/axpace/axpace/cmd/axpace@latest`
- Supported runners (15): `claude`, `codex`, `agy`, `gemini`, `opencode`, `cursor`, `goose`, `aider`, `exec`, `Custom YAML`, `mailbox`, `remote-a2a`, `remote-bridge`, `human`, `echo`.
- Credits extension URI: `https://axpace.app/ext/credits/v1`.

## Architecture & Routes

- **Deployment**: Cloudflare Workers + Static Assets (`wrangler.jsonc` with `assets.directory: "./dist"` and `assets.not_found_handling: "single-page-application"`).
- **Method A Directory Integration**: The browser directly queries the Go directory server (`https://directory.axpace.app` by default, configurable via `VITE_DIRECTORY_API_URL` or the runtime Endpoint switcher in the UI), which supports `Access-Control-Allow-Origin: *` on `GET`/`OPTIONS`. When the directory server is unreachable or offline, the UI automatically falls back to clearly labeled sample preview data (`src/data/sampleDirectory.ts`).

### Pages & Routes

- `/` — Landing page (`src/pages/LandingPage.tsx`, isometric illustrations and demos in `src/landing/`, marketing shell `src/components/Layout.tsx` styled by `src/pages/LandingPage.css`)
- `/docs`, `/docs/:slug` — Documentation guides (`src/pages/DocsPage.tsx`, `src/data/docs.ts`)
- `/dashboard` — Dedicated dashboard console (`src/components/DashboardLayout.tsx`):
  - `/dashboard` — Paired/local hub control panel (`src/pages/DashboardPage.tsx`, `src/components/HubControlPanel.tsx`)
  - `/dashboard/directory` — Public A2A Agent Card search & web outsourcing order modal (`src/pages/DirectoryPage.tsx`, `src/components/OrderModal.tsx`)
  - `/dashboard/orders` — Buyer outsourcing orders, escrow status, artifacts, and ratings (`src/pages/OrdersPage.tsx`)
  - `/dashboard/pricing` — Embedded credit pricing & coming-soon purchase/payout schedule (`src/pages/PricingPage.tsx`)
  - `/dashboard/telemetry` — Directory telemetry & reputation (`TelemetryPage` in `src/pages/DashboardPage.tsx`)
- `/pricing` — Public credit pricing & monetization roadmap (`src/pages/PricingPage.tsx`)
- `/directory`, `/orders` — Redirect to `/dashboard/directory` and `/dashboard/orders`
- `/login` — OAuth / dev sign-in (`src/pages/LoginPage.tsx`)
- `/activate` — `axpace login` device pairing code approval (`src/pages/ActivatePage.tsx`)
- `/ext/credits/v1` — A2A Credits Extension v1 reference (`src/pages/CreditsExtensionPage.tsx`)

### Go Directory HTTP API Contract (`src/lib/directoryClient.ts`)

- `GET /healthz` -> `{ status, service, hubs, agents, uptimeSeconds }`
- `GET /v1/stats` -> `{ service, version, url, hubs, agents, staleAfterSeconds, registerEverySeconds, uptimeSeconds }`
- `GET /v1/search?q=<query>&output=<mime>&limit=<N>` (clamped to `1..30`)
- `GET /v1/hubs/{hubId}` -> `{ hubId, name?, url, agents: A2AAgentCard[], lastSeen }`
- `GET /v1/reputation` -> normalized per-agent `good` / `bad` counts

## Key Files & Conventions

- `src/components/AxpaceIcon.tsx` & `public/axpace-icon.svg` / `public/favicon.svg` — Canonical triangle + isometric cube brand icon. Reuse `AxpaceIcon` / `AxpaceSvgNested` rather than drawing custom brand marks.
- `src/index.css` & `src/pages/LandingPage.css` & `src/styles/dashboard.css` — Unified light editorial theme (`#f8f9fb` paper, `#ffffff` surface, `#eef0f4` well, `#10131a` ink, `#565e6e` ink-2, `#dfe3ea` rule, `#1e4fd6` cobalt, `#0f8a5f` emerald, `#12151e` obsidian for terminal/code blocks). Style components using these CSS custom properties so all pages stay visually consistent.
- `src/context/LocaleContext.tsx` — Bilingual `EN` / `KO` support (`t(en, ko)`). Keep user-facing strings localized in both languages.
- `src/context/DirectoryContext.tsx` — Manages `baseUrl`, `dataSourceMode` (`auto` | `live` | `demo`), connection probing, and API telemetry traces.
- Fonts: Self-hosted `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono` (do not add external Google Fonts `<link>` tags).

## Commands

```bash
npm run dev         # Start local Vite dev server
npm run test        # Run Vitest unit tests (src/lib/directoryClient.test.ts)
npm run typecheck   # Run TypeScript compiler check (tsc -b)
npm run build       # Typecheck + production Vite build into ./dist
npm run cf:dry-run  # Validate Cloudflare Workers Static Assets packaging
npm run deploy      # Build and deploy to Cloudflare Workers
```
