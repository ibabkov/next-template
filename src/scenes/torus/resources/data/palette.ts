import { PALETTE_URL } from '@/scenes/torus/constants';
import { defineResource, JsonLoader } from '@/shared/utils';

/** The palette file, as it is parsed. Its contents are not trusted yet. */
const paletteFile = defineResource({ loader: JsonLoader, url: PALETTE_URL });

/**
 * The tints of the ring helmets, as a list of colours. A file is data from outside, so it is checked where
 * it enters the app: nothing but a list of `#rrggbb` colours gets past this point.
 */
export const palette = defineResource({ from: [paletteFile], create: readPalette });

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** Returns the colours of a parsed palette file, or throws with what is wrong with it. */
export function readPalette(data: unknown): string[] {
	if (!Array.isArray(data) || data.length === 0) throw new Error('The palette must be a list of at least one colour.');

	return data.map((color, index) => {
		if (typeof color !== 'string' || !HEX_COLOR.test(color)) {
			throw new Error(`Entry ${index} of the palette is not a colour such as "#ff6b6b".`);
		}

		return color;
	});
}
