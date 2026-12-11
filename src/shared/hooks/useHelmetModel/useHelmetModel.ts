import { type ObjectMap, useLoader } from '@react-three/fiber';
import type { BufferGeometry, Mesh, MeshStandardMaterial } from 'three';
import { type GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { HELMET_MODEL_URL } from '@/shared/constants';
import { memoizeByObject } from '@/shared/utils';

export interface IHelmetModel {
	geometry: BufferGeometry;
	material: MeshStandardMaterial;
}

/**
 * Reads the helmet's geometry and material from the loaded model. A scene that uses it lists the model in its `assets`,
 * so the file is loaded behind the loader screen before any controller renders.
 * The model is shared: it stays loaded for the app's lifetime, and nothing disposes what this returns.
 */
export function useHelmetModel(): IHelmetModel {
	return readModel(useLoader(GLTFLoader, HELMET_MODEL_URL));
}

/**
 * Read once per loaded file, so every caller gets the same geometry and material and they reach the GPU once.
 * The file holds one mesh under a rotated node; the rotation is applied to a copy of the geometry, so the helmet can be instanced.
 */
const readModel = memoizeByObject((gltf: GLTF & ObjectMap): IHelmetModel => {
	const mesh = gltf.scene.getObjectByProperty('isMesh', true) as Mesh<BufferGeometry, MeshStandardMaterial>;

	gltf.scene.updateMatrixWorld(true);

	return { geometry: mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), material: mesh.material };
});
