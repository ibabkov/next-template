# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## What this is

A starter template for Next.js (App Router) + React + TypeScript projects. It is intentionally minimal; placeholders (`APP_TITLE`, `APP_DESCRIPTION`, `DISPLAY_APP_TITLE` in `src/shared/constants/app.ts` and `README.md`, the `name` in `package.json`) and `TODO` comments are meant to be replaced by whoever instantiates the template — leave them as placeholders when working on the template itself.

## Commands

```bash
npm run start:dev      # dev server (next dev --webpack) on http://localhost:3000
npm run build          # production build (next build --webpack)
npm run start:prod     # serve the production build
npm run lint           # eslint (flat config, only lints src/**)
npm test               # jest, through next/jest (see jest.config.js)
npm run test:watch     # jest --watch
npm run format         # prettier --write .
npm run format:check   # prettier --check .
npm run update         # npm-check-updates (targets latest, see .ncurc.json)
```

- Tests sit in a `__tests__/` folder beside the code they cover. Jest runs two projects: `node` for the plain TypeScript layers listed in `jest.config.js`, `jsdom` for everything that renders React.
- There is no standalone typecheck script; type errors surface through `npm run build` (or `npx tsc --noEmit`).
- CI (`.github/workflows/ci.yml`) runs `npm ci`, `lint`, `test`, `format:check`, `build` on Node 24 — run those four before considering a change done.
- Node >= 24 and npm >= 10 are enforced (`engine-strict=true` in `.npmrc`).
- Husky is installed via `prepare`, but no git hooks are defined.
