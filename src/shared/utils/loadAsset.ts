import type { Loader, LoadingManager } from 'three';

import { disposeAsset } from './disposeAsset';

/** A three.js loader class, such as GLTFLoader. */
export type LoaderClass<Result = unknown> = new (manager?: LoadingManager) => Loader<Result>;

/** Every file that has been asked for, by loader class and by URL: the one record of what is loaded. A file stays until it is cleared. */
const files = new Map<LoaderClass, Map<string, Promise<unknown>>>();

/** The files that their owner has let go of. Each waits one step before it is freed. */
const released = new Set<Promise<unknown>>();

/** Whether the file has been asked for already: it is loaded, or on its way. */
export function isAssetRequested(loader: LoaderClass, url: string) {
	return files.get(loader)?.has(url) ?? false;
}

/**
 * Loads a file once, with the given three.js loader class. The first call starts the load, and that call and every
 * later one return the same promise, for a component to read with React's `use`.
 * `manager` counts the file, and it is used only by the call that starts the load.
 * A failed load stays recorded, so its error is thrown again; `clearAsset` allows another try.
 */
export function loadAsset<Result>(loader: LoaderClass<Result>, url: string, manager?: LoadingManager) {
	const byUrl = files.get(loader) ?? new Map<string, Promise<unknown>>();
	const file = byUrl.get(url) ?? new loader(manager).loadAsync(url);

	byUrl.set(url, file);
	files.set(loader, byUrl);

	return file as Promise<Result>;
}

/** Forgets a file, so that it loads again the next time it is asked for. It does not dispose what the file held. */
export function clearAsset(loader: LoaderClass, url: string) {
	files.get(loader)?.delete(url);
}

/**
 * Lets go of a file for its owner. One step later the file is forgotten and what it holds is disposed, unless
 * `keepAsset` has taken it back by then. An owner that unloads and loads again at once therefore keeps its file,
 * which is what a scene does in React's StrictMode and on a hot reload.
 */
export function releaseAsset(loader: LoaderClass, url: string) {
	const file = files.get(loader)?.get(url);

	if (!file) return;

	released.add(file);
	queueMicrotask(() => {
		// Taken back in the meantime, or freed already by an earlier release.
		if (!released.delete(file)) return;

		clearAsset(loader, url);
		// A file that is still loading is disposed when it arrives. One that failed holds nothing.
		file.then(disposeAsset, () => {});
	});
}

/** Takes back a file that was let go of a moment ago, so that it is not freed. */
export function keepAsset(loader: LoaderClass, url: string) {
	const file = files.get(loader)?.get(url);

	if (file) released.delete(file);
}
