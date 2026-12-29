import type { World } from 'koota';

import { VideoRef } from '@/shared/ecs/traits/refs';
import { requestFrame } from '@/shared/ecs/utils';

/**
 * Keeps the video of every entity that shows one playing, and keeps frames coming while it does: a frame is drawn
 * only on demand, and each frame of a video is a new picture. Whatever frees the video stops it.
 */
export function syncVideo(world: World) {
	const videos = world.query(VideoRef);

	videos.readEach(([video]) => {
		// A browser may refuse to start a video. It is then asked again on the next frame.
		if (video?.paused) void video.play()?.catch(() => {});
	});

	if (videos.length > 0) requestFrame(world);
}
