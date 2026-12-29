import { readPalette } from '../data';

describe('readPalette', () => {
	it('returns the colours of a well-formed palette', () => {
		expect(readPalette(['#ffffff', '#FF6B6B'])).toEqual(['#ffffff', '#FF6B6B']);
	});

	it.each([
		['an object', { colors: ['#ffffff'] }],
		['an empty list', []],
		['nothing', null],
	])('refuses %s in place of the list', (_what, data) => {
		expect(() => readPalette(data)).toThrow('The palette must be a list of at least one colour.');
	});

	it.each([
		['a number', ['#ffffff', 16711680]],
		['a colour name', ['#ffffff', 'red']],
		['a script in place of a colour', ['#ffffff', '<img src=x onerror=alert(1)>']],
		['a short colour', ['#ffffff', '#f00']],
	])('refuses %s in the list, and says which entry', (_what, data) => {
		expect(() => readPalette(data)).toThrow('Entry 1 of the palette is not a colour');
	});
});
