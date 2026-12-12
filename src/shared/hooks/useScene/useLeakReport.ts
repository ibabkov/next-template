import { useThree } from '@react-three/fiber';
import { useWorld } from 'koota/react';
import { useEffect, useRef } from 'react';

import { useAppStore } from '@/shared/stores';

import { reportLeaks } from './reportLeaks';

/**
 * Development aid for a scene. Each time the scene unloads, what is left in the world, in the scene graph and on
 * the GPU is counted and compared with the unload before; growth is written to the console and to the app store.
 * Call it after the effect that loads the scene, so that it counts once the scene has cleaned up after itself.
 */
export function useLeakReport(scene: string) {
	const world = useWorld();
	const renderer = useThree(state => state.gl);
	const sceneGraph = useThree(state => state.scene);
	const addLeakWarnings = useAppStore(state => state.addLeakWarnings);
	const isLoaded = useRef(false);

	useEffect(() => {
		if (process.env.NODE_ENV !== 'development') return;

		isLoaded.current = true;

		return () => {
			let objects = 0;

			sceneGraph.traverse(() => objects++);

			const exact = { entities: world.entities.length, 'scene objects': objects };
			const gpu = { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };

			isLoaded.current = false;
			// Reported one step later, and only if the scene has not loaded again by then. React's StrictMode and
			// a hot reload unload a scene and load it at once: such an unload is a rehearsal, not a visit that ended.
			queueMicrotask(() => {
				if (isLoaded.current) return;

				const warnings = reportLeaks(scene, exact, gpu);

				warnings.forEach(warning => console.warn(warning));
				addLeakWarnings(warnings);
			});
		};
	}, [scene, world, renderer, sceneGraph, addLeakWarnings]);
}
