import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

import { TITLE_DEPTH, TITLE_SIZE, TITLE_TEXT } from '@/scenes/helmet/constants';
import { defineResource } from '@/shared/utils';

import { titleFont } from '../fonts';

/**
 * The scene's title as solid letters, centred on its own origin. Only this scene uses it,
 * so it is freed with its font when the scene unloads.
 */
export const titleGeometry = defineResource({
	from: [titleFont],
	create: font => new TextGeometry(TITLE_TEXT, { font, size: TITLE_SIZE, depth: TITLE_DEPTH }).center(),
});
