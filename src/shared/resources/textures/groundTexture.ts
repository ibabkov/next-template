import { RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three';

import { GROUND_TEXTURE_REPEAT, GROUND_TEXTURE_URL } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

/** The image file of the ground, as it is loaded. */
const groundImage = defineResource({ loader: TextureLoader, url: GROUND_TEXTURE_URL });

/**
 * The ground's colour texture, tiled over the plane. It is a texture of its own on the loaded image,
 * so the settings of the tiling do not change what the file delivered.
 */
export const groundTexture = defineResource({
	from: [groundImage],
	create: image => {
		const texture = image.clone();

		texture.colorSpace = SRGBColorSpace;
		texture.wrapS = texture.wrapT = RepeatWrapping;
		texture.repeat.set(GROUND_TEXTURE_REPEAT, GROUND_TEXTURE_REPEAT);
		texture.needsUpdate = true;

		return texture;
	},
});
