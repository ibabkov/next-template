import { Loader, LoadingManager } from 'three';

import { clearAsset, isAssetRequested, loadAsset } from '../loadAsset';

const URL = '/model.bin';
const loads: string[] = [];

/** A loader that fetches nothing: it records each load, counts it on its manager and delivers the URL in a box. */
class RecordingLoader extends Loader<{ url: string }> {
	load(url: string, onLoad: (data: { url: string }) => void, _onProgress?: unknown, onError?: (error: unknown) => void) {
		loads.push(url);
		this.manager.itemStart(url);
		queueMicrotask(() => {
			this.manager.itemEnd(url);

			if (url.includes('missing')) onError?.(new Error(`Could not load ${url}`));
			else onLoad({ url });
		});
	}
}

describe('loadAsset', () => {
	afterEach(() => {
		loads.length = 0;
		clearAsset(RecordingLoader, URL);
	});

	it('loads a file once, however often it is asked for', async () => {
		const first = loadAsset(RecordingLoader, URL);
		const second = loadAsset(RecordingLoader, URL);

		expect(second).toBe(first);
		expect(await first).toEqual({ url: URL });
		expect(loadAsset(RecordingLoader, URL)).toBe(first);
		expect(loads).toEqual([URL]);
	});

	it('tells whether a file has been asked for', () => {
		expect(isAssetRequested(RecordingLoader, URL)).toBe(false);

		loadAsset(RecordingLoader, URL);

		expect(isAssetRequested(RecordingLoader, URL)).toBe(true);
	});

	it('loads a file again once it has been cleared', async () => {
		await loadAsset(RecordingLoader, URL);
		clearAsset(RecordingLoader, URL);

		expect(isAssetRequested(RecordingLoader, URL)).toBe(false);

		await loadAsset(RecordingLoader, URL);

		expect(loads).toEqual([URL, URL]);
	});

	it('counts the file on the manager of the call that starts the load, and on no later one', async () => {
		const counted: string[] = [];
		const starting = new LoadingManager(undefined, (_url, loaded, total) => counted.push(`starting ${loaded}/${total}`));
		const later = new LoadingManager(undefined, (_url, loaded, total) => counted.push(`later ${loaded}/${total}`));

		await Promise.all([loadAsset(RecordingLoader, URL, starting), loadAsset(RecordingLoader, URL, later)]);

		expect(counted).toEqual(['starting 1/1']);
	});

	it('keeps a failed load on record, so the same error is given again', async () => {
		const missing = '/missing.bin';
		const first = loadAsset(RecordingLoader, missing);

		await expect(first).rejects.toThrow('Could not load /missing.bin');
		expect(loadAsset(RecordingLoader, missing)).toBe(first);

		clearAsset(RecordingLoader, missing);
	});
});
