import { render } from '@testing-library/react';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React from 'react';

import { AppStoreProvider, SettingsStoreProvider } from '@/shared/stores';

/** Renders page-side content with the testing library, inside the providers the app gives it. `rerender` keeps those providers. */
export function renderInPage(world: World, children: React.ReactNode) {
	const withProviders = (content: React.ReactNode) => (
		<AppStoreProvider>
			<SettingsStoreProvider>
				<WorldProvider world={world}>{content}</WorldProvider>
			</SettingsStoreProvider>
		</AppStoreProvider>
	);
	const result = render(withProviders(children));

	return { ...result, rerender: (content: React.ReactNode) => result.rerender(withProviders(content)) };
}
