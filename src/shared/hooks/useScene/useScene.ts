import { useActions } from 'koota/react';
import { useEffect, useEffectEvent } from 'react';

import { actions } from '@/shared/ecs/actions';
import { useAppStore } from '@/shared/stores';
import type { ScenePrefab } from '@/shared/types';

import { type SceneAsset, useAssets } from './useAssets';
import { useLeakReport } from './useLeakReport';

/** Anything that holds GPU memory until it is disposed: a geometry, a material, a texture. */
interface IDisposable {
	dispose: () => void;
}

export interface IUseSceneOptions {
	/** Every file the scene needs, whether its own or shared, as in `assets: [[GLTFLoader, HELMET_MODEL_URL]]`. */
	assets?: SceneAsset[];
	/** The instances that only this scene uses, by folder, as in `owns: [geometries, materials]`. They are disposed on unload. */
	owns?: Record<string, IDisposable>[];
}

/**
 * Makes the calling controller a scene. Its files are loaded first; then its entities are spawned when the controller
 * mounts and destroyed when it unmounts. Pass module-level values, so the scene is not reloaded on a re-render.
 */
export function useScene(name: string, spawnContents: ScenePrefab, options: IUseSceneOptions = {}) {
	const { assets = [], owns = [] } = options;
	const setLoadingProgress = useAppStore(state => state.setLoadingProgress);

	useAssets(assets, progress => setLoadingProgress(name, progress));

	const { loadScene, unloadScene } = useActions(actions);
	// Reads the list as it is when the scene unloads, so a new array on a re-render does not reload the scene.
	const disposeOwned = useEffectEvent(() => {
		owns.forEach(instances => Object.values(instances).forEach(instance => instance.dispose()));
	});

	useEffect(() => {
		const scene = loadScene(name, spawnContents);

		return () => {
			unloadScene(scene);
			disposeOwned();
		};
	}, [name, spawnContents, loadScene, unloadScene]);

	// After the effect above, so that it counts what is left once the scene has unloaded.
	useLeakReport(name);
}
