import { Loader } from 'three';

/**
 * Loads a video, in the shape of a three.js loader, so that a video can be a resource like any other file.
 * It delivers a video element that is muted, repeats, and is ready to play its first frame. Nothing plays it yet.
 * Muted, because a browser lets only a silent video start without the user asking for it.
 */
export class VideoLoader extends Loader<HTMLVideoElement> {
	load(url: string, onLoad: (video: HTMLVideoElement) => void, _onProgress?: unknown, onError?: (error: unknown) => void) {
		const video = document.createElement('video');

		video.muted = true;
		video.loop = true;
		video.playsInline = true;
		video.crossOrigin = this.crossOrigin;
		this.manager.itemStart(url);
		video.addEventListener(
			'loadeddata',
			() => {
				this.manager.itemEnd(url);
				onLoad(video);
			},
			{ once: true },
		);
		video.addEventListener(
			'error',
			() => {
				this.manager.itemError(url);
				this.manager.itemEnd(url);
				onError?.(new Error(`Could not load ${url}`));
			},
			{ once: true },
		);
		video.src = this.manager.resolveURL(url);
		video.load();
	}
}
