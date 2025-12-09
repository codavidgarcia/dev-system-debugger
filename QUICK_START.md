# Quick Start

The shortest path to run DevContext locally and ship your first report.

## 1) Install
```bash
npm install
```

## 2) Run
```bash
npm run dev          # starts API (3001) + frontend (3000)
# or ./start.sh
```
Open http://localhost:3000 and confirm http://localhost:3001/api/health returns `ok`.

## 3) Submit feedback (UI)
- Fill type, severity, title, and description.
- Context is auto-captured; attach a screenshot if needed.
- Submit. The entry is stored in `feedback.json` and visible under **View Feedback** (export available).

## 4) CLI alternative
```bash
npx devcontext              # pretty output
npx devcontext --markdown   # GitHub-ready
npx devcontext --diagnose   # health checks + fixes
npx devcontext --slack --copy
```

## 5) Verify
- UI loads and shows system context.
- Health endpoint responds.
- `feedback.json` updates after a submission.
- CLI prints context without errors.

## Useful scripts
- `npm run dev:server` – API only.
- `npm run dev:client` – frontend only.
- `npm run build` – bundle UI to `dist/`.
- `npm run preview` – serve the bundle locally.

Need help? Check `TROUBLESHOOTING.md`.
