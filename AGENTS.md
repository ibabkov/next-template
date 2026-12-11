# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## What this is

A starter template for Next.js (App Router) + React + TypeScript projects. It is intentionally minimal; placeholders (`APP_TITLE`, `APP_DESCRIPTION`, `DISPLAY_APP_TITLE` in `src/shared/constants/app.ts` and `README.md`, the `name` in `package.json`) and `TODO` comments are meant to be replaced by whoever instantiates the template — leave them as placeholders when working on the template itself.

## Commands

```bash
npm run start:dev      # dev server on http://localhost:3000
npm run build          # production build
npm run start:prod     # serve the production build
npm run lint           # eslint (flat config, only lints src/**)
npm test               # jest, through next/jest (see jest.config.js)
npm run test:watch     # jest --watch
npm run format         # prettier --write .
npm run format:check   # prettier --check .
npm run update         # npm-check-updates (targets latest, see .ncurc.json)
```

- Tests sit in a `__tests__/` folder beside the code they cover. Jest runs two projects: `node` for the plain TypeScript layers listed in `jest.config.js`, `jsdom` for everything that renders React.
- No test downloads a model: `jest.config.js` replaces three.js's glTF loader with the fake in `src/shared/testing/`.
- There is no standalone typecheck script; type errors surface through `npm run build` (or `npx tsc --noEmit`).
- CI (`.github/workflows/ci.yml`) runs `npm ci`, `lint`, `test`, `format:check`, `build` on Node 24 — run those four before considering a change done.
- Node >= 24 and npm >= 10 are enforced (`engine-strict=true` in `.npmrc`).
- A husky `pre-push` hook runs `lint` and `test`; nothing runs on commit.

## Lint rules

ESLint enforces the architecture. The rules live in `eslint/`, one concern per file:

| File            | Enforces                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------- |
| `boundaries.js` | The import allow-list: what each layer may import, from the project and from packages          |
| `callBans.js`   | What each layer may not call, such as `.spawn()` outside prefabs or `useFrame` in a controller |
| `tests.js`      | Test guardrails: no mocks of project modules, no snapshots, no lookups by position             |

- A layer is a folder of a module (`src/shared` or `src/scenes/<name>`). A file outside every known layer is an error.
- The project's own messages have three parts: what is wrong, why, and the fix. Follow the fix; do not disable the rule.
- A new package or folder is denied until its row in `boundaries.js` changes. Changing a row is an architecture decision: ask first.
