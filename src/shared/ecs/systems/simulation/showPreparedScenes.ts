import { Not, type World } from 'koota';

import { SCENE_PREPARATION_FRAMES } from '@/shared/constants';
import { IsShown, Scene } from '@/shared/ecs/traits/state';
import { requestFrame } from '@/shared/ecs/utils';

/**
 * Shows a loaded scene once it has been drawn for a few frames, and keeps frames coming until then. Those frames are
 * ordinary ones behind the loader screen: every sync system has run before the renderer first meets the scene's objects.
 */
export function showPreparedScenes(world: World) {
	const preparing = world.query(Scene, Not(IsShown));

	preparing.updateEach(([scene]) => {
		scene.frames++;
	});
	// The pipeline runs before a frame is drawn, so a scene in this frame has been drawn one time fewer.
	preparing.forEach(entity => {
		if (entity.get(Scene)!.frames > SCENE_PREPARATION_FRAMES) entity.add(IsShown);
	});

	if (world.query(Scene, Not(IsShown)).length > 0) requestFrame(world);
}
