import { act, render, screen } from '@testing-library/react';
import React from 'react';

import { AppStoreProvider, type IAppActions, useAppStore } from '@/shared/stores';

import { LoadingController } from '..';

describe('LoadingController', () => {
	it('shows nothing while no scene is requested', () => {
		renderWithStore();

		expect(screen.queryByRole('status')).toBeNull();
	});

	it('shows the loader, without a bar, as soon as a scene is requested', () => {
		const store = renderWithStore();

		act(() => store().requestScene('helmet'));

		expect(screen.getByRole('status')).toBeTruthy();
		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('shows the loaded share of the files', () => {
		const store = renderWithStore();

		act(() => store().requestScene('helmet'));
		act(() => store().setLoadingProgress('helmet', 3 / 7));

		expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('43');
	});

	it('ignores the files of a scene that is no longer the requested one', () => {
		const store = renderWithStore();

		act(() => store().requestScene('helmet'));
		act(() => store().requestScene('torus'));
		act(() => store().setLoadingProgress('helmet', 3 / 7));

		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('hides the loader once the requested scene is on screen', () => {
		const store = renderWithStore();

		act(() => store().requestScene('helmet'));
		act(() => store().markSceneReady('helmet'));

		expect(screen.queryByRole('status')).toBeNull();
	});

	it('shows the loader again, without the share of the previous scene, when another scene is requested', () => {
		const store = renderWithStore();

		act(() => store().requestScene('helmet'));
		act(() => store().setLoadingProgress('helmet', 1));
		act(() => store().markSceneReady('helmet'));
		act(() => store().requestScene('torus'));

		expect(screen.getByRole('status')).toBeTruthy();
		expect(screen.queryByRole('progressbar')).toBeNull();
	});
});

/** Renders the controller with a real app store and returns a way to call the store's actions. */
function renderWithStore() {
	let actions: IAppActions | undefined;
	const StoreAccess = () => {
		actions = useAppStore(state => state);

		return null;
	};

	render(
		<AppStoreProvider>
			<StoreAccess />
			<LoadingController />
		</AppStoreProvider>,
	);

	return () => actions!;
}
