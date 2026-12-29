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
| `resources/` | Descriptions of what the resource manager owns, by kind: `models/`, `geometries/`, `materials/`, `textures/`, `environments/`, `fonts/`, `data/`, `audio/`, `videos/`. Also the material classes that views use as JSX | Import React or koota |
| `shaders/`, `postprocessingPasses/` | TSL node functions | Import React or koota |
| `constants/`, `types/`, `utils/` | Plain values, type declarations, pure functions. `createResourceManager` makes the app's resource manager, which holds its state per instance | Import project state |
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
	const isLoaded = useScene(SCENE_NAME, spawnHelmetScene, { resources: [helmetGeometry, helmetMaterial, torusGeometry, toriMaterial] });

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
- **Options of `useScene`:** `resources` lists everything that must be ready before the scene appears. A scene that needs nothing leaves it out.
- **Scene systems:** wrapped with `sceneSystem(SCENE_NAME)` and exported by stage from the scene's `index.ts`. They are in the pipeline from the start and run only while the scene is loaded.
- **Requesting a scene:** a page renders `SceneRequestController` with the scene's name. It sets `activeScene` in the app store while mounted and clears it on unmount.
- **Switching:** `SceneSwitchController` mounts the controller of the requested scene. The previous scene unmounts at once, while the next one loads. The canvas, the camera, the lights, the ground and everything shared stay.
- **The canvas** sits in the root layout and is mounted only while a scene is requested. A status page requests none, so it mounts no canvas and loads nothing.
- **The world** exists in the browser only, for as long as the app is mounted. `ApplicationController` subscribes to `createAppWorldLifetime()` with `useSyncExternalStore`: subscribing creates the world, and unsubscribing destroys it.

## Resources and loading

The app has one resource manager, made by `createResourceManager()` in `ApplicationController` and handed down through `ResourceManagerContext`. It is a plain object, not koota and not zustand state: no system reads a loaded model, and React reads one with `use`.

- **Describing.** `defineResource({ loader, url })` describes a file, and `defineResource({ from, create })` describes one object that code makes, from the resources in `from`. Descriptions live in `resources/` folders and are the keys the manager looks things up by. One resource is one GPU object, so the manager can dispose it without being told how.
- **Loading.** `useScene` asks the manager for the scene's `resources` while it renders, and the scene suspends until all are ready. Files that are not there yet start together, and each finished file is written to the app store as a share of the total.
- **The status of a scene.** `useSceneStatus()` gives one of four for the requested scene, and the loader screen shows for every one but `ready`.

    | Status | Means | Kept in |
    | --- | --- | --- |
    | `loading` | The scene's code or files are on their way | The app store: the scene is requested and has no entity yet |
    | `preparing` | Its entities exist, and it is drawn for a few frames behind the loader, in which the renderer compiles its objects' shaders and uploads their data (`SCENE_PREPARATION_FRAMES`) | The world: the scene's entity |
    | `ready` | It is on screen | The world: the `IsShown` tag, which the `showPreparedScenes` system adds |
    | `failed` | A file could not be loaded | The app store, until `retryScene` or another request |

    A scene's systems, wrapped with `sceneSystem`, and whatever plays in a scene, such as a clip or a video, wait for `ready`, so nothing starts behind the loader. A failed scene lets go of its resources, which forgets the file that failed, and the loader's button tries the scene again.
- **Reading.** A controller calls `useResource(resource)` and passes the result to a view as a prop. Every caller gets the same object.
- **Holding.** A scene holds its `resources` from its first render until it unloads. A component holds what it reads with `useResource` while it is mounted. A resource holds what it is made from.
- **Freeing.** One step after the last holder lets go, the manager frees the resource: a file with `disposeAsset`, which disposes the geometries, materials, textures and skeletons of its objects and closes the image bitmaps behind its textures; a code-made object with its own `dispose()`. A freed resource is made again the next time it is asked for.
- **The step in between** is for a holder that lets go and asks again at once, as a scene does in React's StrictMode and on a hot reload: nothing is freed.
- **A scene switch.** The requested scene holds its resources before the previous scene lets go, so a resource that both use is never without a holder. `SceneSwitchController` lets go for a scene that is left while it still loads.
- **`keep: true`** makes a resource stay for the whole session once it is there. The helmet model has it.
- **Preloading.** `useResourceManager().preload(resources)` starts resources ahead of time. They wait for their first holder.
- **Data is a resource too.** A JSON file is described with `JsonLoader`. What a system needs from it crosses into the world like any other fact from outside: a controller reads the resource and calls an action, which records it in an input trait. `PaletteSyncController` of the torus scene is the example.
- **A file is data from outside.** `JsonLoader` delivers `unknown`. A resource made from the file checks its shape and its values and throws with what is wrong, so nothing unchecked reaches a controller or the world; `readPalette` is the example. Files that three.js parses itself, such as models, images, fonts and sounds, need no check of ours, as their loaders read them as data and run nothing from them.
- **Sound.** One `AudioListener` is a kept resource, and the camera carries it. A sound file is a resource read with `AudioLoader`. A view mounts a sound object with it, `useAudioRef` links that object to an entity through the `AudioRef` trait, and a sync system plays it; `playClickSound` of the torus scene is the example.
- **Animation.** An entity with the `Animation` trait plays a clip by name. `advanceAnimations` moves its time on, and `syncAnimation` poses the object through a three.js mixer that `useAnimationRef` links to the entity. A rigged model is drawn as the file's own scene, with `<primitive>`, because a skeleton and the mesh it moves belong together. The fox of the helmet scene is the example.
- **Video.** `VideoLoader` delivers a silent, repeating video element as a resource, and a `VideoTexture` is a resource made from it. A controller links the video to an entity with `useVideoRef`, and `syncVideo` keeps it playing and keeps frames coming. Freeing the video stops it. The screen of the torus scene is the example.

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
