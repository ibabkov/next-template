import { render } from '@testing-library/react';
import React from 'react';

import { AppStoreProvider, selectActiveScene, useAppStore } from '@/shared/stores';

import { SceneRequestController } from '..';

describe('SceneRequestController', () => {
	it('requests its scene while it is mounted and releases it when it unmounts', () => {
		const { seen, Probe } = createSceneProbe();
		const { rerender } = render(
			<AppStoreProvider>
				<Probe />
				<SceneRequestController scene="helmet" />
			</AppStoreProvider>,
		);

		expect(seen.at(-1)).toBe('helmet');

		rerender(
			<AppStoreProvider>
				<Probe />
			</AppStoreProvider>,
		);

		expect(seen.at(-1)).toBeNull();
	});

	it('hands over to the next page without a moment with no scene', () => {
		const { seen, Probe } = createSceneProbe();
		const { rerender } = render(
			<AppStoreProvider>
				<Probe />
				<SceneRequestController key="helmet" scene="helmet" />
			</AppStoreProvider>,
		);

		rerender(
			<AppStoreProvider>
				<Probe />
				<SceneRequestController key="torus" scene="torus" />
			</AppStoreProvider>,
		);

		expect(seen.at(-1)).toBe('torus');
		expect(seen.slice(seen.indexOf('helmet'))).not.toContain(null);
	});
});

/** A component that records every requested scene it is rendered with. */
function createSceneProbe() {
	const seen: (string | null)[] = [];
	const Probe = () => {
		seen.push(useAppStore(selectActiveScene));

		return null;
	};

	return { seen, Probe };
}
