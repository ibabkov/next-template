import { Loader } from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';

/**
 * Stands in for three.js's FontLoader in every test (see jest.config.js), so no test downloads a font.
 * It delivers a font in which every character is drawn as the same square.
 */
export class FontLoader extends Loader<Font> {
	load(url: string, onLoad: (font: Font) => void) {
		const square = { ha: 600, x_min: 0, x_max: 500, o: 'm 0 0 l 500 0 l 500 500 l 0 500 z' };

		this.manager.itemStart(url);
		queueMicrotask(() => {
			this.manager.itemEnd(url);
			onLoad(
				new Font({
					glyphs: { '?': square },
					familyName: 'Fake',
					resolution: 1000,
					boundingBox: { yMin: 0, yMax: 500 },
					underlineThickness: 0,
				} as never),
			);
		});
	}
}

export { Font };
