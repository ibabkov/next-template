import { memoizeByObject } from '../memoizeByObject';

describe('memoizeByObject', () => {
	it('returns the same result for the same object', () => {
		const describeFile = memoizeByObject((file: { name: string }) => ({ label: file.name.toUpperCase() }));
		const file = { name: 'helmet' };

		expect(describeFile(file)).toEqual({ label: 'HELMET' });
		expect(describeFile(file)).toBe(describeFile(file));
	});

	it('computes a result of its own for another object', () => {
		const describeFile = memoizeByObject((file: { name: string }) => ({ label: file.name.toUpperCase() }));

		expect(describeFile({ name: 'helmet' })).not.toBe(describeFile({ name: 'helmet' }));
	});
});
