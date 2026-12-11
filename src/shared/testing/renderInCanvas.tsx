import ReactThreeTestRenderer from '@react-three/test-renderer';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React, { Suspense } from 'react';

import { AppStoreProvider } from '@/shared/stores';

/** Renders canvas content in the test renderer, inside the providers the app gives it. `update` keeps those providers. */
export async function renderInCanvas(world: World, children: React.ReactNode) {
	const withProviders = (content: React.ReactNode) => (
		<AppStoreProvider>
			<WorldProvider world={world}>
				<Suspense fallback={null}>{content}</Suspense>
			</WorldProvider>
		</AppStoreProvider>
	);
	const renderer = await ReactThreeTestRenderer.create(withProviders(children));

	return { ...renderer, update: (content: React.ReactNode) => renderer.update(withProviders(content)) };
}
