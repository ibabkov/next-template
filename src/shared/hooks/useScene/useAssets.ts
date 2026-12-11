import { use } from 'react';
import { LoadingManager } from 'three';

import { isAssetRequested, loadAsset, type LoaderClass } from '@/shared/utils';

/** A file to load, and the three.js loader class that reads it. */
export type SceneAsset = [loader: LoaderClass, url: string];

/**
 * Suspends until every listed file is loaded. The files that have not been asked for yet start loading together,
 * and each one that finishes is reported as a share of the total. A list that is loaded already reports nothing.
 */
export function useAssets(assets: SceneAsset[], onProgress: (progress: number) => void) {
	// Everything is started first, so that the files load side by side; then each is waited for.
	for (const file of startLoading(assets, onProgress)) use(file);
}

function startLoading(assets: SceneAsset[], onProgress: (progress: number) => void) {
	// Made only when a file really has to load: the loaders of this list then count their files through it.
	let manager: LoadingManager | undefined;

	return assets.map(([loader, url]) => {
		if (!isAssetRequested(loader, url)) manager ??= new LoadingManager(undefined, (_url, loaded, total) => onProgress(loaded / total));

		return loadAsset(loader, url, manager);
	});
}
