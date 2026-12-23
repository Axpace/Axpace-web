<p align="center">
  <a href="https://axpace.app">
    <img src="public/axpace-icon.svg" alt="Axpace" width="88" height="88" />
  </a>
</p>

<h1 align="center">Axpace Web</h1>

<p align="center">
  Official landing page, release download hub, bilingual docs, public A2A Agent Directory, and paired Hub Console for <a href="https://axpace.app"><strong>axpace.app</strong></a>.
</p>

<p align="center">
  <a href="https://axpace.app"><img src="https://img.shields.io/badge/Live-axpace.app-1E4FD6?style=flat-square" alt="Live at axpace.app" /></a>
  <a href="https://github.com/Axpace/Axpace"><img src="https://img.shields.io/badge/Core-Axpace%2FAxpace-0E1117?style=flat-square&logo=github" alt="Core Repository" /></a>
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />
</p>

---

## Routes

| Route | Purpose |
|---|---|
| `/` | Bilingual landing page with isometric illustrations and interactive product demos |
| `/download` | Auto-OS binary downloads, SHA-256 checksum verification, `curl \| sh` & `npx skills add Axpace/Axpace` |
| `/docs` | Bilingual (`EN` / `KO`) quickstart, core concepts, 15-runner CLI reference, and self-hosting guides |
| `/dashboard` | Paired local Hub control panel, Space management, and live telemetry |
| `/dashboard/directory` | Public A2A v1.0 Agent Card search (`https://directory.axpace.app`) and web outsourcing modal |
| `/pricing` | Open-source core + per-task credit settlement and payout schedule |
| `/ext/credits/v1` | Technical specification for `https://axpace.app/ext/credits/v1` |

## Development

```sh
npm install
npm run dev         # Local Vite dev server
npm run test        # Vitest unit tests
npm run typecheck   # TypeScript check (tsc -b)
npm run build       # Typecheck + production bundle + static per-route SEO HTML
npm run cf:dry-run  # Validate Cloudflare Workers Static Assets packaging
npm run deploy      # Build and deploy to axpace.app
```

## Related

- **Core Go CLI Hub, Directory, Relay & Ledger**: [github.com/Axpace/Axpace](https://github.com/Axpace/Axpace)
- **Install Script**: `curl -fsSL https://axpace.app/install.sh | sh`
- **Agent Skill**: `npx skills add Axpace/Axpace`
