import React, { StrictMode } from 'react';
import { Loader, Texture } from 'three';

import { createTestWorld, renderInCanvas, waitUntil } from '@/shared/testing';
import { createResourceManager, defineResource } from '@/shared/utils';

import { useResource } from '..';

const loads: string[] = [];
const read: Texture[] = [];

/** A loader that fetches nothing: it records each load and delivers a texture of its own. */
class TextureFileLoader extends Loader<Texture> {
	load(url: string, onLoad: (texture: Texture) => void) {
		loads.push(url);
		queueMicrotask(() => onLoad(new Texture()));
	}
}

const bark = defineResource({ loader: TextureFileLoader, url: '/bark.png' });

describe('useResource', () => {
	afterEach(() => {
		loads.length = 0;
		read.length = 0;
	});

	it('waits for the resource and gives every caller the same object', async () => {
		await renderInCanvas(createTestWorld(), [<BarkReader key="first" />, <BarkReader key="second" />]);
		await waitUntil(() => read.length >= 2);

		expect(read.at(0)).toBeInstanceOf(Texture);
		expect(read.at(1)).toBe(read.at(0));
		expect(loads).toEqual(['/bark.png']);
	});

	it('holds the resource while its component is mounted, and lets go when it unmounts', async () => {
		const manager = createResourceManager();
		const renderer = await renderInCanvas(createTestWorld(), <BarkReader />, manager);

		await waitUntil(() => read.length >= 1);
		manager.release('somebody else');
		await nextTask();

		expect(manager.has(bark)).toBe(true);

		await renderer.unmount();
		await nextTask();

		expect(manager.has(bark)).toBe(false);
	});

	it('keeps the resource through the unmount and mount that StrictMode rehearses', async () => {
		const manager = createResourceManager();
		// StrictMode rehearses the effects of what is added to a tree that is mounted already, so the canvas is rendered empty first.
		const renderer = await renderInCanvas(createTestWorld(), null, manager);

		await renderer.update(
			<StrictMode>
				<BarkReader />
			</StrictMode>,
		);
		await waitUntil(() => read.length >= 1);
		await nextTask();

		expect(manager.has(bark)).toBe(true);
		expect(loads).toEqual(['/bark.png']);
	});
});

function BarkReader() {
	read.push(useResource(bark));

	return null;
}

/** Waits until everything that was queued for the current step has run. */
function nextTask() {
	return new Promise(resolve => setTimeout(resolve));
}
