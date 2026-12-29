# Recipes

Where new code goes, and the steps for the common additions. Paths are relative to a module: `src/shared/` or `src/scenes/<name>/`. Start in the scene that needs the code; move it to `shared/` when a second scene needs it.

## Contents

- [Where new code goes](#where-new-code-goes)
- [Add a scene](#add-a-scene)
- [Add an entity kind](#add-an-entity-kind)
- [Add a behaviour](#add-a-behaviour)
- [Add an input or a command](#add-an-input-or-a-command)
- [Add an event](#add-an-event)
- [Add a setting](#add-a-setting)
- [Add a per-instance value](#add-a-per-instance-value)
- [Add a postprocessing pass](#add-a-postprocessing-pass)
- [Add a model or a texture](#add-a-model-or-a-texture)

## Where new code goes

| You are adding | Put it in |
| --- | --- |
| A value a system needs | A trait in `ecs/traits/state/`, added by the prefabs that need it |
| A fact from outside | A trait in `ecs/traits/input/`, and an action that records it |
| A behaviour | A system in the right stage folder, listed in that stage's `index.ts` |
| An entity kind | A tag trait, a `spawn<Name>` prefab, a view and a controller |
| A setting no system reads | A field and an action in a store |
| Logic used by two controllers | `hooks/` |
| A pure calculation | `utils/`, with a unit test |
| An ECS helper that is not a trait, system, prefab or action | `ecs/utils/` |
| A geometry, material or texture for one view | JSX in that view |
| The same, for several views of one scene | A resource in the scene's `resources/` folder |
| The same, for a second scene | A resource in `shared/resources/` |
| A number or a string that code uses | A topic file in `constants/` |

## Add a scene

The demo's scenes are the model: `src/scenes/helmet/` and `src/scenes/torus/`.

1. `constants/scene.ts`: export `SCENE_NAME` and `SCENE_ROUTE`. Re-export them from `constants/index.ts`.
2. `ecs/prefabs/spawn<Name>Scene.ts`: a function that takes `scene: Scene`, from `@/shared/types`, and spawns the scene's entities through it, with shared or scene prefabs.
3. `controllers/canvas/<Name>SceneController/`: call `useScene(SCENE_NAME, spawn<Name>Scene)`, return `null` until it returns `true`, and return the scene's controllers from then on. A scene that needs resources passes them as a third argument, `{ resources: [helmetGeometry, centreMaterial] }`.
4. `index.ts`: export `SCENE_NAME`, `SCENE_ROUTE` and `systems`, typed `SceneStageSystems` from `@/shared/types`: the scene's stage lists, or `{}` when it has none.
5. `src/scenes/index.ts`: add the scene to `scenes`, with a lazy import of its scene controller, to `routes`, and to `createPipeline([...])`. In that list, the order of the scenes is the order their systems run in within a stage.
6. `src/app/<route>/page.tsx`: render `<SceneRequestController scene={SCENE_NAME} />`, with `SCENE_NAME` imported from `@/scenes/<name>/constants`. A route may import a scene's constants and nothing else of it.
7. Test it: the leak test in `src/scenes/__tests__/` covers the new scene by itself. Add a test beside the scene controller for what the scene shows; [testing.md](testing.md) has an example.
8. If the scene ships with the template, add it to the demo table in `README.md`.

## Add an entity kind

1. A tag in `ecs/traits/state/`, such as `IsCube`, exported from the folder's `index.ts`.
2. A prefab in `ecs/prefabs/`. For something drawn, build on `objectTraits`, which gives it a transform, an opacity and pointer rotation:

```ts
import { type IObjectOptions, objectTraits } from '@/shared/ecs/prefabs';
import type { Scene } from '@/shared/types';

export function spawnCube(scene: Scene, options?: IObjectOptions) {
	return scene.spawn(IsCube, ...objectTraits(options));
}
```

`IObjectOptions` has four optional fields: `position`, as `[x, y, z]`; `scale`, one factor for all axes; and `instanceOf` with `index`, which make the entity an item of an instanced set.

3. A name for the mesh in `constants/names.ts`, so that tests and debugging tools can find it.
4. A view in `views/canvas/<Name>/`. It takes `ref` and any shared geometry or material as props, and declares what is its own. For a mesh that fades on its own, with its shadow, that is one of the fading materials:

```tsx
import { extend } from '@react-three/fiber';

import { FadingPhongMaterial } from '@/shared/materials';

const FadingMaterial = extend(FadingPhongMaterial);

export interface ICubeProps {
	ref?: React.Ref<Mesh>;
}

export const Cube = (props: ICubeProps) => {
	const { ref } = props;

	return (
		<mesh ref={ref} name={CUBE_NAME} castShadow receiveShadow>
			<boxGeometry args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]} />
			<FadingMaterial color={CUBE_COLOR} />
		</mesh>
	);
};
```

5. A controller in `controllers/canvas/<Name>Controller/`: find the entity, link the mesh to it, render the view.

```tsx
import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';

import { useObject3DRef } from '@/shared/hooks';

export const CubeController = () => {
	const cube = useQueryFirst(IsCube);

	return cube ? <CubeOf entity={cube} /> : null;
};

const CubeOf = (props: { entity: Entity }) => {
	const ref = useObject3DRef(props.entity);

	return <Cube ref={ref} />;
};
```

6. Spawn it in the scene prefab, and mount the controller in the scene controller.

For many of a kind drawn by one mesh, spawn a set with `spawnInstances(scene, IsCube)` and each item with `instanceOf` and `index`, and link the `InstancedMesh` with `useInstancesRef(set)`. `ToriController` and `HelmetsController` are the examples.

## Add a behaviour

1. Write a system in the stage it belongs to, one per file: `ecs/systems/simulation/spinCubes.ts`.
2. Add it to the list in that stage's `index.ts`. The order of the list is the order it runs in.
3. In a scene, wrap it with the scene's `sceneSystem`, and export the stage lists from the scene's `index.ts`.
4. Pass `{ changeDetection: 'always' }` to `updateEach` when a sync system should pick the change up.
5. While the system has work left, call `requestFrame(world)`, or no further frame is drawn.
6. Test it through the pipeline, not by importing it.

## Add an input or a command

1. A trait in `ecs/traits/input/` for the latest value, added to `createAppWorld()` when it belongs to the world.
2. An action that records it, in the module's actions object.
3. A controller that calls the action from its handler. It passes raw values; a system in the `input` stage converts them.

## Add an event

1. A trait in `ecs/traits/events/` with the event's data.
2. A prefab that spawns it together with `IsEvent`.
3. An action that calls the prefab, and a controller that calls the action.
4. A simulation system that queries the event trait. The shared `destroyEvents` removes it at the end of the frame.

The torus scene's click is the example: `Clicked`, `spawnClicked`, `recordClick`, `cycleHelmetColorOnClick`.

## Add a setting

- **No system reads it:** a field and an action in a store, read in a controller.
- **It affects the world:** the store field, plus an input trait and an action, plus a sync controller that mirrors one into the other. `areObjectsVisible`, `ObjectsVisibility`, `setObjectsVisibility` and `VisibilitySyncController` are the example.

## Add a per-instance value

1. A state trait on the items, added by the prefab.
2. A sync system made with `createInstanceSync`, which writes every item when the mesh is bound and only changed items after that. `syncInstanceOpacity` and the torus scene's `syncInstanceColor` are the examples.
3. For a value a shader reads, a TSL node in `shaders/` that reads the per-instance attribute, set on the set's material.

## Add a postprocessing pass

1. A function in `postprocessingPasses/<name>.tsl.ts` that takes the colour of the picture so far and returns the colour to show.
2. Add it to the chain in `EffectsController`. A pass that works on the scene's light goes inside `renderOutput(...)`, as `vignette` does; one that works on the picture as it is shown goes outside, as `antialias` does.

## Add a resource

1. For a file, put it under `public/scenes/<name>/`, or under `public/shared/` once a second scene needs it, and its URL in `constants/assets.ts`.
2. Describe it in the matching folder of `resources/`: `defineResource({ loader: GLTFLoader, url: TREE_MODEL_URL })` in `models/`. An object that code makes is described the same way, with `create`: `defineResource({ create: () => new WaterMaterial() })`.
3. Describe each part you need from a file as a resource of its own, made from the file: `defineResource({ from: [treeModel], create: gltf => bakeTreeGeometry(gltf) })`. One resource is one geometry, material or texture.
4. List what must be ready before the scene appears in the scene's `resources`. What is made from a file brings the file along.
5. Read it in a controller with `useResource(resource)` and pass it to the view as a prop.
6. Add `keep: true` only for what every scene uses.
