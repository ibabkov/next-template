import { FOX_CLIP, FOX_POSITION, FOX_ROTATION_Y, FOX_SCALE } from '@/scenes/helmet/constants';
import { IsFox } from '@/scenes/helmet/ecs/traits/state';
import { Animation, Position, Rotation, Scale } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';

/** The fox: it stands beside the ring and plays its clip over and over. Nothing fades it or turns it with the pointer. */
export function spawnFox(scene: Scene) {
	const [x, y, z] = FOX_POSITION;

	return scene.spawn(
		IsFox,
		Position({ x, y, z }),
		Rotation({ x: 0, y: FOX_ROTATION_Y, z: 0 }),
		Scale({ x: FOX_SCALE, y: FOX_SCALE, z: FOX_SCALE }),
		Animation({ clip: FOX_CLIP }),
	);
}
