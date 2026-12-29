import { useThree } from '@react-three/fiber';
import { useActions, useQuery } from 'koota/react';
import { use, useEffect, useEffectEvent } from 'react';

import { actions } from '@/shared/ecs/actions';
import { Scene } from '@/shared/ecs/traits/state';
import { useAppStore } from '@/shared/stores';
import type { ScenePrefab } from '@/shared/types';
import type { Resource } from '@/shared/utils';

import { useRenderer } from '../useRenderer';
import { useResourceManager } from '../useResourceManager';
import { useLeakReport } from './useLeakReport';

export interface IUseSceneOptions {
	/**
	 * Everything that must be ready before the scene appears, as in `resources: [helmetGeometry, centreMaterial]`.
	 * The scene holds them from the moment it starts to load until it unloads.
	 */
	resources?: readonly Resource<unknown>[];
}

/**
 * Makes the calling controller a scene. Its resources are made ready first; then its entities are spawned when the
 * controller mounts and destroyed when it unmounts. Pass module-level values, so the scene is not reloaded on a re-render.
 *
 * Returns whether the scene is loaded. The controller renders the scene's contents only then: until its own
 * entities exist, the world may still hold those of a scene that is unloading, and a query would find them.
 */
export function useScene(name: string, spawnContents: ScenePrefab, options: IUseSceneOptions = {}) {
	const { resources = NO_RESOURCES } = options;
	const setLoadingProgress = useAppStore(state => state.setLoadingProgress);
	const manager = useResourceManager();

	// Asked for while rendering, so that the scene holds its resources before it is mounted: one shared with
	// the scene that is unloading is then never without a holder. Asking again changes nothing.
	manager.request(name, resources, progress => setLoadingProgress(name, progress));
	for (const resource of resources) use(manager.read(resource));

	const { loadScene, markSceneReady, unloadScene } = useActions(actions);
	const renderer = useRenderer();
	const sceneGraph = useThree(state => state.scene);
	const camera = useThree(state => state.camera);
	// Reads the list as it is when it runs, so a new array on a re-render does not reload the scene.
	const holdResources = useEffectEvent(() => manager.request(name, resources));

	useEffect(() => {
		const scene = loadScene(name, spawnContents);

		// Again after an unload a moment ago, which let go of them: React's StrictMode and a hot reload unload and load at once.
		holdResources();

		return () => {
			unloadScene(scene);
			manager.release(name);
		};
	}, [name, spawnContents, loadScene, unloadScene, manager]);

	// After the effect above, so that it counts what is left once the scene has unloaded.
	useLeakReport(name);

	const scene = useQuery(Scene).find(entity => entity.get(Scene)?.name === name);

	// Once the scene's objects are mounted, the renderer prepares them: it compiles their shaders and uploads what they
	// need. Only then is the scene recorded as ready, which takes the loader away and starts the scene's systems,
	// so its objects appear together and nothing plays behind the loader.
	useEffect(() => {
		if (scene === undefined) return;

		let isCurrent = true;
		// Started inside a promise, so that a renderer that cannot prepare, such as the one of the tests, fails there.
		const prepared = Promise.resolve().then(() => renderer.compileAsync(sceneGraph, camera));

		// A failure to prepare must not keep the loader up for ever: the scene is shown as it is.
		void prepared
			.catch(() => {})
			.then(() => {
				if (isCurrent) markSceneReady(scene);
			});

		return () => {
			isCurrent = false;
		};
	}, [scene, renderer, sceneGraph, camera, markSceneReady]);

	return scene !== undefined;
}

const NO_RESOURCES: readonly Resource<unknown>[] = [];
