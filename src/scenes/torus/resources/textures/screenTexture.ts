import { SRGBColorSpace, VideoTexture } from 'three';

import { defineResource } from '@/shared/utils';

import { screenVideo } from '../videos';

/** The picture of the film as a texture, which takes each new frame of the video by itself. */
export const screenTexture = defineResource({
	from: [screenVideo],
	create: video => {
		const texture = new VideoTexture(video);

		texture.colorSpace = SRGBColorSpace;

		return texture;
	},
});
