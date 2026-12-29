import { MeshStandardMaterial, Texture } from 'three';

import { getHelmetsMaterial } from '../getHelmetsMaterial';

describe('getHelmetsMaterial', () => {
	it("builds one material on the model's, with its textures", () => {
		const modelMaterial = new MeshStandardMaterial({ map: new Texture() });
		const material = getHelmetsMaterial(modelMaterial);

		expect(material).not.toBe(modelMaterial);
		expect(material.map).toBe(modelMaterial.map);
		expect(getHelmetsMaterial(modelMaterial)).toBe(material);
	});

	it("is disposed with the model's material", () => {
		const modelMaterial = new MeshStandardMaterial();
		const material = getHelmetsMaterial(modelMaterial);
		const disposed: string[] = [];

		material.addEventListener('dispose', event => {
			if (event.target === material) disposed.push('helmets material');
		});
		modelMaterial.dispose();

		expect(disposed).toEqual(['helmets material']);
	});
});
