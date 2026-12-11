import { BoxGeometry, Group, Loader, Mesh, MeshStandardMaterial } from 'three';

/** How many files the fake model consists of, like the seven of the helmet. */
export const FAKE_MODEL_FILES = 7;

/**
 * Stands in for three.js's GLTFLoader in every test (see jest.config.js), so no test downloads a model.
 * It reports its files to the loading manager, finishes one per timer tick, and then delivers the fake model:
 * a 1 × 2 × 3 box under a node turned a quarter turn about x, as the helmet's mesh is.
 */
export class GLTFLoader extends Loader {
	load(url: string, onLoad: (gltf: { scene: Group }) => void) {
		const files = Array.from({ length: FAKE_MODEL_FILES }, (_, index) => `${url}#${index}`);
		const scene = new Group();
		const mesh = new Mesh(new BoxGeometry(1, 2, 3), new MeshStandardMaterial());

		mesh.rotation.x = Math.PI / 2;
		scene.add(mesh);
		files.forEach(file => this.manager.itemStart(file));
		files.forEach((file, index) =>
			setTimeout(() => {
				this.manager.itemEnd(file);

				if (index === files.length - 1) onLoad({ scene });
			}, index),
		);
	}
}
