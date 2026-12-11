# Rendering

How entities reach the screen: render targets, instanced sets, fading, tweens and postprocessing.

## Contents

- [The renderer](#the-renderer)
- [Render targets](#render-targets)
- [A single mesh](#a-single-mesh)
- [Instanced sets](#instanced-sets)
- [Fading](#fading)
- [Tween sequences](#tween-sequences)
- [Postprocessing](#postprocessing)
- [The shared environment](#the-shared-environment)

## The renderer

- `createRenderer` builds three.js's `WebGPURenderer` and waits until it can draw. Where the browser has no WebGPU it falls back to WebGL 2 by itself.
- Shaders are TSL: TypeScript functions from `three/tsl`, in files named `<name>.tsl.ts`. There are no GLSL files.
- A classic material, such as `meshPhongMaterial` in JSX, works as it is. A material that takes nodes must be a node material from `three/webgpu`.
- React Three Fiber's types assume the WebGL renderer. `useRenderer()` returns the renderer with its real type.
- Shadows use the percentage-closer filter, `shadows="percentage"` on the canvas: the WebGPU renderer has no soft variant.

## Render targets

Transforms are plain-number traits: `Position`, `Rotation`, `Scale`. One sync system per kind of render target copies only what changed.

| Target | Ref trait | Sync system |
| --- | --- | --- |
| A mesh, a group, any `Object3D` | `Object3DRef` on the entity | `syncObject3D` |
| A slot of an `InstancedMesh` | `InstanceRef` on the set's entity | `syncInstances` |

A sync system also writes an entity whose object has just been attached, so a new mesh starts in the right place. A new kind of target, such as a `BatchedMesh` item or a point, needs a ref trait and a sync system, and nothing in simulation changes.

## A single mesh

The controller finds the entity and gives the view a ref callback from `useObject3DRef(entity)`. The callback calls `attachObject3D` when the mesh mounts and removes the link when it unmounts.

## Instanced sets

- The set is an entity of its own, made by `spawnInstances(scene, IsTorus)`. It carries `IsInstances` and the kind tag of its items.
- Each item is spawned with `{ instanceOf: set, index }`, which adds the `InstanceOf` relation holding the item's slot.
- The controller links the `InstancedMesh` to the set with `useInstancesRef(set)`: one write, `bindInstances`, for the whole set.
- `createInstanceSync` builds the sync system of one per-instance value. It writes every item when the mesh has just been bound, then only new or changed items, and flags the buffer once per frame.
- The mesh's capacity is a constant of the scene and equals the number of items. Nothing handles overflow.
- An item is an entity when it needs its own state, behaviour or input. A set that only ever changes as a whole can be one entity.

## Fading

- Everything built on `objectTraits` has an `Opacity`: every helmet and torus, and any kind added the same way. `fadeOnVisibilityChange` tweens them all when `ObjectsVisibility` changes.
- The fade has a leading-edge throttle, `FadeThrottle`: it starts at once and opens a window of `FADE_DURATION * FADE_THROTTLE_FACTOR` seconds. A request made inside the window is dropped. If nothing has to move, no window opens.
- **A single mesh** fades through its own material, declared in its view: `FadingPhongMaterial` or `FadingStandardMaterial`, made a JSX element with `extend`. `syncOpacity` writes the opacity and hides the mesh at zero.
- **A ring item** fades through a per-instance attribute. `syncInstanceOpacity` writes it, and `fadePerInstance(material)` adds the TSL nodes that read it: `instancedOpacity` as the opacity, and `instancedVisibility` as the mask that leaves a faded-out item undrawn.
- **Shadows:** the shadow of a fading object fades with it, with true transparency. Each fading material carries `fadingShadow(opacity)` as its `castShadowNode`: the shadow it casts is as strong as the material is opaque. `createRenderer` turns on `shadowMap.transmitted`, without which the renderer ignores such nodes.
- **Shadow resolution:** the light's shadow camera covers only what casts a shadow, `SHADOW_CAMERA_EXTENT` around the origin. A wider scene needs a larger extent, or a larger `SHADOW_MAP_SIZE` to keep the shadows as fine.
- **Shadow edges** are crisp, not blurred: three.js masks a shadow with what its caster wrote to the shadow map, which cuts the soft rim a filter would add. The `antialias` pass smooths them.

## Tween sequences

A tween is an entity of its own that animates traits of a target entity. A system starts one with a single call:

```ts
spawnTween(world, torus, { trait: Opacity, to: { value: 0 }, duration: 1, easing: Easing.Cubic.InOut });

spawnTween(world, torus, [
	{ trait: Opacity, to: { value: 0 }, duration: 1 },
	{ trait: Position, to: { y: 2 }, duration: 0.5, delay: 0.25 },
	{ trait: Opacity, to: { value: 1 }, duration: 0.5 },
]);
```

- A step names a trait, the fields to move, a duration in seconds, and optionally `delay`, `easing`, `repeat` and `yoyo`. Any trait with number fields works.
- `advanceTweens` moves every sequence on by `Time.elapsed` and destroys it when it ends, so pausing the pipeline pauses every tween.
- Starting a sequence on a trait that a running sequence on the same target animates cancels the older one. The new one starts from the current value, so nothing jumps.
- A destroyed target takes its sequences with it, through the `TweenOf` relation.
- While it runs, a sequence owns its traits: another system that writes the same trait is overwritten on the next frame.

## Postprocessing

- A pass is a TSL function in `postprocessingPasses/` that takes the colour of the picture so far and returns the colour to show.
- `EffectsController` builds the chain in a `RenderPipeline` and draws it in a frame callback with a priority, which takes the drawing over from React Three Fiber.
- The chain is `antialias(renderOutput(vignette(pass(scene, camera))))`: the scene, the passes that work on its light, the output transform (tone mapping and the screen's colour space), then the passes that work on the picture as it is shown. The chain applies the transform itself, so the pipeline's own is switched off.
- `antialias` smooths hard edges inside a surface, above all the edges of shadows. The renderer's own antialiasing only smooths the outlines of objects, and a shadow map with texels finer than a pixel still gives an edge that is on or off per pixel.
- Unmount `EffectsController` and the scene is drawn directly again.

## The shared environment

`EnvironmentController` mounts the camera, the lights, the ground and the room environment once, outside the scenes, so a scene switch recreates none of them. Their values are in `constants/camera.ts`, `lights.ts`, `shadows.ts`, `ground.ts` and `environment.ts`.

The room environment is a reflection map that PBR materials, such as the helmet's, reflect. `getRoomEnvironment(renderer)` builds it once per renderer, and the `EnvironmentMap` view attaches it to the scene.
