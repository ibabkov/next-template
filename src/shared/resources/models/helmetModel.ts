import type { BufferGeometry, Mesh, MeshStandardMaterial } from 'three';
import { type GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { HELMET_MODEL_URL } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

/** The helmet model file. Both scenes draw it, so it stays loaded for the whole session. */
export const helmetModel = defineResource({ loader: GLTFLoader, url: HELMET_MODEL_URL, keep: true });

/** The file holds one mesh, under a rotated node. Its world matrix is brought up to date, for whoever applies it. */
export function readHelmetMesh(gltf: GLTF) {
	gltf.scene.updateMatrixWorld(true);

	return gltf.scene.getObjectByProperty('isMesh', true) as Mesh<BufferGeometry, MeshStandardMaterial>;
}
