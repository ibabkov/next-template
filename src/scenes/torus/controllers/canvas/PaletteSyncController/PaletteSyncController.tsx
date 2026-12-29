import { useActions } from 'koota/react';
import { useEffect } from 'react';

import { torusActions } from '@/scenes/torus/ecs/actions';
import { palette } from '@/scenes/torus/resources';
import { useResource } from '@/shared/hooks';

/** Hands the loaded palette to the world, where the system that tints a clicked helmet reads it. Renders nothing. */
export const PaletteSyncController = () => {
	const colors = useResource(palette);
	const { setPalette } = useActions(torusActions);

	useEffect(() => {
		setPalette(colors);
	}, [colors, setPalette]);

	return null;
};
