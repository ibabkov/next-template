import { addAfterEffect } from '@react-three/fiber';
import { useEffect } from 'react';
import Stats from 'stats-gl';
import { TimestampQuery } from 'three';

import { useRenderer } from '@/shared/hooks';

/**
 * The development performance overlay: frames per second, and the CPU and GPU time of a frame.
 * It counts the frames that are drawn and asks for none itself, so on an idle scene its numbers stand still.
 * It is loaded in development only, so no build ships it.
 */
export const PerfController = () => {
	const renderer = useRenderer();

	useEffect(() => {
		const stats = new Stats({ trackGPU: true });
		const stopCounting = addAfterEffect(() => {
			// The GPU time of a frame arrives later: the renderer resolves it, and the panel shows the latest one.
			renderer.resolveTimestampsAsync(TimestampQuery.RENDER);
			stats.update();
		});

		stats.init(renderer);
		document.body.appendChild(stats.dom);

		return () => {
			stopCounting();
			stats.dispose();
		};
	}, [renderer]);

	return null;
};
