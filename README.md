# DevContext

CLI + web UI to capture and share reproducible development environment context with diagnostics.

## Highlights
- Dual interfaces: `npx devcontext` for terminals and a React dashboard for visual reports.
- Automatic context capture (system, runtime, VS Code/Augment, git, network) with health scoring.
- Feedback flow: submit, view history, and export; data lives in `feedback.json` on disk.
- Privacy-first: no telemetry; git remotes are sanitized and data stays local.
- Shareable formats: pretty, JSON, Markdown, Slack, or YAML; optional clipboard copy.

## Requirements
- Node.js 16+
- npm
- Free ports: 3000 (frontend) and 3001 (API)

## Quick Start (local)
```bash
npm install
npm run dev          # API on 3001, frontend on 3000 with proxy
# or ./start.sh
open http://localhost:3000
```
- Health check: http://localhost:3001/api/health
- Feedback is stored locally in `feedback.json`.

## CLI
```bash
npx devcontext --json       # script-friendly output
npx devcontext --markdown   # GitHub-ready markdown
npx devcontext --slack      # Slack formatting (combine with --copy)
npx devcontext --diagnose   # health checks + fixes
npx devcontext --minimal    # fastest capture
```
Other flags: `--project`, `--yaml`, `--copy`, `--no-color`, `--quiet`, `--help`.

## Scripts
- `npm run dev` – start API + frontend in watch mode.
- `npm run dev:server` – API only (port 3001).
- `npm run dev:client` – frontend only (port 3000, proxied `/api`).
- `npm run build` – production bundle to `dist/`.
- `npm run preview` – serve the built UI locally.
- `npm run cli` – run the CLI directly.

## Production
1. Build UI: `VITE_API_URL=https://api.example.com npm run build` (defaults to http://localhost:3001).
2. Serve `dist/` with your static host/CDN (or `npx serve dist` for a quick host).
3. Run the API: `PORT=3001 NODE_ENV=production node server/index.js`.
4. Persist `feedback.json` (mount a volume/path) if deploying the API.

## API
- `GET /api/health` – server status.
- `GET /api/context` – full system context + diagnostics.
- `POST /api/feedback` – save feedback + context (JSON body).
- `GET /api/feedback` – list saved feedback.
- `GET /api/feedback/export` – download all feedback as JSON.

## Troubleshooting
See `TROUBLESHOOTING.md` for common fixes (ports, dependencies, feedback storage).
