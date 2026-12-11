import { createAdded, createChanged, type Entity, type Trait } from 'koota';
import type { InstancedMesh } from 'three';

import { InstanceOf } from '@/shared/ecs/traits/state';
import type { System } from '@/shared/types';

export interface IInstanceSync {
	/** The trait that links a set to its mesh. The sync system passes it in, since only the sync stage may reach scene objects. */
	ref: Trait<() => InstancedMesh>;
	/** The traits of an item that the system copies. */
	traits: Trait[];
	/** Copies those traits of one item to its slot of the mesh. */
	write: (mesh: InstancedMesh, index: number, item: Entity) => void;
	/** Called once for each mesh that was written to in a frame: the place to flag its buffer for upload. */
	flush: (mesh: InstancedMesh) => void;
}

/**
 * Builds a sync system for one kind of per-instance value. It writes every item of a set when the set's mesh has just
 * been bound, and from then on only the items that are new or whose traits changed.
 */
export function createInstanceSync(sync: IInstanceSync): System {
	const { ref, traits, write, flush } = sync;
	const Added = createAdded();
	const Changed = createChanged();
	// One query per kind of change: koota 0.6 leaves Or(Changed(...)) out of a query's cache key,
	// so a query with it is mixed up with the same query without it.
	const changes = [Added(traits[0]), ...traits.map(trait => Changed(trait))];
	const written = new Set<InstancedMesh>();
	const writeItem = (mesh: InstancedMesh, set: Entity, item: Entity) => {
		write(mesh, item.get(InstanceOf(set))!.index, item);
		written.add(mesh);
	};

	return world => {
		world.query(Added(ref)).forEach(set => {
			const mesh = set.get(ref);

			// koota 0.6 fills a tracking query, the first time it runs, without checking that the entity still has the trait.
			if (mesh) world.query(InstanceOf(set), ...traits).forEach(item => writeItem(mesh, set, item));
		});

		for (const change of changes) {
			world.query(InstanceOf('*'), ...traits, change).forEach(item => {
				const set = item.targetFor(InstanceOf);
				const mesh = set?.get(ref);

				if (set && mesh) writeItem(mesh, set, item);
			});
		}

		for (const mesh of written) flush(mesh);

		written.clear();
	};
}
