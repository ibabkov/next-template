import { Loader } from 'three';

/**
 * Loads a JSON file, in the shape of a three.js loader, so that data can be a resource like any other file.
 * It delivers the parsed value as `unknown`: check its shape in a resource made from the file, before anything uses it.
 */
export class JsonLoader extends Loader<unknown> {
	load(url: string, onLoad: (data: unknown) => void, _onProgress?: unknown, onError?: (error: unknown) => void) {
		this.manager.itemStart(url);
		fetch(this.manager.resolveURL(url))
			.then(response => {
				if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);

				return response.json() as Promise<unknown>;
			})
			.then(onLoad, error => {
				this.manager.itemError(url);
				onError?.(error);
			})
			.finally(() => this.manager.itemEnd(url));
	}
}
