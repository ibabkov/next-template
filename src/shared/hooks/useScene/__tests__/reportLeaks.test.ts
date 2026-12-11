import { reportLeaks } from '../reportLeaks';

describe('reportLeaks', () => {
	it("reports nothing at a scene's first unload", () => {
		expect(reportLeaks('first', { entities: 3 }, { textures: 5 })).toEqual([]);
	});

	it('reports a count of the world or the scene graph as soon as it grows', () => {
		reportLeaks('exact', { entities: 3, 'scene objects': 4 }, {});

		expect(reportLeaks('exact', { entities: 5, 'scene objects': 4 }, {})).toEqual([
			'Scene "exact" left 2 more entities behind than on its previous unload.',
		]);
	});

	it('lets a GPU count grow once, as something shared may have been uploaded for the first time', () => {
		reportLeaks('shared', {}, { geometries: 1, textures: 6 });

		expect(reportLeaks('shared', {}, { geometries: 3, textures: 11 })).toEqual([]);
		expect(reportLeaks('shared', {}, { geometries: 3, textures: 11 })).toEqual([]);
	});

	it('reports a GPU count that grows at two unloads in a row', () => {
		reportLeaks('leaking', {}, { geometries: 1 });
		reportLeaks('leaking', {}, { geometries: 2 });

		expect(reportLeaks('leaking', {}, { geometries: 3 })).toEqual([
			'Scene "leaking" left 1 more geometries behind than on its previous unload.',
		]);
	});

	it('keeps the counts of one scene apart from those of another', () => {
		reportLeaks('one', { entities: 1 }, {});
		reportLeaks('other', { entities: 9 }, {});

		expect(reportLeaks('one', { entities: 1 }, {})).toEqual([]);
	});
});
