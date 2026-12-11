import { useLoader } from '@react-three/fiber';
import React from 'react';
import { Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { HELMET_MODEL_URL } from '@/shared/constants';
import { createTestWorld, renderInCanvas, waitUntil } from '@/shared/testing';

import { type IHelmetModel, useHelmetModel } from '..';

describe('useHelmetModel', () => {
	afterEach(() => useLoader.clear(GLTFLoader, HELMET_MODEL_URL));

	it("applies the rotation of the model's node to the geometry", async () => {
		const [model] = await readModels(1);
		const size = new Vector3();

		model.geometry.computeBoundingBox();
		model.geometry.boundingBox?.getSize(size);

		// The fake model is a 1 × 2 × 3 box turned a quarter turn about x, which swaps its height and depth.
		expect(size.toArray().map(Math.round)).toEqual([1, 3, 2]);
	});

	it('gives every caller the same geometry and material', async () => {
		const [first, second] = await readModels(2);

		expect(second.geometry).toBe(first.geometry);
		expect(second.material).toBe(first.material);
	});
});

/** Renders the given number of controllers that read the model, and returns what each one got. */
async function readModels(callers: number) {
	const models: IHelmetModel[] = [];
	const ModelReader = () => {
		models.push(useHelmetModel());

		return null;
	};

	await renderInCanvas(
		createTestWorld(),
		Array.from({ length: callers }, (_, index) => <ModelReader key={index} />),
	);
	await waitUntil(() => models.length >= callers);

	return models;
}
