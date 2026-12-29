import { FontLoader } from 'three/addons/loaders/FontLoader.js';

import { TITLE_FONT_URL } from '@/scenes/helmet/constants';
import { defineResource } from '@/shared/utils';

/** The font of the scene's title. */
export const titleFont = defineResource({ loader: FontLoader, url: TITLE_FONT_URL });
