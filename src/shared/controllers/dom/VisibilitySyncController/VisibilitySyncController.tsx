'use client';

import { useActions } from 'koota/react';
import { useEffect } from 'react';

import { actions } from '@/shared/ecs/actions';
import { selectActiveScene, selectAreObjectsVisible, useAppStore, useSettingsStore } from '@/shared/stores';

/**
 * Carries the visibility setting from the settings store to the world, where a system fades the objects.
 * A change of scene puts the setting back to visible, so a scene always starts with everything shown.
 */
export const VisibilitySyncController = () => {
	const activeScene = useAppStore(selectActiveScene);
	const areObjectsVisible = useSettingsStore(selectAreObjectsVisible);
	const setObjectsVisible = useSettingsStore(state => state.setObjectsVisible);
	const { setObjectsVisibility } = useActions(actions);

	useEffect(() => {
		setObjectsVisible(true);
	}, [activeScene, setObjectsVisible]);

	useEffect(() => {
		setObjectsVisibility(areObjectsVisible);
	}, [areObjectsVisible, setObjectsVisibility]);

	return null;
};
