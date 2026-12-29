# Architecture

What each layer holds, how a scene lives, and where state goes. `AGENTS.md` has the short version.

## Contents

- [Layers](#layers)
- [Rules between modules](#rules-between-modules)
- [Scenes](#scenes)
- [Loading](#loading)
- [Stores](#stores)
- [The frame loop](#the-frame-loop)
- [Development tools](#development-tools)

## Layers

Every module, `shared/` or a scene, has the same layers. A scene creates only the ones it needs.

| Layer | Holds | Must not |
| --- | --- | --- |
| `ecs/traits/input/` | The latest facts from outside: `PointerPixels`, `Viewport`, `ObjectsVisibility`, `FrameRequest` | Hold derived or simulated values |
| `ecs/traits/events/` | One-off requests as short-lived entities, tagged `IsEvent` | Outlive the frame that reads them |
| `ecs/traits/refs/` | Links from an entity to its scene object: `Object3DRef`, `InstanceRef` | Be imported outside sync systems, actions and prefabs |
| `ecs/traits/state/` | Everything the simulation owns: transforms, `Opacity`, `Time`, tags, relations | Be written by actions, controllers or views |
| `ecs/prefabs/` | What each entity kind is made of. The only place that calls `spawn` | Hold behaviour |
| `ecs/actions/` | Record input, events and refs; create entities through prefabs | Import systems or `state/` traits |
| `ecs/queries/` | Named koota queries that systems and controllers share. The demo has none yet | Hold logic |
| `ecs/systems/<stage>/` | Behaviour, one system per file, listed in order in the stage's `index.ts` | Import React; be imported by anything but the pipeline |
| `ecs/utils/` | Helpers that need traits and are not a trait, system, prefab or action | Be imported from outside `ecs/` |
| `controllers/canvas/`, `controllers/dom/` | View logic: reading state, handlers, local UI state | Write traits; use `useFrame`; return markup of their own |
| `views/canvas/`, `views/dom/` | Passive markup | Import koota, zustand, ECS code or stores; use state or effect hooks |
| `hooks/` | View logic shared by two or more controllers | Return markup |
| `stores/` | zustand state that no system reads | Hold anything a system reads |
| `materials/`, `shaders/`, `geometries/`, `textures/`, `postprocessingPasses/` | Plain three.js objects and TSL node functions | Import React or koota |
| `constants/`, `types/`, `utils/` | Plain values, type declarations, pure functions. Two utils keep a cache of what they made or loaded: `memoizeByObject` and `loadAsset` | Import project state |
| `testing/` | Test helpers and fakes | Be imported by anything but tests |

Two controllers are exceptions to the `useFrame` ban: `FrameloopController` runs the pipeline, and `EffectsController` draws the postprocessing chain.

## Rules between modules

- A scene imports from `shared/`, never from another scene.
- `shared/` never imports from a scene. The one exception is `RootController`, which imports `src/scenes/index.ts`.
- `src/scenes/index.ts` is the only file that knows every scene. It lists the scene controllers, loaded on demand, the scenes' routes, and assembles the pipeline.
- Code that a second scene needs moves to `shared/`.

## Scenes

A scene is a controller. React's mount and unmount is its lifecycle.

```tsx
// scenes/helmet/controllers/canvas/HelmetSceneController/HelmetSceneController.tsx
export const HelmetSceneController = () => {
	const isLoaded = useScene(SCENE_NAME, spawnHelmetScene, { assets: [[GLTFLoader, HELMET_MODEL_URL]] });

	if (!isLoaded) return null;

	return (
		<>
			<HelmetController />
			<ToriController />
		</>
	);
};
```

```ts
// scenes/helmet/ecs/prefabs/spawnHelmetScene.ts
export function spawnHelmetScene(scene: Scene) {
	spawnHelmet(scene);

	const ring = spawnInstances(scene, IsTorus);

	for (let index = 0; index < RING_COUNT; index++) {
		// Half a step round the ring, so that no item stands straight in front of the centre object.
		const position = pointOnRing(index + 0.5, RING_COUNT, RING_RADIUS);

		spawnTorus(scene, { instanceOf: ring, index, position, scale: RING_ITEM_SCALE });
	}
}
```

- **Load and unload:** `useScene` loads the scene's files, then calls `loadScene`, which spawns the scene entity and runs the scene prefab. On unmount it calls `unloadScene`, which destroys the scene entity and everything spawned through it.
- **Contents wait for the scene:** `useScene` returns whether the scene is loaded, and the scene controller renders its contents only then. When one scene replaces another in one commit, the next scene renders while the entities of the previous one are still in the world. A controller's query, such as `useQueryFirst(IsTorus)`, would find one of them and mount a mesh for it.
- **Scoped spawn:** a prefab spawns through the `scene` it receives, which adds the `InScene` relation. There is no other way to spawn inside a scene, so nothing is left behind.
- **Options of `useScene`:** both are optional. `assets` lists every file the scene needs, as `[Loader, url]` pairs; a scene with no files leaves it out. `owns` lists what only this scene uses: its folders of exported instances and its files under `public/scenes/<name>/`, as in `owns: [geometries, materials, [GLTFLoader, TREE_MODEL_URL]]`. On unload the instances are disposed, and each file is disposed and forgotten.
- **Scene systems:** wrapped with `sceneSystem(SCENE_NAME)` and exported by stage from the scene's `index.ts`. They are in the pipeline from the start and run only while the scene is loaded.
- **Requesting a scene:** a page renders `SceneRequestController` with the scene's name. It sets `activeScene` in the app store while mounted and clears it on unmount.
- **Switching:** `SceneSwitchController` mounts the controller of the requested scene. The previous scene unmounts at once, while the next one loads. The canvas, the camera, the lights, the ground and everything shared stay.
- **The canvas** sits in the root layout and is mounted only while a scene is requested. A status page requests none, so it mounts no canvas and loads nothing.
- **The world** exists in the browser only, for as long as the app is mounted. `ApplicationController` subscribes to `createAppWorldLifetime()` with `useSyncExternalStore`: subscribing creates the world, and unsubscribing destroys it.

## Loading

- A scene lists its files in `assets`. Those not asked for yet start together, and each finished file is written to the app store as a share of the total.
- `loadAsset(Loader, url)` loads a file once and returns the same promise to every caller; a component reads it with React's `use`. Its cache is the one record of what is loaded, so a scene whose files are loaded opens with no loader. `clearAsset` forgets a file.
- The app store holds the requested scene (`activeScene`) and the scene on screen (`readyScene`). `LoadingController` shows the `Loader` view while they differ: while the scene's code downloads, its files load, or the renderer starts.
- A controller reads a loaded file through a hook, such as `useHelmetModel`, which reads the same promise, and passes what the file holds to views as props.

A file's lifetime follows its folder:

- A file under `public/shared/` stays loaded for the app's lifetime.
- A file under `public/scenes/<name>/` belongs to that scene, which names it in `owns` as well as in `assets`. When the scene unloads, `useScene` lets go of the file with `releaseAsset`. One step later the file is forgotten, so it loads again with the scene, and `disposeAsset` frees what it holds: the geometries, materials, textures and skeletons of its objects, and the image bitmaps behind its textures.
- The step in between is for an unload that a load follows at once, as in React's StrictMode and on a hot reload: the scene takes its files back with `keepAsset`, and nothing is freed.
- Only the scene that owns a file uses it. A file that a second scene needs moves to `public/shared/` and out of `owns`; otherwise the second scene would draw objects that were freed.
- `disposeAsset` frees what the file itself holds. An object that code makes from the file's objects is tied to its source with `disposeWith(source, copy)`, so it is disposed when its source is: the copy of the geometry in `useHelmetModel` and the material in `getHelmetsMaterial` are made that way.
- A scene that is left while its files are still loading has never mounted, so it frees nothing: those files stay in the cache until the scene has been loaded and unloaded.

## Stores

One folder per store: the store with its actions, `selectors.ts`, and a provider made by `createStoreContext`. A store is created once per app instance through its provider, never as a module-level singleton, and is wrapped in `devtools` in development.

| Store | Holds |
| --- | --- |
| `stores/app/` | The requested scene, the scene on screen, loading progress, leak warnings |
| `stores/settings/` | What the user chose: `areObjectsVisible` |

## The frame loop

- `FrameloopController` asks React Three Fiber for a frame when `FrameRequest` changes, and runs the pipeline once per frame with the frame's delta, clamped to `MAX_DELTA`.
- React Three Fiber draws the frame. When `EffectsController` is mounted it draws instead, through the postprocessing chain.
- A hidden tab gets no frames, so the pipeline stops. Tweens and the fade throttle count pipeline time, so they go on from where they were.

## Development tools

Two controllers are loaded in development only, each through a dynamic import in `ApplicationController`, so a production build holds neither them nor their packages.

| Controller | Shows |
| --- | --- |
| `DevHudController`, on the page side | A leva panel: the visibility checkbox, a button for each scene, and what scenes left behind when they unloaded |
| `PerfController`, inside the canvas | A stats-gl overlay: frames per second, and the CPU and GPU time of a frame. It counts drawn frames and asks for none |

Both stores are wrapped in zustand's `devtools`, enabled in development, so the Redux DevTools browser extension shows the `app` and `settings` stores with a name for every action.
