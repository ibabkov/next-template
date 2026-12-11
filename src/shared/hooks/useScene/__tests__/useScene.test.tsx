import React from 'react';

import { isSceneLoaded } from '@/shared/ecs/utils';
import { createTestWorld, renderInCanvas } from '@/shared/testing';

import { useScene } from '..';

describe('useScene', () => {
	it('loads the scene while its controller is mounted', async () => {
		const world = createTestWorld();
		const renderer = await renderInCanvas(world, <TestSceneController owns={[]} />);

		expect(isSceneLoaded(world, 'test')).toBe(true);

		await renderer.unmount();

		expect(isSceneLoaded(world, 'test')).toBe(false);
	});

	it('disposes what the scene owns when it unloads', async () => {
		const world = createTestWorld();
		const geometries = { treeGeometry: createDisposable() };
		const renderer = await renderInCanvas(world, <TestSceneController owns={[geometries]} />);

		expect(geometries.treeGeometry.dispose).not.toHaveBeenCalled();

		await renderer.unmount();

		expect(geometries.treeGeometry.dispose).toHaveBeenCalledTimes(1);
	});
});

function TestSceneController(props: { owns: Record<string, { dispose: () => void }>[] }) {
	useScene('test', spawnNothing, { owns: props.owns });

	return null;
}

function spawnNothing() {}

function createDisposable() {
	return { dispose: jest.fn() };
}
