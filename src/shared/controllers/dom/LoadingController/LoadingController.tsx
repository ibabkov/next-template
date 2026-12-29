'use client';

import React from 'react';

import { useSceneStatus } from '@/shared/hooks';
import { selectLoadingProgress, useAppStore } from '@/shared/stores';
import { Loader } from '@/shared/views/dom';

/**
 * Shows the loading screen for as long as the requested scene is not on screen: while it loads, while the renderer
 * prepares it, and, with a way to try again, after it failed.
 */
export const LoadingController = () => {
	const status = useSceneStatus();
	const progress = useAppStore(selectLoadingProgress);
	const retryScene = useAppStore(state => state.retryScene);

	if (status === null || status === 'ready') return null;

	return <Loader status={status} progress={status === 'loading' ? progress : null} onRetry={retryScene} />;
};
