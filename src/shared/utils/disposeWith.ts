import type { EventDispatcher } from 'three';

/**
 * Ties a copy to the three.js object it was made from: when the source is disposed, the copy is disposed too.
 * Wrap every object that code makes out of a loaded one, such as a baked geometry or a material built on the file's.
 * The copy then lives as long as its file, and a scene that owns the file frees both.
 */
export function disposeWith<Copy extends { dispose: () => void }>(source: EventDispatcher<{ dispose: object }>, copy: Copy) {
	source.addEventListener('dispose', event => {
		// A copy made with Object.assign carries its source's listeners, so its own disposal is announced here as well.
		if (event.target === source) copy.dispose();
	});

	return copy;
}
