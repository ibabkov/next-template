import { EquirectangularReflectionMapping } from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

import { STUDIO_ENVIRONMENT_URL } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

/** The HDR image of the studio, as it is loaded. */
const studioImage = defineResource({ loader: HDRLoader, url: STUDIO_ENVIRONMENT_URL });

/**
 * The studio as a scene's environment: what PBR materials such as the helmet's reflect, and what lights them from
 * all sides. It is a texture of its own on the loaded image, marked as a full-sphere picture.
 * Every scene uses it, so it stays for the whole session.
 */
export const studioEnvironment = defineResource({
	from: [studioImage],
	create: image => {
		const texture = image.clone();

		texture.mapping = EquirectangularReflectionMapping;
		texture.needsUpdate = true;

		return texture;
	},
	keep: true,
});
