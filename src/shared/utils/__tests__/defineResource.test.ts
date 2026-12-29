import { Loader } from 'three';

import { defineResource } from '../defineResource';

class NoLoader extends Loader<string> {}

describe('defineResource', () => {
	it('describes a file by its loader and its address', () => {
		expect(defineResource({ loader: NoLoader, url: '/tree.gltf' })).toEqual({
			kind: 'file',
			loader: NoLoader,
			url: '/tree.gltf',
			keep: false,
		});
	});

	it('describes an object by how it is made and what it is made from', () => {
		const file = defineResource({ loader: NoLoader, url: '/tree.gltf' });
		const part = defineResource({ from: [file], create: text => text.length, keep: true });

		expect(part).toMatchObject({ kind: 'object', from: [file], keep: true });
	});

	it('gives every description an identity of its own', () => {
		expect(defineResource({ loader: NoLoader, url: '/tree.gltf' })).not.toBe(defineResource({ loader: NoLoader, url: '/tree.gltf' }));
	});
});
