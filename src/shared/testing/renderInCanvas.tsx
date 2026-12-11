import ReactThreeTestRenderer from '@react-three/test-renderer';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React, { Suspense } from 'react';

import { AppStoreProvider } from '@/shared/stores';

/** Renders canvas content in the test renderer, inside the providers the app gives it. */
export async function renderInCanvas(world: World, children: React.ReactNode) {
	return ReactThreeTestRenderer.create(
		<AppStoreProvider>
			<WorldProvider world={world}>
				<Suspense fallback={null}>{children}</Suspense>
			</WorldProvider>
		</AppStoreProvider>,
	);
}
