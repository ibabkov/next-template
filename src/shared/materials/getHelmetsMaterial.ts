import type { MeshStandardMaterial } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';

import { disposeWith, memoizeByObject } from '@/shared/utils';

import { fadePerInstance } from './fadePerInstance';

/**
 * The one material of the ring of helmets: each helmet fades on its own. It cannot exist before the model is loaded,
 * so it is built from the model's material the first time it is asked for, and the same instance is returned from then on:
 * it lives as long as the model's material and is disposed with it.
 */
export const getHelmetsMaterial = memoizeByObject((modelMaterial: MeshStandardMaterial) => {
	// A node material, so that nodes can be added to it. Every property is carried over, textures included,
	// which is how three.js itself turns a classic material into a node material.
	return disposeWith(modelMaterial, fadePerInstance(Object.assign(new MeshStandardNodeMaterial(), modelMaterial)));
});
