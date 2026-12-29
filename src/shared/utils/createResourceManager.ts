import { LoadingManager } from 'three';

import type { Resource } from './defineResource';
import { disposeAsset } from './disposeAsset';

/** Whoever keeps a resource alive: a scene's name, a mounted component's token, or a resource made from it. */
type Holder = unknown;

interface IEntry {
	/** Resolves with what the resource delivers, for React's `use`. */
	promise: Promise<unknown>;
	holders: Set<Holder>;
	/** Whether anybody has held it yet. A resource that was only read or preloaded waits for its first holder. */
	wasHeld: boolean;
}

export interface IResourceManager {
	/**
	 * Makes `holder` a holder of the resources and starts those that are not there yet, with what they are made from.
	 * `onProgress` gets each finished file as a share of the files this call started; a call that starts none reports nothing.
	 */
	request: (holder: Holder, resources: readonly Resource<unknown>[], onProgress?: (progress: number) => void) => void;
	/** The promise of one resource, started if need be. It does not hold the resource, which waits for its first holder. */
	read: <Value>(resource: Resource<Value>) => Promise<Value>;
	/**
	 * The holder lets go of everything it holds. One step later, whatever nobody holds is freed, unless it is kept.
	 * A holder that asks again at once therefore frees nothing, as in React's StrictMode and on a hot reload.
	 */
	release: (holder: Holder) => void;
	/** Starts the resources ahead of time. They wait for their first holder. */
	preload: (resources: readonly Resource<unknown>[]) => void;
	/** Whether the resource is there or on its way. */
	has: (resource: Resource<unknown>) => boolean;
	/** Frees everything, kept resources included. For the moment the app unmounts. */
	dispose: () => void;
}

/**
 * Makes the resource manager of one app. It loads files and makes objects once, counts who holds each of them,
 * and frees a resource when nobody holds it any more. A resource holds what it is made from, so a file outlives
 * what was made from it, and is disposed after it.
 */
export function createResourceManager(): IResourceManager {
	const entries = new Map<Resource<unknown>, IEntry>();

	function ensure(resource: Resource<unknown>, files?: LoadingManager): IEntry {
		const existing = entries.get(resource);

		if (existing) return existing;

		const entry: IEntry = { promise: start(resource, files), holders: new Set(), wasHeld: false };

		// Marked as handled: a failure reaches whoever reads the promise, and is no unhandled rejection before that.
		entry.promise.catch(() => {});
		entries.set(resource, entry);

		return entry;
	}

	function start(resource: Resource<unknown>, files?: LoadingManager): Promise<unknown> {
		if (resource.kind === 'file') return new resource.loader(files).loadAsync(resource.url);

		const sources = resource.from.map(source => {
			const entry = ensure(source, files);

			hold(entry, resource);

			return entry.promise;
		});

		return Promise.all(sources).then(values => resource.create(...(values as never[])));
	}

	function hold(entry: IEntry, holder: Holder) {
		entry.holders.add(holder);
		entry.wasHeld = true;
	}

	function free(resource: Resource<unknown>, entry: IEntry) {
		entries.delete(resource);
		// What is still on its way is disposed when it arrives. What failed holds nothing.
		entry.promise.then(
			value => (resource.kind === 'file' ? disposeAsset(value) : disposeObject(value)),
			() => {},
		);

		if (resource.kind === 'object') resource.from.forEach(source => entries.get(source)?.holders.delete(resource));
	}

	/** Frees what nobody holds. Freeing one resource can leave what it was made from without a holder, hence the loop. */
	function sweep(everything = false) {
		let hasFreed = true;

		while (hasFreed) {
			hasFreed = false;

			for (const [resource, entry] of entries) {
				if (!everything && (entry.holders.size > 0 || resource.keep || !entry.wasHeld)) continue;

				free(resource, entry);
				hasFreed = true;
			}
		}
	}

	return {
		request(holder, resources, onProgress) {
			const isNew = resources.some(resource => !entries.has(resource));
			// Made only when something has to start: the loaders of this call then count their files through it.
			const files = isNew && onProgress ? new LoadingManager(undefined, (_url, loaded, total) => onProgress(loaded / total)) : undefined;

			resources.forEach(resource => hold(ensure(resource, files), holder));
		},
		read: <Value>(resource: Resource<Value>) => ensure(resource).promise as Promise<Value>,
		release(holder) {
			entries.forEach(entry => entry.holders.delete(holder));
			queueMicrotask(() => sweep());
		},
		preload: resources => resources.forEach(resource => ensure(resource)),
		has: resource => entries.has(resource),
		dispose() {
			entries.forEach(entry => entry.holders.clear());
			sweep(true);
		},
	};
}

/** An object that code made is disposed by itself: what it refers to, such as a texture, may belong to another resource. */
function disposeObject(value: unknown) {
	if (typeof value === 'object' && value !== null && 'dispose' in value && typeof value.dispose === 'function') value.dispose();
}
