import { createAdded, createChanged, type World } from 'koota';
import type { BufferGeometry, Material, Mesh } from 'three';

import { Object3DRef } from '@/shared/ecs/traits/refs';
import { Opacity } from '@/shared/ecs/traits/state';

const Added = createAdded();
const Changed = createChanged();
// One query per kind of change: koota 0.6 leaves Or(Changed(...)) out of a query's cache key.
const changes = [Added(Object3DRef), Changed(Opacity)];

/**
 * Copies the opacity of an entity that a mesh of its own draws to that mesh's material.
 * At zero the mesh is hidden, so a fully faded object casts no shadow; until then its shadow stays whole.
 */
export function syncOpacity(world: World) {
	for (const change of changes) {
		world.query(Object3DRef, Opacity, change).readEach(([object, opacity], entity) => {
			// koota 0.6 fills a tracking query, the first time it runs, without checking the required traits:
			// an entity without an object, or one that never fades, such as the fox, can turn up here once.
			if (!object || !entity.has(Opacity)) return;

			const mesh = object as Mesh<BufferGeometry, Material>;

			mesh.material.opacity = opacity.value;
			mesh.visible = opacity.value > 0;
		});
	}
}
