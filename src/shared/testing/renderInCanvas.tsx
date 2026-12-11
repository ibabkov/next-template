import ReactThreeTestRenderer from '@react-three/test-renderer';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React, { Suspense } from 'react';

import { AppStoreProvider } from '@/shared/stores';

import { afterTest } from './afterTest';

/**
 * Renders canvas content in the test renderer, inside the providers the app gives it. `update` keeps those providers.
 * Also returns the canvas element, for firing DOM events at it. The content is unmounted when the test ends.
 */
export async function renderInCanvas(world: World, children: React.ReactNode) {
	let canvas: HTMLCanvasElement | undefined;
	const withProviders = (content: React.ReactNode) => (
		<AppStoreProvider>
			<WorldProvider world={world}>
				<Suspense fallback={null}>{content}</Suspense>
			</WorldProvider>
		</AppStoreProvider>
	);
	const renderer = await ReactThreeTestRenderer.create(withProviders(children), { beforeReturn: element => (canvas = element) });

	afterTest(() => renderer.unmount());

	return { ...renderer, canvas: canvas!, update: (content: React.ReactNode) => renderer.update(withProviders(content)) };
}
