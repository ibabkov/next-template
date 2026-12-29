import { SCREEN_POSITION } from '@/scenes/torus/constants';
import { IsScreen } from '@/scenes/torus/ecs/traits/state';
import { Position, Rotation, Scale } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';

/** The screen behind the ring. Nothing fades it or turns it with the pointer. */
export function spawnScreen(scene: Scene) {
	const [x, y, z] = SCREEN_POSITION;

	return scene.spawn(IsScreen, Position({ x, y, z }), Rotation, Scale);
}
