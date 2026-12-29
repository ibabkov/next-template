import { BoxGeometry, MeshBasicMaterial } from 'three';

import { disposeWith } from '../disposeWith';

describe('disposeWith', () => {
	it('disposes the copy when its source is disposed, and returns the copy', () => {
		const source = new BoxGeometry();
		const copy = source.clone();
		const disposals = countDisposals(copy);

		expect(disposeWith(source, copy)).toBe(copy);
		expect(disposals.count).toBe(0);

		source.dispose();

		expect(disposals.count).toBe(1);
	});

	it('leaves the source alone when the copy is disposed', () => {
		const source = new BoxGeometry();
		const disposals = countDisposals(source);

		disposeWith(source, source.clone()).dispose();

		expect(disposals.count).toBe(0);
	});

	it('disposes a copy once when the copy carries the listeners of its source', () => {
		const source = new MeshBasicMaterial();

		// A source that is listened to already hands its listeners to a copy made with Object.assign.
		countDisposals(source);

		const copy = disposeWith(source, Object.assign(new MeshBasicMaterial(), source));
		const disposals = countDisposals(copy);

		copy.dispose();

		expect(disposals.count).toBe(1);
	});
});

/** Counts how often a three.js object is disposed. Only its own disposal counts, not one announced through shared listeners. */
function countDisposals(object: BoxGeometry | MeshBasicMaterial) {
	const disposals = { count: 0 };

	object.addEventListener('dispose', event => {
		if (event.target === object) disposals.count++;
	});

	return disposals;
}
