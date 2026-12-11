import { pointOnRing } from '../pointOnRing';

describe('pointOnRing', () => {
	it('spreads the items evenly on a level ring of the given radius', () => {
		const [first, second, third, fourth] = [0, 1, 2, 3].map(index => pointOnRing(index, 4, 2));

		expect(first).toEqual([expect.closeTo(2), 0, expect.closeTo(0)]);
		expect(second).toEqual([expect.closeTo(0), 0, expect.closeTo(2)]);
		expect(third).toEqual([expect.closeTo(-2), 0, expect.closeTo(0)]);
		expect(fourth).toEqual([expect.closeTo(0), 0, expect.closeTo(-2)]);
	});
});
