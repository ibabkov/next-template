import { isServer } from '..';

describe('isServer', () => {
	it('reports the server where there is no window', () => {
		expect(isServer()).toBe(true);
	});
});
