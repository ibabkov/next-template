# AGENTS.md

Guidance for AI coding agents working in this repository. It is also the short version of the architecture for people.

## The contract

`AGENTS.md` is the contract between the code and whoever changes it.

- Start every change by reading this file and checking the change against it.
- If the change would contradict this file, stop and ask what to do. Do not pick a side on your own.
- If the decision is to go ahead anyway, change this file in the same change, so it never disagrees with the code.
- An agent adds nothing about itself to a commit message: no `Co-Authored-By` line and no session link such as `Claude-Session`, in any commit, ever.

## What this is

A starter template for 3D web apps: Next.js (App Router), React, TypeScript, three.js through React Three Fiber, koota for all simulation state and logic, zustand for app and UI state. It ships demo scenes that show every pattern once.

- It is a template for a big product, not a finished app. Keep the layers even when a feature is small, and keep each piece simple and free of repetition.
- Placeholders (`APP_TITLE`, `APP_DESCRIPTION`, `DISPLAY_APP_TITLE` in `src/shared/constants/app.ts` and `README.md`, the `name` in `package.json`) and `TODO` comments are for whoever instantiates the template. Leave them when working on the template itself.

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

- CI (`.github/workflows/ci.yml`) runs `npm ci`, `lint`, `test`, `format:check`, `build` on Node 24. Run those four before considering a change done.
- There is no typecheck script: type errors surface through `npm run build` or `npx tsc --noEmit`.
- Node >= 24 and npm >= 10 are enforced (`engine-strict=true` in `.npmrc`).
- A husky `pre-push` hook runs `lint` and `test`. Nothing runs on commit.
- Commit messages are semantic, as in Conventional Commits: a type such as `feat:`, `fix:`, `refactor:`, `docs:`, `test:` or `chore:`, then what the commit does.

## Glossary

- **Module** - `src/shared/`, or one scene in `src/scenes/<name>/`. Every module has the same layers.
- **Layer** - A folder of a module with one job, such as `ecs/traits/state/` or `controllers/canvas/`. Lint decides what each layer may import and call.
- **Scene** - A scene entity plus every entity spawned through it. In React, a `<Name>SceneController` that calls `useScene` and renders its contents once that returns `true`.
- **Trait** - koota data on an entity, in one of four folders: `input/`, `events/`, `refs/`, `state/`.
- **Prefab** - `spawn<Name>`: the one definition of an entity kind, and the only code that calls `spawn`.
- **Action** - The only way React changes the world. It records input, events and refs, and runs no logic.
- **System** - A function of the world that holds behaviour. Systems run once per frame, in five stages.
- **Sync system** - A system of the `sync` stage: the only code that writes to three.js objects.
- **Controller** - A React component with view logic and no markup of its own. Its name ends in `Controller`.
- **View** - A React component with markup and no logic: props in, JSX out.
- **Instanced set** - An entity that one `InstancedMesh` draws. Its items are entities that point at it with `InstanceOf`.
- **Resource** - A loaded file or one code-made GPU object, described once with `defineResource` in a `resources/` folder. The resource manager makes it when it is first needed and frees it when nobody holds it.
- **Event** - A short-lived entity tagged `IsEvent`: an action spawns it, systems read it in the next frame, the cleanup stage destroys it.

## Design principles

### State and logic live in koota

React reports and draws. It never decides.

```
views  <-- props --  controllers  -- call --> actions --> traits <--> systems --> three.js
(markup)             (view logic)   <-- read with hooks --            (behaviour)  (sync stage only)
```

- A controller reads traits with koota's hooks and calls actions. It writes nothing to the world.
- An action records what happened in `input/`, `events/` or `refs/` traits. Systems own every `state/` trait.
- Views cannot import koota, zustand or any ECS code.

### Three kinds of state

| Question                                                    | Lives in                      |
| ----------------------------------------------------------- | ----------------------------- |
| Does a system read it?                                      | A koota trait                 |
| Does only the UI read it, and must it outlive a controller? | A zustand store               |
| Does only one controller read it?                           | That controller's local state |

