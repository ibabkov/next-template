import { AnimationClip, BoxGeometry, Group, Loader, Mesh, MeshStandardMaterial, VectorKeyframeTrack } from 'three';

import { afterTest } from './afterTest';

/** How many files the fake model consists of, like the seven of the helmet. */
export const FAKE_MODEL_FILES = 7;

/** The name of the fake model's mesh, and of its one clip. */
export const FAKE_MESH_NAME = 'body';
export const FAKE_CLIP = 'Survey';

/** Resolved while fake models may load. */
let gate = Promise.resolve();

/**
 * Keeps every fake model from loading until the returned function is called, so that a test can look at
 * the loading state for as long as it needs. The hold ends with the test at the latest.
 */
export function holdFakeModels() {
	let release = () => {};

	gate = new Promise(resolve => (release = resolve));
	afterTest(release);

	return release;
}

/**
 * Stands in for three.js's GLTFLoader in every test (see jest.config.js), so no test downloads a model.
 * It reports its files to the loading manager, finishes one per timer tick, and then delivers the fake model:
 * a 1 × 2 × 3 box under a node turned a quarter turn about x, as the helmet's mesh is. The model has one clip,
 * FAKE_CLIP, which lifts the box by one unit over one second.
 */
export class GLTFLoader extends Loader {
	load(url: string, onLoad: (gltf: { scene: Group; scenes: Group[]; animations: AnimationClip[] }) => void) {
		const files = Array.from({ length: FAKE_MODEL_FILES }, (_, index) => `${url}#${index}`);
		const scene = new Group();
		const mesh = new Mesh(new BoxGeometry(1, 2, 3), new MeshStandardMaterial());

		const lift = new VectorKeyframeTrack(`${FAKE_MESH_NAME}.position`, [0, 1], [0, 0, 0, 0, 1, 0]);

		mesh.name = FAKE_MESH_NAME;
		mesh.rotation.x = Math.PI / 2;
		scene.add(mesh);
		files.forEach(file => this.manager.itemStart(file));
		gate.then(() =>
			files.forEach((file, index) =>
				setTimeout(() => {
					this.manager.itemEnd(file);

					if (index === files.length - 1) onLoad({ scene, scenes: [scene], animations: [new AnimationClip(FAKE_CLIP, 1, [lift])] });
				}, index),
			),
		);
	}
}
