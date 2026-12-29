import type { Entity } from 'koota';
import { useActions } from 'koota/react';
import { useCallback } from 'react';
import type { Audio } from 'three';

import { actions } from '@/shared/ecs/actions';

/**
 * A ref callback for the sound object of an entity: it links the two while the object is mounted,
 * so a sync system can play the entity's sound.
 */
export function useAudioRef(entity: Entity) {
	const { attachAudio } = useActions(actions);

	return useCallback(
		(audio: Audio | null) => {
			if (!audio) return;

			attachAudio(entity, audio);

			return () => attachAudio(entity, null);
		},
		[entity, attachAudio],
	);
}
