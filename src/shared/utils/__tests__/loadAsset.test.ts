import { Loader, LoadingManager } from 'three';

import { clearAsset, isAssetRequested, keepAsset, loadAsset, releaseAsset } from '../loadAsset';

const URL = '/model.bin';
const SLOW_URL = '/slow.bin';
const MISSING_URL = '/missing.bin';
const loads: string[] = [];
const disposed: string[] = [];

interface IRecordedFile {
	url: string;
	dispose: () => void;
}

/**
 * A loader that fetches nothing: it records each load, counts it on its manager and delivers the URL in a box
 * that records its own disposal. A slow file arrives one timer tick later, and a missing one fails.
 */
class RecordingLoader extends Loader<IRecordedFile> {
	load(url: string, onLoad: (data: IRecordedFile) => void, _onProgress?: unknown, onError?: (error: unknown) => void) {
		const deliver = () => {
			this.manager.itemEnd(url);

			if (url === MISSING_URL) onError?.(new Error(`Could not load ${url}`));
			else onLoad({ url, dispose: () => disposed.push(url) });
		};

		loads.push(url);
		this.manager.itemStart(url);

		if (url === SLOW_URL) setTimeout(deliver);
		else queueMicrotask(deliver);
	}
}

describe('loadAsset', () => {
	afterEach(() => {
		loads.length = 0;
		disposed.length = 0;
		[URL, SLOW_URL, MISSING_URL].forEach(url => clearAsset(RecordingLoader, url));
	});

	it('loads a file once, however often it is asked for', async () => {
		const first = loadAsset(RecordingLoader, URL);
		const second = loadAsset(RecordingLoader, URL);

		expect(second).toBe(first);
		expect(await first).toMatchObject({ url: URL });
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
		expect(disposed).toEqual([]);
	});

	it('counts the file on the manager of the call that starts the load, and on no later one', async () => {
		const counted: string[] = [];
		const starting = new LoadingManager(undefined, (_url, loaded, total) => counted.push(`starting ${loaded}/${total}`));
		const later = new LoadingManager(undefined, (_url, loaded, total) => counted.push(`later ${loaded}/${total}`));

		await Promise.all([loadAsset(RecordingLoader, URL, starting), loadAsset(RecordingLoader, URL, later)]);

		expect(counted).toEqual(['starting 1/1']);
	});

	it('keeps a failed load on record, so the same error is given again', async () => {
		const first = loadAsset(RecordingLoader, MISSING_URL);

		await expect(first).rejects.toThrow('Could not load /missing.bin');
		expect(loadAsset(RecordingLoader, MISSING_URL)).toBe(first);
	});

	it('frees a file one step after its owner lets go of it: the file is forgotten and what it held is disposed', async () => {
		await loadAsset(RecordingLoader, URL);
		releaseAsset(RecordingLoader, URL);

		expect(isAssetRequested(RecordingLoader, URL)).toBe(true);
		expect(disposed).toEqual([]);

		await nextTask();

		expect(isAssetRequested(RecordingLoader, URL)).toBe(false);
		expect(disposed).toEqual([URL]);
	});

	it('keeps a file that its owner takes back at once', async () => {
		await loadAsset(RecordingLoader, URL);
		releaseAsset(RecordingLoader, URL);
		keepAsset(RecordingLoader, URL);
		await nextTask();

		expect(isAssetRequested(RecordingLoader, URL)).toBe(true);
		expect(disposed).toEqual([]);
	});

	it('frees a file once when it is let go of, taken back and let go of again', async () => {
		await loadAsset(RecordingLoader, URL);
		releaseAsset(RecordingLoader, URL);
		keepAsset(RecordingLoader, URL);
		releaseAsset(RecordingLoader, URL);
		await nextTask();

		expect(isAssetRequested(RecordingLoader, URL)).toBe(false);
		expect(disposed).toEqual([URL]);
	});

	it('disposes a file that was let go of while it was loading, once it arrives', async () => {
		const file = loadAsset(RecordingLoader, SLOW_URL);

		releaseAsset(RecordingLoader, SLOW_URL);
		await Promise.resolve();

		expect(isAssetRequested(RecordingLoader, SLOW_URL)).toBe(false);
		expect(disposed).toEqual([]);

		await file;
		await nextTask();

		expect(disposed).toEqual([SLOW_URL]);
	});

	it('forgets a failed load that is let go of, so that the file can be tried again', async () => {
		await expect(loadAsset(RecordingLoader, MISSING_URL)).rejects.toThrow();
		releaseAsset(RecordingLoader, MISSING_URL);
		await nextTask();

		expect(isAssetRequested(RecordingLoader, MISSING_URL)).toBe(false);
	});
});

/** Waits until everything that was queued for the current step has run. */
function nextTask() {
	return new Promise(resolve => setTimeout(resolve));
}
