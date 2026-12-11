import type { Loader, LoadingManager } from 'three';

/** A three.js loader class, such as GLTFLoader. */
export type LoaderClass<Result = unknown> = new (manager?: LoadingManager) => Loader<Result>;

/** Every file that has been asked for, by loader class and by URL: the one record of what is loaded, kept for the app's lifetime. */
const files = new Map<LoaderClass, Map<string, Promise<unknown>>>();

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
