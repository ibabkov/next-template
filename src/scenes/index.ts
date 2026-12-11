import { lazy } from 'react';

import { createPipeline } from '@/shared/ecs/systems/pipeline';
import type { SceneList, SceneRoutes } from '@/shared/types';

import * as helmet from './helmet';
import * as torus from './torus';

/** Every scene of the app. A scene's controller, with its views, is downloaded when the scene is first requested. */
export const scenes: SceneList = {
	[helmet.SCENE_NAME]: lazy(() =>
		import('./helmet/controllers/canvas/HelmetSceneController').then(module => ({ default: module.HelmetSceneController })),
	),
	[torus.SCENE_NAME]: lazy(() =>
		import('./torus/controllers/canvas/TorusSceneController').then(module => ({ default: module.TorusSceneController })),
	),
};

/** Where each scene is reached. Development tools navigate with it; the pages under src/app/ are what define the routes. */
export const routes: SceneRoutes = {
	[helmet.SCENE_NAME]: helmet.SCENE_ROUTE,
	[torus.SCENE_NAME]: torus.SCENE_ROUTE,
};

/** The one pipeline of the app: the shared systems, then every scene's, stage by stage. */
export const pipeline = createPipeline([helmet.systems, torus.systems]);
