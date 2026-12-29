import { Bone, BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Skeleton, SkinnedMesh, Texture } from 'three';

import { disposeAsset } from '../disposeAsset';

describe('disposeAsset', () => {
	it('frees every object in the scenes of a glTF once: its geometry, its materials with their textures, and the object itself', () => {
		const map = new Texture();
		const tyre = new MeshBasicMaterial();
		const rim = new MeshBasicMaterial();
		const body = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ map }));
		const wheel = new Mesh(new BoxGeometry(), [tyre, rim]);
		const spare = new Mesh(new BoxGeometry(), tyre);
		const scene = new Group().add(body.add(wheel));
		const parts = {
			scene,
			body,
			wheel,
			spare,
			map,
			rim,
			bodyGeometry: body.geometry,
			bodyMaterial: body.material,
			wheelGeometry: wheel.geometry,
		};
		const disposed = recordDisposals(parts);

		// The first scene is also the file's `scene`, as in every glTF. The spare wheel is in a second scene.
		disposeAsset({ scene, scenes: [scene, new Group().add(spare)] });

		expect(disposed.sort()).toEqual(Object.keys(parts).sort());
	});

	it('frees the skeleton of a skinned mesh', () => {
		const skeleton = new Skeleton([new Bone()]);
		const mesh = new SkinnedMesh(new BoxGeometry(), new MeshBasicMaterial());

		mesh.bind(skeleton);
		skeleton.computeBoneTexture();

		const disposed = recordDisposals({ boneTexture: skeleton.boneTexture! });

		disposeAsset(mesh);

		expect(disposed).toEqual(['boneTexture']);
	});

	it('frees a file that is a texture, and closes the image bitmap behind it', () => {
		const bitmap = createBitmap();
		const texture = new Texture(bitmap);
		const disposed = recordDisposals({ texture });

		disposeAsset(texture);

		expect(disposed).toEqual(['texture']);
		expect(bitmap.close).toHaveBeenCalledTimes(1);
	});

	it('closes the image bitmap of a texture that a material holds', () => {
		const bitmap = createBitmap();

		disposeAsset(new MeshStandardMaterial({ normalMap: new Texture(bitmap) }));

		expect(bitmap.close).toHaveBeenCalledTimes(1);
	});

	it('frees a file that is a geometry or a material', () => {
		const geometry = new BoxGeometry();
		const material = new MeshBasicMaterial();
		const disposed = recordDisposals({ geometry, material });

		disposeAsset(geometry);
		disposeAsset(material);

		expect(disposed).toEqual(['geometry', 'material']);
	});

	it('frees a file that keeps its objects in one scene', () => {
		const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
		const disposed = recordDisposals({ geometry: mesh.geometry });

		disposeAsset({ scene: new Group().add(mesh) });

		expect(disposed).toEqual(['geometry']);
	});

	it('stops a video and makes it let go of its file', () => {
		const calls: string[] = [];
		const video = {
			src: '/film.mp4',
			pause: () => calls.push('pause'),
			removeAttribute: (name: string) => calls.push(`remove ${name}`),
			load: () => calls.push('load'),
		};

		disposeAsset(video);

		expect(calls).toEqual(['pause', 'remove src', 'load']);
	});

	it('leaves alone a file that holds nothing on the GPU', () => {
		expect(() => [{ url: '/data.json' }, 'text', null, undefined].forEach(disposeAsset)).not.toThrow();
	});
});

/** Something that reports its own disposal, as three.js objects do. */
interface IDisposalSource {
	addEventListener: (type: 'dispose', listener: () => void) => void;
}

/** Lists the given objects, by name, in the order in which they are disposed. */
function recordDisposals(objects: Record<string, IDisposalSource>) {
	const disposed: string[] = [];

	Object.entries(objects).forEach(([name, object]) => object.addEventListener('dispose', () => disposed.push(name)));

	return disposed;
}

/** Stands in for an ImageBitmap, which the test environment does not have. */
function createBitmap() {
	return { close: jest.fn() };
}
