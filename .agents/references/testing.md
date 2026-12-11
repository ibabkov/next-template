# Testing

Jest 30 through `next/jest`, `@testing-library/react` for the page side, `@react-three/test-renderer` for the canvas side.

## Test surface

A test reaches a layer through its public contract, so it breaks when behaviour breaks and not when code is rearranged.

| Layer | A test may | A test may not |
| --- | --- | --- |
| ECS | Create a world, load a scene or spawn with prefabs, call actions, run the pipeline, read traits | Import a system or a stage; call `spawn` itself |
| Store | Create the store, call its actions, read its state | Reach into middleware |
| View | Render with props; assert on the output and on callbacks passed as props | |
| Controller | Render with a real world and real stores, fire events, advance frames, assert on the scene or the world | Mock ECS code or stores |
| Util | Call the function | |

Assert on `state/` traits or on the rendered scene, which are results. Avoid asserting on `input/` and `events/` traits: they are steps on the way.

```ts
// shared/ecs/__tests__/visibility.test.ts
it('fades every helmet and torus over the fade duration, however it is drawn', () => {
	const world = createTestWorld();
	const { loadScene, setObjectsVisibility } = actions(world);

	loadScene('test', spawnOneOfEach);
	setObjectsVisibility(false);
	advance(world, FADE_DURATION + FRAME);

	expect(opacitiesOf(world)).toEqual([0, 0, 0, 0]);
});
```

## Helpers in `shared/testing/`

| Helper | Use |
| --- | --- |
| `createTestWorld()` | An app world, destroyed when the test ends. koota allows 16 worlds at a time |
| `advance(world, seconds, pipeline?)`, `FRAME` | Run the pipeline frame by frame. Pass the app's `pipeline` from `@/scenes` to include scene systems |
| `renderInCanvas(world, content)` | Render canvas content in the test renderer, inside the app's providers. Returns the renderer and its `canvas` |
| `renderScene(world, name, SceneController, pipeline)` | Render a scene with the pipeline running, and wait until it is loaded |
| `renderInPage(world, content)` | Render page-side content with the testing library, inside the app's providers |
| `movePointer(canvas, x, y)` | Fire a pointer move at the canvas |
| `waitUntil(condition)` | Let React and timers run until the condition holds |
| `holdFakeModels()` | Keep the fake model from loading until the returned function is called |
| `afterTest(task)` | Undo something when the test ends, last registered first |

## Guardrails

Lint enforces these in `eslint/tests.js`:

- No `jest.mock` or `jest.spyOn` on project modules. Fake only browser and network boundaries, such as the router of `next/navigation`.
- No snapshots, of markup or of the scene graph.
- No lookup by position: give a scene object a name and find it by `findByProps({ name })`. An instanced mesh reports the type `Mesh` too, so a type does not tell them apart.
- Helpers and fakes are function declarations at the end of the test file. One needed by several files lives in a `testing/` folder.

## Habits

- After writing a test, break the behaviour once and watch the test fail. A test that cannot fail checks nothing.
- No test downloads a model: `jest.config.js` maps three.js's glTF loader to the fake in `shared/testing/`, which reports seven files and delivers a box.
- The test renderer has no graphics context, so GPU work is checked in the browser. `EnvironmentController` and `EffectsController` have no unit tests for that reason.

## The leak check

`src/scenes/__tests__/leak.test.tsx` runs over the scene list: it loads and unloads every scene twice and compares what is left in the world and in the scene graph after each round. A new scene is covered without writing a test.

In development the same comparison runs after every unload and also counts the renderer's geometries and textures. Growth is reported in the console and in the dev panel.
