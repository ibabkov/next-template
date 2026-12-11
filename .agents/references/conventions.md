# Conventions

Naming, files and imports. Lint enforces the import rules; the rest is by review.

## Naming

| Thing | Convention | Example |
| --- | --- | --- |
| Trait | Noun. Tags start with `Is`. Relations are prepositional | `Rotation`, `IsHelmet`, `InScene` |
| System | Verb phrase, one per file | `rotateFromPointer` |
| Prefab | `spawn<Name>` | `spawnHelmet`, `spawnHelmetScene` |
| Action | What happened, or what is wanted | `setPointer`, `recordClick` |
| Controller | Always ends in `Controller` | `InputController`, `HelmetController` |
| Scene controller | `<Name>SceneController` | `HelmetSceneController` |
| Controller that lists a kind | `<Name>ListController` | `HelmetListController` |
| View | Bare name | `Helmet`, `Loader`, `ProgressBar` |
| Hook | `use<Name>` | `useScene`, `useObject3DRef` |
| TSL file | `<name>.tsl.ts` | `instancedOpacity.tsl.ts` |
| Constants file | One topic per file. No catch-all file | `camera.ts`, `fade.ts` |
| Public file | The same path under `public/` as its owner has under `src/` | `public/shared/models/DamagedHelmet/` |
| Props interface | `I<Name>Props` | `IHelmetProps` |

## Files and folders

- A controller, a view or a hook has its own folder: `Name/Name.tsx`, an optional `Name.module.css`, an `index.ts` that re-exports it, and `__tests__/`.
- Every folder has an `index.ts`. Import across layers through it, with the `@/` alias; import within a layer by relative path.
- Two barrels must not be widened. `controllers/dom/index.ts` leaves out `DevHudController`, which is loaded in development only. A scene's `index.ts` exports its name, its route and its systems, and nothing that renders.
- A folder is created when it gets its first file.
- A file in `controllers/dom/` starts with `'use client'`.

## Constants

- No literal in a view or a system: a number or a string that the code uses has a name in `constants/`.
- A constant that only one scene uses stays in that scene's `constants/`.
- `constants/` imports nothing but types.

## Comments

- A comment says why, or what a reader cannot see from the code: units, ownership, what a caller must do.
- A trait, a prefab, a system, an action and a controller each have one doc comment that says what it is for.

## Views

- A view takes what it draws as props. A shared or loaded geometry, material or texture is set on the element through a prop, never declared in the view.
- What belongs to the view alone is declared as its JSX children, and is freed with it.
- A scene object that a test has to find carries a `name` from the scene's `constants/names.ts`.
