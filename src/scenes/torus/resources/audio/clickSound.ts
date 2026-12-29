import { AudioLoader } from 'three';

import { CLICK_SOUND_URL } from '@/scenes/torus/constants';
import { defineResource } from '@/shared/utils';

/** The sound of a click on a ring helmet. It holds nothing on the GPU: freeing it only forgets it. */
export const clickSound = defineResource({ loader: AudioLoader, url: CLICK_SOUND_URL });
