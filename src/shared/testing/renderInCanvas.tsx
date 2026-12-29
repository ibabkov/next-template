import ReactThreeTestRenderer from '@react-three/test-renderer';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React, { Suspense } from 'react';

import { ResourceManagerContext } from '@/shared/hooks';
import { AppStoreProvider } from '@/shared/stores';
import { createResourceManager } from '@/shared/utils';

import { afterTest } from './afterTest';

/**
 * Renders canvas content in the test renderer, inside the providers the app gives it. `update` keeps those providers.
 * Also returns the canvas element, for firing DOM events at it. The content is unmounted when the test ends.
 * Each call gets a resource manager of its own, unless one is passed in to share between renders.
 */
export async function renderInCanvas(world: World, children: React.ReactNode, resourceManager = createResourceManager()) {
	let canvas: HTMLCanvasElement | undefined;
	const withProviders = (content: React.ReactNode) => (
		<AppStoreProvider>
			<WorldProvider world={world}>
				<ResourceManagerContext value={resourceManager}>
					<Suspense fallback={null}>{content}</Suspense>
				</ResourceManagerContext>
			</WorldProvider>
		</AppStoreProvider>
	);
	const renderer = await ReactThreeTestRenderer.create(withProviders(children), { beforeReturn: element => (canvas = element) });

	afterTest(() => renderer.unmount());

	return { ...renderer, canvas: canvas!, update: (content: React.ReactNode) => renderer.update(withProviders(content)) };
}
