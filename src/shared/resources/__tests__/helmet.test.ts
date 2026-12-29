import { Vector3 } from 'three';

import { createResourceManager } from '@/shared/utils';

import { helmetGeometry, helmetMaterial, helmetModel, helmetsMaterial } from '..';

describe('the helmet resources', () => {
	it("apply the rotation of the model's node to a copy of the geometry", async () => {
		const manager = createResourceManager();
		const geometry = await manager.read(helmetGeometry);
		const size = new Vector3();

		geometry.computeBoundingBox();
		geometry.boundingBox?.getSize(size);

		// The fake model is a 1 × 2 × 3 box turned a quarter turn about x, which swaps its height and depth.
		expect(size.toArray().map(Math.round)).toEqual([1, 3, 2]);
	});

	it("build the ring's material on the model's, as a material of its own", async () => {
		const manager = createResourceManager();
		const [ring, model] = await Promise.all([manager.read(helmetsMaterial), manager.read(helmetMaterial)]);

		expect(ring).not.toBe(model);
		expect(ring.map).toBe(model.map);
		expect(ring.transparent).toBe(true);
	});

	it('load the model once for everything that is made from it, and keep it', async () => {
		const manager = createResourceManager();

		manager.request('scene', [helmetGeometry, helmetsMaterial]);
		await Promise.all([manager.read(helmetGeometry), manager.read(helmetsMaterial)]);
		manager.release('scene');
		await new Promise(resolve => setTimeout(resolve));

		expect(manager.has(helmetGeometry)).toBe(false);
		expect(manager.has(helmetModel)).toBe(true);
	});
});
