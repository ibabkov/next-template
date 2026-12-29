import type { Entity } from 'koota';
import { useActions } from 'koota/react';
import { useEffect } from 'react';

import { actions } from '@/shared/ecs/actions';

/** Links an entity to the video it shows for as long as the calling controller is mounted, so the sync stage can play it. */
export function useVideoRef(entity: Entity, video: HTMLVideoElement) {
	const { attachVideo } = useActions(actions);

	useEffect(() => {
		attachVideo(entity, video);

		return () => attachVideo(entity, null);
	}, [entity, video, attachVideo]);
}
