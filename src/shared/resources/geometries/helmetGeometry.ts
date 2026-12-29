import { defineResource } from '@/shared/utils';

import { helmetModel, readHelmetMesh } from '../models';

/**
 * The helmet's geometry with the rotation of the model's node applied to it, so that the helmet can be instanced.
 * It is a copy: the file's own geometry stays as it was loaded.
 */
export const helmetGeometry = defineResource({
	from: [helmetModel],
	create: gltf => {
		const mesh = readHelmetMesh(gltf);

		return mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
	},
});
