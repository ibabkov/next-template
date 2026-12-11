'use client';

import React from 'react';

import { pipeline, routes, scenes } from '@/scenes';
import { AppStoreProvider, SettingsStoreProvider } from '@/shared/stores';

import { ApplicationController } from '../ApplicationController';

export interface IRootControllerProps {
	children: React.ReactNode;
}

/**
 * Mounts the app with what only the composition root knows: the scene list and the pipeline.
 * The one file under shared/ that imports from scenes/: the layout is a Server Component and cannot pass functions.
 */
export const RootController = (props: IRootControllerProps) => {
	const { children } = props;

	return (
		<AppStoreProvider>
			<SettingsStoreProvider>
				<ApplicationController scenes={scenes} routes={routes} pipeline={pipeline}>
					{children}
				</ApplicationController>
			</SettingsStoreProvider>
		</AppStoreProvider>
	);
};
