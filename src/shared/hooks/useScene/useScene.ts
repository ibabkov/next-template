import { useThree } from '@react-three/fiber';
import { useActions, useWorld } from 'koota/react';
import { useEffect, useEffectEvent } from 'react';

import { actions } from '@/shared/ecs/actions';
import { useAppStore } from '@/shared/stores';
import type { ScenePrefab } from '@/shared/types';

import { reportLeaks } from './reportLeaks';
import { type SceneAsset, useAssets } from './useAssets';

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
	const world = useWorld();
	const setLoadingProgress = useAppStore(state => state.setLoadingProgress);
	const addLeakWarnings = useAppStore(state => state.addLeakWarnings);

	useAssets(assets, progress => setLoadingProgress(name, progress));

	const { loadScene, unloadScene } = useActions(actions);
	const renderer = useThree(state => state.gl);
	const sceneGraph = useThree(state => state.scene);
	// Reads the list as it is when the scene unloads, so a new array on a re-render does not reload the scene.
	const disposeOwned = useEffectEvent(() => {
		owns.forEach(instances => Object.values(instances).forEach(instance => instance.dispose()));
	});

	useEffect(() => {
		const scene = loadScene(name, spawnContents);

		return () => {
			unloadScene(scene);
			disposeOwned();

			if (process.env.NODE_ENV === 'development') {
				let objects = 0;

				sceneGraph.traverse(() => objects++);

				const warnings = reportLeaks(
					name,
					{ entities: world.entities.length, 'scene objects': objects },
					{ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures },
				);

				warnings.forEach(warning => console.warn(warning));
				addLeakWarnings(warnings);
			}
		};
	}, [name, spawnContents, loadScene, unloadScene, world, renderer, sceneGraph, addLeakWarnings]);
}
