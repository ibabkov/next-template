import type { World } from 'koota';
import React, { StrictMode } from 'react';
import { Object3D } from 'three';

import { afterTest, createTestWorld, renderInCanvas } from '@/shared/testing';

import { useScene } from '..';

describe('useLeakReport', () => {
	it('reports what a visit left behind, and takes no report from the unload that StrictMode rehearses', async () => {
		const world = createTestWorld();
		const warnings = collectLeakWarnings();

		runAsDevelopment();

		// One object is left in the scene graph during the first visit. A report taken at the rehearsal, before it, would see growth at once.
		await visitScene(world, 1);

		expect(warnings).toEqual([]);

		await visitScene(world, 2);

		expect(warnings).toEqual(['Scene "leaky" left 1 more scene objects behind than on its previous unload.']);
	});

	it('reports nothing outside development', async () => {
		const world = createTestWorld();
		const warnings = collectLeakWarnings();

		await visitScene(world, 1);
		await visitScene(world, 2);

		expect(warnings).toEqual([]);
	});
});

/** Mounts the scene in StrictMode, leaves the given number of objects in the scene graph, and unmounts it. */
async function visitScene(world: World, leftovers: number) {
	// StrictMode rehearses the effects of what is added to a tree that is mounted already, so the canvas is rendered empty first.
	const renderer = await renderInCanvas(world, null);

	await renderer.update(
		<StrictMode>
			<TestSceneController />
		</StrictMode>,
	);
	for (let index = 0; index < leftovers; index++) renderer.scene.instance.add(new Object3D());
	await renderer.unmount();
	await nextTask();
}

function TestSceneController() {
	useScene('leaky', spawnNothing);

	return null;
}

function spawnNothing() {}

/** The report runs in development only. */
function runAsDevelopment() {
	const environment = jest.replaceProperty(process.env, 'NODE_ENV', 'development');

	afterTest(() => environment.restore());
}

/** Collects the report's console warnings, and keeps them and every other warning out of the test output. */
function collectLeakWarnings() {
	const warnings: string[] = [];
	const warn = jest.spyOn(console, 'warn').mockImplementation(warning => {
		if (String(warning).startsWith('Scene ')) warnings.push(String(warning));
	});

	afterTest(() => warn.mockRestore());

	return warnings;
}

/** Waits until everything that was queued for the current step has run. */
function nextTask() {
	return new Promise(resolve => setTimeout(resolve));
}
