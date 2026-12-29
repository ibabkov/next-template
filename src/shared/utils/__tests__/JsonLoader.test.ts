import { JsonLoader } from '../JsonLoader';

describe('JsonLoader', () => {
	it('delivers the parsed contents of a JSON file', async () => {
		// The test environment serves files from the public folder.
		const colors = await new JsonLoader<string[]>().loadAsync('/scenes/torus/data/palette.json');

		expect(colors.at(0)).toBe('#ffffff');
		expect(colors.length).toBeGreaterThan(1);
	});

	it('fails when the file cannot be read', async () => {
		await expect(new JsonLoader().loadAsync('/no/such/file.json')).rejects.toThrow();
	});
});
