'use client';

import { useTrait, useWorld } from 'koota/react';
import { button, folder, useControls } from 'leva';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { FadeThrottle } from '@/shared/ecs/traits/state';
import { selectAreObjectsVisible, selectLeakWarnings, useAppStore, useSettingsStore } from '@/shared/stores';
import type { SceneRoutes } from '@/shared/types';

const VISIBILITY = 'Objects visible';
const LEAKS = 'Leaks';
const NO_LEAKS = 'none';

export interface IDevHudControllerProps {
	routes: SceneRoutes;
}

/**
 * The development panel: a checkbox that shows and hides the helmets and tori, a button for each scene,
 * and what scenes left behind when they unloaded. It is loaded in development only, so no build ships it.
 */
export const DevHudController = (props: IDevHudControllerProps) => {
	const { routes } = props;
	const router = useRouter();
	const world = useWorld();
	const isFadeThrottled = useTrait(world, FadeThrottle)?.isOpen ?? false;
	const areObjectsVisible = useSettingsStore(selectAreObjectsVisible);
	const setObjectsVisible = useSettingsStore(state => state.setObjectsVisible);
	const leakWarnings = useAppStore(selectLeakWarnings);

	const [, setControls] = useControls(
		() => ({
			// Locked while the fade's throttle window is open: a toggle made then would be dropped.
			[VISIBILITY]: { value: true, disabled: isFadeThrottled, onChange: (value: boolean) => setObjectsVisible(value) },
			Scenes: folder(Object.fromEntries(Object.entries(routes).map(([name, route]) => [name, button(() => router.push(route))]))),
			[LEAKS]: { value: NO_LEAKS, editable: false, rows: 3 },
		}),
		[isFadeThrottled, routes, router, setObjectsVisible],
	);

	// The stores are the source of truth, and the panel follows them: a scene switch, for one, resets the setting.
	useEffect(() => {
		setControls({ [VISIBILITY]: areObjectsVisible });
	}, [areObjectsVisible, isFadeThrottled, setControls]);

	useEffect(() => {
		setControls({ [LEAKS]: leakWarnings.join('\n') || NO_LEAKS });
	}, [leakWarnings, setControls]);

	return null;
};
