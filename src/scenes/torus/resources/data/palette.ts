import { PALETTE_URL } from '@/scenes/torus/constants';
import { defineResource, JsonLoader } from '@/shared/utils';

/** The tints of the ring helmets, as a list of colours. Data, not a GPU object: freeing it only forgets it. */
export const palette = defineResource<string[]>({ loader: JsonLoader, url: PALETTE_URL });
