'use client';

import React from 'react';

import { selectIsSceneLoading, selectLoadingProgress, useAppStore } from '@/shared/stores';
import { Loader } from '@/shared/views/dom';

/** Shows the loading screen while the requested scene is not on screen yet, and never otherwise. */
export const LoadingController = () => {
	const isSceneLoading = useAppStore(selectIsSceneLoading);
	const progress = useAppStore(selectLoadingProgress);

	return isSceneLoading ? <Loader progress={progress} /> : null;
};
