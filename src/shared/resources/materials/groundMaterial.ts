import { MeshPhongMaterial } from 'three';

import { GROUND_COLOR } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

import { groundTexture } from '../textures';

/** The material of the ground under every scene: the tiled texture, tinted. */
export const groundMaterial = defineResource({
	from: [groundTexture],
	create: map => new MeshPhongMaterial({ color: GROUND_COLOR, map }),
});
