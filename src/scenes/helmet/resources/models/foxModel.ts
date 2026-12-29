import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { FOX_MODEL_URL } from '@/scenes/helmet/constants';
import { defineResource } from '@/shared/utils';

/**
 * The fox, with its skeleton and its clips. It is drawn as the file's own scene, because a skeleton and the mesh
 * it moves belong together. Only this scene uses it, so everything in it is freed when the scene unloads.
 */
export const foxModel = defineResource({ loader: GLTFLoader, url: FOX_MODEL_URL });

/** The fox as it is drawn: the file's scene, with every mesh in it set to cast a shadow and to receive one. */
export const foxScene = defineResource({
	from: [foxModel],
	create: gltf => {
		gltf.scene.traverse(object => {
			object.castShadow = true;
			object.receiveShadow = true;
		});

		return gltf.scene;
	},
});