A store value that must affect the world crosses over in one place: a sync controller watches the store and calls an action. `VisibilitySyncController` is the example.

### One frame, five stages

| Stage        | Job                                                  | Shared systems                                                                                            |
| ------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `time`       | Writes `Time`. Every other system reads time from it | `updateTime`                                                                                              |
| `input`      | Turns recorded input into what simulation reads      | `normalizePointer`                                                                                        |
| `simulation` | Reads input, events and state; writes state          | `showPreparedScenes`, `rotateFromPointer`, `fadeOnVisibilityChange`, `advanceTweens`, `advanceAnimations` |
| `sync`       | Copies changed state to three.js                     | `syncObject3D`, `syncInstances`, `syncOpacity`, `syncInstanceOpacity`, `syncAnimation`, `syncVideo`       |
| `cleanup`    | Destroys the events of the frame                     | `destroyEvents`                                                                                           |

- A stage folder exports its ordered list from `index.ts`. `src/scenes/index.ts` assembles the one pipeline: shared systems first, then each scene's.
- A scene's system is wrapped with `sceneSystem(SCENE_NAME)`, so it runs only while that scene is loaded and shown. A scene is `loading`, then `preparing`, then `ready`, or `failed`; `useSceneStatus` gives the status.
- Simulation never knows how an entity is drawn. Only sync systems import `traits/refs/`.

### Frames are drawn on demand

An idle scene draws nothing. Every action requests a frame, and a system requests one with `requestFrame(world)` for as long as it has work left: a running tween, an open throttle window, a playing animation clip or video. A scene with a clip or a video that repeats is therefore never idle.

### Every GPU object has one owner

A geometry, material, texture or loaded file comes from one of two places, and lint allows no third.

| It is                                          | Lives as long as                         | Freed by                      |
| ---------------------------------------------- | ---------------------------------------- | ----------------------------- |
| Declared in a view's JSX                       | The view                                 | React Three Fiber, on unmount |
| A resource, described in a `resources/` folder | Some scene or mounted component holds it | The resource manager          |
| A resource described with `keep: true`         | The app                                  | The manager, with the app     |

- `defineResource` describes a resource: a file by its loader and address, or one object by a `create` function and the resources it is made `from`. A description loads and creates nothing.
- A scene lists what must be ready before it appears in the `resources` of `useScene`, and holds those until it unloads. A controller reads one with `useResource` and holds it while it is mounted.
- A resource is freed one step after its last holder lets go. A resource holds what it is made from, so a file outlives what was made from it.
- Pass what `useResource` returns to a view as a prop, as in `geometry={geometry}`. Never dispose it: an object set through a prop is not disposed by the view either.

### Lint is the architecture

A rule that fails names what is wrong, why, and the fix. Follow the fix. Do not disable the rule.

## Directory structure

```
src/
├── app/                      # routes: a page only renders SceneRequestController with a scene's name
├── scenes/
│   ├── index.ts              # composition root: scene list, routes, pipeline assembly
│   └── <name>/               # one scene: the same layers as shared/, only those it needs
│       └── index.ts          # exports SCENE_NAME, SCENE_ROUTE and the scene's systems
├── shared/
│   ├── ecs/                  # pure TypeScript, no React
│   │   ├── traits/           # input/ events/ refs/ state/
│   │   ├── prefabs/          # spawn<Name>
│   │   ├── actions/          # the shared actions object
│   │   ├── systems/          # time/ input/ simulation/ sync/ cleanup/, pipeline.ts, sceneSystem.ts
│   │   ├── utils/            # ECS helpers, imported only from inside ecs/
│   │   └── world.ts          # createAppWorld()
│   ├── controllers/          # canvas/ inside <Canvas>, dom/ in the page
│   ├── views/                # canvas/ and dom/
│   ├── hooks/                # view logic shared by controllers
│   ├── stores/               # one folder per zustand store
│   ├── resources/            # descriptions of what the resource manager owns: models/ geometries/ materials/ textures/ environments/ fonts/ data/ audio/ videos/
│   ├── shaders/ postprocessingPasses/                          # TSL node functions
│   ├── constants/ types/ utils/                                # importable from every layer
│   └── testing/              # test helpers and fakes, imported only by tests
└── styles/
public/
├── shared/                   # files more than one scene uses
└── scenes/<name>/            # files one scene uses
```

