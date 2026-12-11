# APP_TITLE

APP_DESCRIPTION

## Before starting

- Remove all TODOs
- Change APP_TITLE, APP_DESCRIPTION in README.md
- Change name in package.json
- Remove this section

## What this is

A template for 3D web apps that stay maintainable as they grow:

- **Next.js** (App Router), **React** and **TypeScript**
- **three.js** through **React Three Fiber**, on the WebGPU renderer with its WebGL 2 fallback, and shaders in TSL
- **koota**, an entity component system, for all simulation state and logic
- **zustand** for app and UI state
- **ESLint** rules that enforce the architecture, and **Jest** tests that drive it through its public contract

React reports and draws; systems decide. The rules are short and written down in [AGENTS.md](AGENTS.md), for people and for AI coding agents alike.

## Getting started

Node 24 or newer and npm 10 or newer are required.

```bash
npm install
npm run start:dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## The demo

Two scenes that mirror each other and share everything else:

| Route    | Scene                                                        |
| -------- | ------------------------------------------------------------ |
| `/`      | A helmet ringed by eight tori, drawn by one instanced mesh   |
| `/torus` | A torus ringed by eight helmets, drawn by one instanced mesh |

- Everything turns with the pointer.
- The model loads behind a loader screen with a progress bar.
- In `/torus`, clicking a helmet of the ring steps its tint through a palette.
- In development a panel offers a checkbox that fades the objects in and out and a button for each scene, and an overlay shows the frame rate and the frame times.
- Frames are drawn on demand: an idle scene draws nothing.

The demo is there to show each pattern once. Delete `src/scenes/helmet` and `src/scenes/torus` and their pages when you start your own scenes.

## Scripts

| Script                 | Does                           |
| ---------------------- | ------------------------------ |
| `npm run start:dev`    | Starts the dev server          |
| `npm run build`        | Builds for production          |
| `npm run start:prod`   | Serves the production build    |
| `npm run lint`         | Lints `src/`                   |
| `npm test`             | Runs the tests                 |
| `npm run test:watch`   | Runs the tests on every change |
| `npm run format`       | Formats the code with Prettier |
| `npm run format:check` | Checks the formatting          |
| `npm run update`       | Checks for dependency updates  |

A pre-push hook runs the lint and the tests.

## Structure

```
src/
├── app/        # routes: a page asks for a scene by name
├── scenes/     # one folder per scene, and index.ts, which lists them all
├── shared/     # what every scene builds on
└── styles/
```

`shared/` and every scene have the same layers:

| Layer                                                            | Holds                                                                              |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `ecs/`                                                           | Traits, prefabs, actions and systems: all state and behaviour, in plain TypeScript |
| `controllers/`                                                   | React components with view logic and no markup                                     |
| `views/`                                                         | React components with markup and no logic                                          |
| `hooks/`, `stores/`                                              | Shared view logic; zustand stores                                                  |
| `materials/`, `shaders/`, `geometries/`, `postprocessingPasses/` | Plain three.js objects and TSL                                                     |
| `constants/`, `types/`, `utils/`                                 | What every layer may import                                                        |

Read on in [AGENTS.md](AGENTS.md), and in the reference files it links to:

- [Architecture](.agents/references/architecture.md): what each layer holds, scenes, loading
- [Recipes](.agents/references/recipes.md): how to add a scene, an entity kind, a behaviour, a setting, a pass
- [Conventions](.agents/references/conventions.md): naming, files, imports
- [Rendering](.agents/references/rendering.md): render targets, instanced sets, fading, tweens, postprocessing
- [Testing](.agents/references/testing.md): what a test may touch, and the helpers
- [koota notes](.agents/references/koota-notes.md): library behaviour worth knowing

## Tests

Tests sit in a `__tests__/` folder beside the code they cover. ECS behaviour is tested through prefabs, actions and the pipeline; controllers are rendered with a real world and real stores. No test downloads a model.

## Browser support

The app needs WebGPU or WebGL 2. A browser with neither gets a "not supported" page.
