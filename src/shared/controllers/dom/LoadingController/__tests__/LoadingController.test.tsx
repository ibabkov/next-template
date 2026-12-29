import { act, fireEvent, screen } from '@testing-library/react';
import type { World } from 'koota';
import React from 'react';

import { actions } from '@/shared/ecs/actions';
import { Scene } from '@/shared/ecs/traits/state';
import { type IAppActions, useAppStore } from '@/shared/stores';
import { createTestWorld, renderInPage } from '@/shared/testing';

import { LoadingController } from '..';

describe('LoadingController', () => {
	it('shows nothing while no scene is requested', () => {
		renderWithStore(createTestWorld());

		expect(screen.queryByRole('status')).toBeNull();
	});

	it('shows the loader, without a bar, as soon as a scene is requested', () => {
		const store = renderWithStore(createTestWorld());

		act(() => store().requestScene('helmet'));

		expect(screen.getByRole('status').textContent).toBe('Loading');
		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('shows the loaded share of the files', () => {
		const store = renderWithStore(createTestWorld());

		act(() => store().requestScene('helmet'));
		act(() => store().setLoadingProgress('helmet', 3 / 7));

		expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('43');
	});

	it('ignores the files of a scene that is no longer the requested one', () => {
		const store = renderWithStore(createTestWorld());

		act(() => store().requestScene('helmet'));
		act(() => store().requestScene('torus'));
		act(() => store().setLoadingProgress('helmet', 3 / 7));

		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('says that the scene is being prepared once it is loaded, and leaves once the scene is shown', () => {
		const world = createTestWorld();
		const store = renderWithStore(world);

		act(() => store().requestScene('helmet'));

		act(() => void actions(world).loadScene('helmet', spawnNothing));

		expect(screen.getByRole('status').textContent).toBe('Preparing');

		act(() => actions(world).markSceneReady(world.queryFirst(Scene)!));

		expect(screen.queryByRole('status')).toBeNull();
	});

	it('shows the loader again, without the share of the previous scene, when another scene is requested', () => {
		const world = createTestWorld();
		const store = renderWithStore(world);

		act(() => store().requestScene('helmet'));
		act(() => store().setLoadingProgress('helmet', 1));
		act(() => actions(world).markSceneReady(actions(world).loadScene('helmet', spawnNothing)));
		act(() => store().requestScene('torus'));

		expect(screen.getByRole('status')).toBeTruthy();
		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('says that the scene failed, and loads it again when asked to try again', () => {
		const store = renderWithStore(createTestWorld());

		act(() => store().requestScene('helmet'));
		act(() => store().failScene('helmet'));

		expect(screen.getByRole('alert').textContent).toContain('The scene could not be loaded');

		fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

		expect(screen.getByRole('status').textContent).toBe('Loading');
	});
});

/** Renders the controller with a real app store and the given world, and returns a way to call the store's actions. */
function renderWithStore(world: World) {
	let store: IAppActions | undefined;
	const StoreAccess = () => {
		store = useAppStore(state => state);

		return null;
	};

	renderInPage(
		world,
		<>
			<StoreAccess />
			<LoadingController />
		</>,
	);

	return () => store!;
}

function spawnNothing() {}
