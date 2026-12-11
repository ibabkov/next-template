import { useThree } from '@react-three/fiber';
import { useActions, useWorld } from 'koota/react';
import { useEffect } from 'react';

import { actions } from '@/shared/ecs/actions';
import type { ScenePrefab } from '@/shared/types';

import { reportLeaks } from './reportLeaks';

/** Anything that holds GPU memory until it is disposed: a geometry, a material, a texture. */
interface IDisposable {
	dispose: () => void;
}

export interface IUseSceneOptions {
	/** The instances that only this scene uses, by folder, as in `owns: [geometries, materials]`. They are disposed on unload. */
	owns?: Record<string, IDisposable>[];
}

/**
 * Makes the calling controller a scene: the scene's entities are spawned when the controller mounts
 * and destroyed when it unmounts. Pass module-level values, so the scene is not reloaded on a re-render.
 */
export function useScene(name: string, spawnContents: ScenePrefab, options: IUseSceneOptions = {}) {
	const { owns = [] } = options;
	const world = useWorld();
	const { loadScene, unloadScene } = useActions(actions);
	const renderer = useThree(state => state.gl);
	const sceneGraph = useThree(state => state.scene);

	useEffect(() => {
		const scene = loadScene(name, spawnContents);

		return () => {
			unloadScene(scene);
			owns.forEach(instances => Object.values(instances).forEach(instance => instance.dispose()));

			if (process.env.NODE_ENV === 'development') {
				let objects = 0;

				sceneGraph.traverse(() => objects++);
				reportLeaks(name, {
					entities: world.entities.length,
					'scene objects': objects,
					geometries: renderer.info.memory.geometries,
					textures: renderer.info.memory.textures,
				});
			}
		};
		// `owns` lists module-level instances, so it is left out: a new array on each render must not reload the scene.
	}, [name, spawnContents, loadScene, unloadScene, world, renderer, sceneGraph]);
}
