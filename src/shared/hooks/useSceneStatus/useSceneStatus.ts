import { useQuery } from 'koota/react';

import { IsShown } from '@/shared/ecs/traits/input';
import { Scene } from '@/shared/ecs/traits/state';
import { selectActiveScene, selectFailedScene, useAppStore } from '@/shared/stores';
import type { SceneStatus } from '@/shared/types';

/**
 * Where the requested scene stands, or null while none is requested. The request and a failure are facts of the app,
 * kept in the app store; whether the scene is being prepared or is shown is read from the scene's entity in the world.
 */
export function useSceneStatus(): SceneStatus | null {
	const activeScene = useAppStore(selectActiveScene);
	const failedScene = useAppStore(selectFailedScene);
	const scene = useQuery(Scene).find(entity => entity.get(Scene)?.name === activeScene);
	const isShown = useQuery(Scene, IsShown).some(entity => entity.get(Scene)?.name === activeScene);

	if (!activeScene) return null;
	if (failedScene === activeScene) return 'failed';
	if (!scene) return 'loading';

	return isShown ? 'ready' : 'preparing';
}
