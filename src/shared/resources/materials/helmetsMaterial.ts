import { MeshStandardNodeMaterial } from 'three/webgpu';

import { defineResource } from '@/shared/utils';

import { helmetModel, readHelmetMesh } from '../models';
import { fadePerInstance } from './fadePerInstance';

/**
 * The one material of the ring of helmets: each helmet fades on its own. It is built on the model's material.
 * A node material, so that nodes can be added to it. Every property is carried over, textures included,
 * which is how three.js itself turns a classic material into a node material.
 */
export const helmetsMaterial = defineResource({
	from: [helmetModel],
	create: gltf => fadePerInstance(Object.assign(new MeshStandardNodeMaterial(), readHelmetMesh(gltf).material)),
});
