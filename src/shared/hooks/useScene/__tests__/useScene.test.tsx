import React, { StrictMode } from 'react';
import { Loader, Texture } from 'three';

import { isSceneLoaded } from '@/shared/ecs/utils';
import { createTestWorld, renderInCanvas, waitUntil } from '@/shared/testing';
import { createResourceManager, defineResource } from '@/shared/utils';

import { type IUseSceneOptions, useScene } from '..';

const TREE_URL = '/scenes/test/tree.png';
const loads: string[] = [];
const spawns: string[] = [];
const reported: boolean[] = [];

/** A loader that fetches nothing: it records each load and delivers a texture of its own. */
class TreeLoader extends Loader<Texture> {
	load(url: string, onLoad: (texture: Texture) => void) {
		loads.push(url);
		queueMicrotask(() => onLoad(new Texture()));
	}
}

const tree = defineResource({ loader: TreeLoader, url: TREE_URL });

describe('useScene', () => {
	afterEach(() => {
		loads.length = 0;
		spawns.length = 0;
		reported.length = 0;
	});

	it('loads the scene while its controller is mounted', async () => {
		const world = createTestWorld();
		const renderer = await renderInCanvas(world, <TestSceneController />);

		expect(isSceneLoaded(world, 'test')).toBe(true);

		await renderer.unmount();

		expect(isSceneLoaded(world, 'test')).toBe(false);
	});

	it('tells its controller that the scene is loaded only once its own entities exist', async () => {
		const world = createTestWorld();

		// Another scene is in the world already, as it is for a moment when one scene replaces another.
		await renderInCanvas(world, <OtherSceneController />);
		await renderInCanvas(world, <TestSceneController />);

		expect(reported.at(0)).toBe(false);
		expect(reported.at(-1)).toBe(true);
	});

	it('makes its resources ready before the scene, holds them while it is loaded, and lets go when it unloads', async () => {
		const world = createTestWorld();
		const manager = createResourceManager();
		const renderer = await renderInCanvas(world, <TestSceneController resources={[tree]} />, manager);

		await waitUntil(() => isSceneLoaded(world, 'test'));
		manager.release('somebody else');
		await nextTask();

		expect(loads).toEqual([TREE_URL]);
		expect(manager.has(tree)).toBe(true);

		await renderer.unmount();
		await nextTask();

		expect(manager.has(tree)).toBe(false);
	});

	it('loads a resource again when the scene returns after it was freed', async () => {
		const world = createTestWorld();
		const manager = createResourceManager();
		const renderer = await renderInCanvas(world, <TestSceneController resources={[tree]} />, manager);

		await waitUntil(() => isSceneLoaded(world, 'test'));
		await renderer.unmount();
		await nextTask();
		await renderInCanvas(world, <TestSceneController resources={[tree]} />, manager);
		await waitUntil(() => isSceneLoaded(world, 'test'));

		expect(loads).toEqual([TREE_URL, TREE_URL]);
	});

	it('keeps its resources when it unloads and loads again at once, as it does in StrictMode', async () => {
		const world = createTestWorld();
		const manager = createResourceManager();
		// StrictMode rehearses the effects of what is added to a tree that is mounted already, so the canvas is rendered empty first.
		const renderer = await renderInCanvas(world, null, manager);

		await renderer.update(
			<StrictMode>
				<TestSceneController resources={[tree]} />
			</StrictMode>,
		);
		await waitUntil(() => isSceneLoaded(world, 'test'));
		await nextTask();

		// StrictMode has loaded the scene, unloaded it and loaded it again.
		expect(spawns).toHaveLength(2);
		expect(manager.has(tree)).toBe(true);
		expect(loads).toEqual([TREE_URL]);
	});
});

function TestSceneController(props: IUseSceneOptions) {
	reported.push(useScene('test', recordSpawn, props));

	return null;
}

function OtherSceneController() {
	useScene('other', spawnNothing);

	return null;
}

function spawnNothing() {}

function recordSpawn() {
	spawns.push('test');
}

/** Waits until everything that was queued for the current step has run. */
function nextTask() {
	return new Promise(resolve => setTimeout(resolve));
}