In koota's own terms: `ecs/` is the core, controllers and views are the features, a controller that lists the entities of a kind is a Renderer, and a controller with its view is a View.

## Lint rules

The rules live in `eslint/`, one concern per file:

| File            | Enforces                                                                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `boundaries.js` | The import allow-list: what each layer may import, from the project and from packages                                                                    |
| `callBans.js`   | What each layer may not call or create, such as `.spawn()` outside prefabs, `useFrame` in a controller, a loader or `new …Geometry` outside `resources/` |
| `tests.js`      | Test guardrails: no mocks of project modules, no snapshots, no lookups by position                                                                       |

- React's own rules are on as well: the recommended set of `eslint-plugin-react-hooks`.
- A file outside every known layer is an error.
- A new package or folder is denied until its row in `boundaries.js` changes. Changing a row is an architecture decision: ask first.

## Tests

- Tests sit in a `__tests__/` folder beside the code they cover. Jest runs two projects: `node` for the plain TypeScript layers listed in `jest.config.js`, `jsdom` for everything that renders React.
- A test drives a layer through its public contract: ECS code through prefabs, actions and the pipeline; controllers by rendering with a real world and real stores. No test imports a system.
- No test downloads a model: `jest.config.js` replaces three.js's glTF loader with the fake in `src/shared/testing/`.
- After writing a test, break the behaviour once and watch the test fail.

## Pitfalls

- **koota:** a system must pass `{ changeDetection: 'always' }` to `updateEach` for another system's `Changed` query to see its writes. Never put trackers inside `Or(...)`: ask one query per tracker. More in [koota-notes.md](.agents/references/koota-notes.md).
- **three.js:** the renderer is `WebGPURenderer` from `three/webgpu`, which falls back to WebGL 2 by itself. Shaders are TSL from `three/tsl`. A material that takes nodes must be a node material.
- **Loading:** a file is described with `defineResource` and read with `useResource`. React Three Fiber's `useLoader` and drei's `useGLTF` and `useTexture` keep a cache of their own, so a file loaded through them is fetched a second time and never freed; lint bans them.
- **Data files:** a JSON resource is `unknown` until a resource made from it has checked it. Never cast what `JsonLoader` delivers.
- **Next.js:** this version differs from older ones in APIs and conventions. Read the matching guide under `node_modules/next/dist/docs/` before writing Next-specific code. Every file in `controllers/dom/` starts with `'use client'`, because the root layout is a Server Component and imports their barrel.

## References

| Topic                                                                     | File                                                  |
| ------------------------------------------------------------------------- | ----------------------------------------------------- |
| What each layer holds and must not do, scenes, loading, the stores        | [architecture.md](.agents/references/architecture.md) |
| Step-by-step: add a scene, an entity kind, a behaviour, a setting, a pass | [recipes.md](.agents/references/recipes.md)           |
| Naming, files and folders, imports, constants                             | [conventions.md](.agents/references/conventions.md)   |
| Render targets, instanced sets, fading, tweens, postprocessing            | [rendering.md](.agents/references/rendering.md)       |
| Test surface, helpers, guardrails, the leak check                         | [testing.md](.agents/references/testing.md)           |
| koota and tween.js behaviour found the hard way                           | [koota-notes.md](.agents/references/koota-notes.md)   |

The koota and zustand skills in `.agents/skills/` describe the libraries themselves. Where a skill and this file disagree, this file wins.
