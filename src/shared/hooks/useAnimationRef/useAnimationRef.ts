import type { Entity } from 'koota';
import { useActions } from 'koota/react';
import { useCallback } from 'react';
import { type AnimationClip, AnimationMixer, type Object3D } from 'three';

import { actions } from '@/shared/ecs/actions';

/**
 * A ref callback for the object whose clips an entity plays: while the object is mounted, a mixer for it is linked
 * to the entity, so the sync stage can pose the object as the entity's `Animation` says.
 */
export function useAnimationRef(entity: Entity, clips: AnimationClip[]) {
	const { attachAnimation } = useActions(actions);

	return useCallback(
		(object: Object3D | null) => {
			if (!object) return;

			const mixer = new AnimationMixer(object);

			attachAnimation(entity, { mixer, clips });

			return () => {
				attachAnimation(entity, null);
				mixer.stopAllAction();
				mixer.uncacheRoot(object);
			};
		},
		[entity, clips, attachAnimation],
	);
}
