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

An ECS test, in `shared/ecs/__tests__/`:

```ts
it('drops a request that arrives while the throttle window is open', () => {
	const world = createTestWorld();
	const { loadScene, setObjectsVisibility } = actions(world);

	loadScene('test', spawnOneOfEach);
	setObjectsVisibility(false);
	advance(world, FADE_DURATION + 2 * FRAME);
	// The fade is over, but its window stays open for as long again.
	setObjectsVisibility(true);
	advance(world, 2 * WINDOW);

	expect(opacitiesOf(world)).toEqual([0, 0, 0, 0]);
});
```

A scene controller test, beside the controller:

```tsx
it('draws the torus turned with the pointer', async () => {
	const world = createTestWorld();
	const { setViewport, setPointer } = actions(world);
	const renderer = await renderScene(world, SCENE_NAME, TorusSceneController, pipeline);

	await waitUntil(() => renderer.scene.findAllByProps({ name: TORUS_NAME }).length === 1);
	// A first frame is drawn before the pointer moves, so the turn below is not the mesh's first write.
	await renderer.advanceFrames(1, FRAME);
	setViewport(800, 600);
	setPointer(800, 0);
	await renderer.advanceFrames(1, FRAME);

	const { rotation } = renderer.scene.findByProps({ name: TORUS_NAME }).instance;

	expect(rotation.y).toBeCloseTo(MAX_ROTATION_Y);
});
```

- `renderScene` and `renderInCanvas` return the test renderer, as one object, with `canvas` added to it: `renderer.scene`, `renderer.advanceFrames(count, FRAME)`, `renderer.update(content)`, `renderer.fireEvent(element, 'click', data)`.
- In a canvas test a frame is `await renderer.advanceFrames(1, FRAME)`: it runs the frame callbacks, and so the pipeline. In an ECS test it is `advance(world, seconds)`.
- The pointer is moved with the actions `setViewport(width, height)` and `setPointer(x, y)`, in pixels. `movePointer` fires a DOM event instead, which only `InputController` hears, so it is for tests that mount that controller.

## Helpers in `shared/testing/`

| Helper | Use |
| --- | --- |
| `createTestWorld()` | An app world, destroyed when the test ends. koota allows 16 worlds at a time |
| `advance(world, seconds, pipeline?)`, `FRAME` | Run the pipeline frame by frame. Pass the app's `pipeline` from `@/scenes` to include scene systems |
| `renderInCanvas(world, content)` | Render canvas content in the test renderer, inside the app's providers. Returns the test renderer with `canvas` added |
| `renderScene(world, name, SceneController, pipeline)` | Render a scene with the pipeline running, and wait until it is loaded |
| `renderInPage(world, content)` | Render page-side content with the testing library, inside the app's providers |
| `await movePointer(canvas, x, y)` | Fire a pointer move at the canvas, for a test that mounts `InputController` |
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
- No test downloads a model or a font: `jest.config.js` maps three.js's glTF and font loaders to the fakes in `shared/testing/`. The model is a box that reports seven files and has one clip, which lifts the box; in the font every character is a square.
- jsdom neither loads nor plays media: `jest.setup.js` makes a video count as loaded when it is asked to load and as playing once it is played. A test checks `paused` on the video.
- jsdom has no Web Audio: `jest.setup.js` gives it a stand-in, so three.js can build sound objects. A test checks `isPlaying` on the sound object.
- No test reaches the network: `jest.network.js` answers `fetch` with the file of that path under `public/`, which is how a JSON or a sound resource loads in a test.
- `renderInCanvas` gives each render a resource manager of its own, so nothing loaded outlives a test. A test that renders twice and wants one cache passes its own manager as the third argument.
- The test renderer has no graphics context, so GPU work is checked in the browser. `EnvironmentController` and `EffectsController` have no unit tests for that reason.

## The leak check

`src/scenes/__tests__/leak.test.tsx` runs over the scene list: it loads and unloads every scene twice and compares what is left in the world and in the scene graph after each round. A new scene is covered without writing a test.

In development `useLeakReport` makes the same comparison after every unload and also counts the renderer's geometries and textures. Growth is reported in the console and in the dev panel.

- A GPU count is reported only when it grows at two unloads in a row, because it also grows, once, when something shared is uploaded for the first time.
- An unload that a load follows at once is not counted. React's StrictMode unloads a scene and loads it again as soon as it mounts, and a hot reload does the same.
