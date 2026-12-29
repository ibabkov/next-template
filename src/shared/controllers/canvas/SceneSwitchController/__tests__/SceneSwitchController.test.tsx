import React from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { SceneRequestController } from '@/shared/controllers/dom';
import { isSceneLoaded } from '@/shared/ecs/utils';
import { useScene } from '@/shared/hooks';
import { selectIsSceneLoading, selectLoadingProgress, useAppStore } from '@/shared/stores';
import { createTestWorld, FAKE_MODEL_FILES, holdFakeModels, renderInCanvas, waitUntil } from '@/shared/testing';
import { createResourceManager, defineResource } from '@/shared/utils';

import { SceneSwitchController } from '..';

const model = defineResource({ loader: GLTFLoader, url: '/model.gltf' });
const scenes = { instant: InstantSceneController, slow: SlowSceneController, sharing: SharingSceneController };

describe('SceneSwitchController', () => {
	it('shows the loader, with the loaded share, until the files of the scene are loaded', async () => {
		const world = createTestWorld();
		const { seen, StoreProbe } = createStoreProbe();
		const letModelsLoad = holdFakeModels();

		await renderInCanvas(world, withScene('slow', <StoreProbe />));

		expect(seen.at(-1)?.isSceneLoading).toBe(true);
		expect(isSceneLoaded(world, 'slow')).toBe(false);

		letModelsLoad();
		await waitUntil(() => isSceneLoaded(world, 'slow'));

		expect(seen.at(-1)?.isSceneLoading).toBe(false);

		// Which shares get rendered depends on timing, so the test checks what holds for all of them:
		// each is a whole number of files, they never go back, and the last one is the whole.
		const shares = seen.map(state => state.loadingProgress).filter(share => share !== null);

		for (const share of shares) expect(share * FAKE_MODEL_FILES).toBeCloseTo(Math.round(share * FAKE_MODEL_FILES));
		expect(shares).toEqual([...shares].sort((a, b) => a - b));
		expect(shares.at(-1)).toBe(1);
	});

	it('unloads the previous scene at once when the next one still has files to load', async () => {
		const world = createTestWorld();
		const { seen, StoreProbe } = createStoreProbe();
		const renderer = await renderInCanvas(world, withScene('instant', <StoreProbe />));

		expect(isSceneLoaded(world, 'instant')).toBe(true);
		expect(seen.at(-1)?.isSceneLoading).toBe(false);

		const letModelsLoad = holdFakeModels();

		await renderer.update(withScene('slow', <StoreProbe />));

		expect(isSceneLoaded(world, 'instant')).toBe(false);
		expect(isSceneLoaded(world, 'slow')).toBe(false);
		expect(seen.at(-1)?.isSceneLoading).toBe(true);

		letModelsLoad();
		await waitUntil(() => isSceneLoaded(world, 'slow'));

		expect(seen.at(-1)?.isSceneLoading).toBe(false);
	});

	it('opens a scene whose files are still held by another scene without a loader', async () => {
		const world = createTestWorld();
		const { seen, StoreProbe } = createStoreProbe();
		const renderer = await renderInCanvas(world, withScene('slow', <StoreProbe />));

		await waitUntil(() => isSceneLoaded(world, 'slow'));
		// The next scene needs the same file. It holds the file before the first scene lets go, so nothing is loaded again.
		await renderer.update(withScene('sharing', <StoreProbe />));

		expect(isSceneLoaded(world, 'sharing')).toBe(true);
		expect(seen.at(-1)?.isSceneLoading).toBe(false);
	});

	it('lets go of the files of a scene that is left while it loads', async () => {
		const world = createTestWorld();
		const manager = createResourceManager();
		const { StoreProbe } = createStoreProbe();

		holdFakeModels();

		const renderer = await renderInCanvas(world, withScene('slow', <StoreProbe />), manager);

		expect(manager.has(model)).toBe(true);

		await renderer.update(withScene('instant', <StoreProbe />));
		await waitUntil(() => !manager.has(model));

		expect(isSceneLoaded(world, 'slow')).toBe(false);
	});

	it('shows the loader again when a scene that has left the screen is requested anew', async () => {
		const world = createTestWorld();
		const { seen, StoreProbe } = createStoreProbe();
		const renderer = await renderInCanvas(world, withScene('instant', <StoreProbe />));

		// A status page requests nothing, so the scene leaves. Then a page asks for it again, and it is not back yet.
		await renderer.update(<StoreProbe />);
		await renderer.update(
			<>
				<SceneRequestController scene="instant" />
				<StoreProbe />
			</>,
		);

		expect(seen.at(-1)?.isSceneLoading).toBe(true);
	});

	it('loads the files again, behind the loader, after nobody held them any more', async () => {
		const world = createTestWorld();
		const manager = createResourceManager();
		const { seen, StoreProbe } = createStoreProbe();
		const renderer = await renderInCanvas(world, withScene('slow', <StoreProbe />), manager);

		await waitUntil(() => isSceneLoaded(world, 'slow'));
		await renderer.update(withScene('instant', <StoreProbe />));
		await waitUntil(() => !manager.has(model));
		const letModelsLoad = holdFakeModels();

		await renderer.update(withScene('slow', <StoreProbe />));

		expect(isSceneLoaded(world, 'slow')).toBe(false);
		expect(seen.at(-1)?.isSceneLoading).toBe(true);

		letModelsLoad();
		await waitUntil(() => isSceneLoaded(world, 'slow'));

		expect(seen.at(-1)?.isSceneLoading).toBe(false);
	});
});

/** The canvas content of the app, reduced to the scene switch, with a page that requests the given scene. */
function withScene(scene: string, probe: React.ReactNode) {
	return (
		<>
			<SceneRequestController key={scene} scene={scene} />
			<SceneSwitchController scenes={scenes} />
			{probe}
		</>
	);
}

function InstantSceneController() {
	useScene('instant', spawnNothing);

	return null;
}

function SlowSceneController() {
	useScene('slow', spawnNothing, { resources: [model] });

	return null;
}

function SharingSceneController() {
	useScene('sharing', spawnNothing, { resources: [model] });

	return null;
}

function spawnNothing() {}

/** A component that records the loading state of the app store on every render. */
function createStoreProbe() {
	const seen: { isSceneLoading: boolean; loadingProgress: number | null }[] = [];
	const StoreProbe = () => {
		seen.push({ isSceneLoading: useAppStore(selectIsSceneLoading), loadingProgress: useAppStore(selectLoadingProgress) });

		return null;
	};

	return { seen, StoreProbe };
}
