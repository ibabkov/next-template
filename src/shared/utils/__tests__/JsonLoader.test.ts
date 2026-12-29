import { JsonLoader } from '../JsonLoader';

describe('JsonLoader', () => {
	it('delivers the parsed contents of a JSON file', async () => {
		// The test environment serves files from the public folder.
		const colors = await new JsonLoader().loadAsync('/scenes/torus/data/palette.json');

		expect(colors).toEqual(expect.arrayContaining(['#ffffff']));
	});

	it('fails when the file cannot be read', async () => {
		await expect(new JsonLoader().loadAsync('/no/such/file.json')).rejects.toThrow();
	});
});
