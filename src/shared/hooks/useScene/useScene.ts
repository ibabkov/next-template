import { useActions, useQuery } from 'koota/react';
import { use, useEffect, useEffectEvent } from 'react';

import { actions } from '@/shared/ecs/actions';
import { Scene } from '@/shared/ecs/traits/state';
import { useAppStore } from '@/shared/stores';
import type { ScenePrefab } from '@/shared/types';
import { keepAsset, releaseAsset, type Resource } from '@/shared/utils';

import { useResourceManager } from '../useResourceManager';

import { type SceneAsset, useAssets } from './useAssets';
import { useLeakReport } from './useLeakReport';

/** Anything that holds GPU memory until it is disposed: a geometry, a material, a texture. */
interface IDisposable {
	dispose: () => void;
}

/** A folder of exported instances, such as a scene's `geometries`. */
type Instances = Record<string, IDisposable>;

export interface IUseSceneOptions {
	/**
	 * Everything that must be ready before the scene appears, as in `resources: [helmetGeometry, clickSound]`.
	 * The scene holds them from the moment it starts to load until it unloads.
	 */
	resources?: readonly Resource<unknown>[];
	/** Every file the scene needs, whether its own or shared, as in `assets: [[GLTFLoader, HELMET_MODEL_URL]]`. */
	assets?: SceneAsset[];
	/**
	 * What only this scene uses, as in `owns: [geometries, materials, [GLTFLoader, TREE_MODEL_URL]]`: its folders of
	 * exported instances, and its files under `public/scenes/<name>/`. When the scene unloads, the instances are
	 * disposed, and each file is disposed and forgotten, so that it loads again with the scene.
	 */
	owns?: (Instances | SceneAsset)[];
}

/**
 * Makes the calling controller a scene. Its files are loaded first; then its entities are spawned when the controller
 * mounts and destroyed when it unmounts. Pass module-level values, so the scene is not reloaded on a re-render.
 *
 * Returns whether the scene is loaded. The controller renders the scene's contents only then: until its own
 * entities exist, the world may still hold those of a scene that is unloading, and a query would find them.
 */
export function useScene(name: string, spawnContents: ScenePrefab, options: IUseSceneOptions = {}) {
	const { assets = [], owns = [], resources = NO_RESOURCES } = options;
	const setLoadingProgress = useAppStore(state => state.setLoadingProgress);
	const manager = useResourceManager();

	// Asked for while rendering, so that the scene holds its resources before it is mounted: one shared with
	// the scene that is unloading is then never without a holder. Asking again changes nothing.
	manager.request(name, resources, progress => setLoadingProgress(name, progress));
	for (const resource of resources) use(manager.read(resource));

	useAssets(assets, progress => setLoadingProgress(name, progress));

	const { loadScene, unloadScene } = useActions(actions);
	// Both read the list as it is when they run, so a new array on a re-render does not reload the scene.
	const keepOwned = useEffectEvent(() => {
		owns.filter(isFile).forEach(file => keepAsset(...file));
	});
	const holdResources = useEffectEvent(() => manager.request(name, resources));
	const freeOwned = useEffectEvent(() => {
		owns.forEach(owned => {
			if (isFile(owned)) releaseAsset(...owned);
			else Object.values(owned).forEach(instance => instance.dispose());
		});
	});

	useEffect(() => {
		const scene = loadScene(name, spawnContents);

		// A file let go of by an unload a moment ago is taken back: React's StrictMode and a hot reload unload and load at once.
		keepOwned();
		// Again after an unload a moment ago, which let go of them.
		holdResources();

		return () => {
			unloadScene(scene);
			freeOwned();
			manager.release(name);
		};
	}, [name, spawnContents, loadScene, unloadScene, manager]);

	// After the effect above, so that it counts what is left once the scene has unloaded.
	useLeakReport(name);

	return useQuery(Scene).some(scene => scene.get(Scene)?.name === name);
}

const NO_RESOURCES: readonly Resource<unknown>[] = [];

/** A file is named as it is in `assets`, by its loader class and its URL; a folder of instances is an object. */
function isFile(owned: Instances | SceneAsset): owned is SceneAsset {
	return Array.isArray(owned);
}
