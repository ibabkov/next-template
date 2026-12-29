import { Loader } from 'three';

/**
 * Loads a JSON file, in the shape of a three.js loader, so that data can be a resource like any other file:
 * `defineResource<Level>({ loader: JsonLoader, url: LEVEL_URL })`.
 */
export class JsonLoader<Data = unknown> extends Loader<Data> {
	load(url: string, onLoad: (data: Data) => void, _onProgress?: unknown, onError?: (error: unknown) => void) {
		this.manager.itemStart(url);
		fetch(this.manager.resolveURL(url))
			.then(response => {
				if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);

				return response.json() as Promise<Data>;
			})
			.then(onLoad, error => {
				this.manager.itemError(url);
				onError?.(error);
			})
			.finally(() => this.manager.itemEnd(url));
	}
}
