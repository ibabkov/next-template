import { useLoader } from '@react-three/fiber';
import { LoadingManager } from 'three';

/** A file to load, and the three.js loader class that reads it. */
export type SceneAsset = [loader: Parameters<typeof useLoader>[0], url: string];

/**
 * Suspends until every listed file is loaded. The files that are not cached yet start loading together,
 * and each file that finishes is reported as a share of the total. A cached list loads nothing and reports nothing.
 */
export function useAssets(assets: SceneAsset[], onProgress: (progress: number) => void) {
	let manager: LoadingManager | undefined;

	// Called only for a file that really has to load: its loader then counts files through one manager for the list.
	const countFiles = (loader: { manager: LoadingManager }) => {
		manager ??= new LoadingManager(undefined, (_url, loaded, total) => onProgress(loaded / total));
		loader.manager = manager;
	};

	// Start everything first, so that the files load in parallel; then wait for each.
	for (const [loader, url] of assets) useLoader.preload(loader, url, countFiles);
	// `useLoader` keeps no React state: like React's `use`, it only suspends, so it is safe in a loop.
	for (const [loader, url] of assets) useLoader(loader, url, countFiles);
}
