import { Loader } from 'three';

import { createResourceManager } from '../createResourceManager';
import { defineResource } from '../defineResource';

const log: string[] = [];

interface IRecordedFile {
	url: string;
	dispose: () => void;
}

/**
 * A loader that fetches nothing: it logs each load, counts it on its manager and delivers the URL in a box
 * that logs its own disposal. A slow file arrives one timer tick later, and a missing one fails.
 */
class RecordingLoader extends Loader<IRecordedFile> {
	load(url: string, onLoad: (data: IRecordedFile) => void, _onProgress?: unknown, onError?: (error: unknown) => void) {
		const deliver = () => {
			this.manager.itemEnd(url);

			if (url.includes('missing')) onError?.(new Error(`Could not load ${url}`));
			else onLoad({ url, dispose: () => log.push(`dispose ${url}`) });
		};

		log.push(`load ${url}`);
		this.manager.itemStart(url);

		if (url.includes('slow')) setTimeout(deliver);
		else queueMicrotask(deliver);
	}
}

describe('createResourceManager', () => {
	afterEach(() => {
		log.length = 0;
	});

	it('loads a file once, however many holders ask for it', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');

		manager.request('forest', [model]);
		manager.request('desert', [model]);

		expect(await manager.read(model)).toMatchObject({ url: '/model.bin' });
		expect(manager.read(model)).toBe(manager.read(model));
		expect(log).toEqual(['load /model.bin']);
	});

	it('frees a resource one step after its last holder lets go', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');

		manager.request('forest', [model]);
		manager.request('desert', [model]);
		await manager.read(model);
		manager.release('forest');
		await nextTask();

		expect(manager.has(model)).toBe(true);

		manager.release('desert');

		expect(manager.has(model)).toBe(true);

		await nextTask();

		expect(manager.has(model)).toBe(false);
		expect(log).toEqual(['load /model.bin', 'dispose /model.bin']);
	});

	it('frees nothing when a holder lets go and asks again at once', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');

		manager.request('forest', [model]);
		await manager.read(model);
		manager.release('forest');
		manager.request('forest', [model]);
		await nextTask();

		expect(manager.has(model)).toBe(true);
		expect(log).toEqual(['load /model.bin']);
	});

	it('loads a freed resource again when it is asked for', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');

		manager.request('forest', [model]);
		manager.release('forest');
		await nextTask();
		manager.request('forest', [model]);
		await manager.read(model);

		expect(log).toEqual(['load /model.bin', 'dispose /model.bin', 'load /model.bin']);
	});

	it('keeps a resource that is marked to stay, until the manager is disposed', async () => {
		const manager = createResourceManager();
		const model = defineResource({ loader: RecordingLoader, url: '/kept.bin', keep: true });

		manager.request('forest', [model]);
		await manager.read(model);
		manager.release('forest');
		await nextTask();

		expect(manager.has(model)).toBe(true);

		manager.dispose();
		await nextTask();

		expect(log).toEqual(['load /kept.bin', 'dispose /kept.bin']);
	});

	it('makes an object from the resources it names, once they are there, and frees it before them', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');
		const texture = defineFile('/slow-texture.bin');
		const material = defineResource({
			from: [model, texture],
			create: (first, second) => createPart(`material of ${first.url} and ${second.url}`),
		});

		manager.request('forest', [material]);

		expect(await manager.read(material)).toMatchObject({ name: 'material of /model.bin and /slow-texture.bin' });

		manager.release('forest');
		await nextTask();

		expect(log).toEqual([
			'load /model.bin',
			'load /slow-texture.bin',
			'create material of /model.bin and /slow-texture.bin',
			'dispose material of /model.bin and /slow-texture.bin',
			'dispose /model.bin',
			'dispose /slow-texture.bin',
		]);
	});

	it('keeps a file for as long as something made from it is held', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');
		const geometry = defineResource({ from: [model], create: file => createPart(`geometry of ${file.url}`) });

		manager.request('forest', [model, geometry]);
		manager.request('desert', [geometry]);
		await manager.read(geometry);
		manager.release('forest');
		await nextTask();

		expect(manager.has(model)).toBe(true);
		expect(log).not.toContain('dispose /model.bin');
	});

	it('reports each finished file of a call as a share of the files that call started', async () => {
		const manager = createResourceManager();
		const progress: number[] = [];
		const model = defineFile('/model.bin');
		const texture = defineFile('/texture.bin');

		manager.request('forest', [model, texture], share => progress.push(share));
		await Promise.all([manager.read(model), manager.read(texture)]);

		expect(progress).toEqual([0.5, 1]);

		manager.request('desert', [model, texture], share => progress.push(share));
		await nextTask();

		expect(progress).toEqual([0.5, 1]);
	});

	it('holds what was preloaded until a holder asks for it', async () => {
		const manager = createResourceManager();
		const model = defineFile('/model.bin');

		manager.preload([model]);
		manager.release('somebody else');
		await nextTask();

		expect(manager.has(model)).toBe(true);

		manager.request('forest', [model]);
		manager.release('forest');
		await nextTask();

		expect(manager.has(model)).toBe(false);
		expect(log).toEqual(['load /model.bin', 'dispose /model.bin']);
	});

	it('disposes a file that was let go of while loading, once it arrives', async () => {
		const manager = createResourceManager();
		const model = defineFile('/slow-model.bin');

		manager.request('forest', [model]);

		const file = manager.read(model);

		manager.release('forest');
		await file;
		await nextTask();

		expect(manager.has(model)).toBe(false);
		expect(log).toEqual(['load /slow-model.bin', 'dispose /slow-model.bin']);
	});

	it('gives the error of a failed load to every reader, and tries again once the resource was let go of', async () => {
		const manager = createResourceManager();
		const model = defineFile('/missing.bin');

		manager.request('forest', [model]);

		await expect(manager.read(model)).rejects.toThrow('Could not load /missing.bin');
		await expect(manager.read(model)).rejects.toThrow('Could not load /missing.bin');

		manager.release('forest');
		await nextTask();
		manager.request('forest', [model]);

		expect(log).toEqual(['load /missing.bin', 'load /missing.bin']);
	});

	it('keeps the resources of one manager apart from those of another', async () => {
		const model = defineFile('/model.bin');
		const first = createResourceManager();
		const second = createResourceManager();

		first.request('forest', [model]);
		await first.read(model);

		expect(second.has(model)).toBe(false);
	});
});

function defineFile(url: string) {
	return defineResource({ loader: RecordingLoader, url });
}

/** Stands in for an object that code makes: it logs when it is made and when it is disposed. */
function createPart(name: string) {
	log.push(`create ${name}`);

	return { name, dispose: () => log.push(`dispose ${name}`) };
}

/** Waits until everything that was queued for the current step has run. */
function nextTask() {
	return new Promise(resolve => setTimeout(resolve));
}
