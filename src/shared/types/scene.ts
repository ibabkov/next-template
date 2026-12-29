import type { World } from 'koota';
import type { ComponentType, LazyExoticComponent } from 'react';

import type { StageName, System } from './pipeline';

/** What a scene prefab receives. An entity spawned through it belongs to the scene and is destroyed with it. */
export interface Scene {
	spawn: World['spawn'];
}

/**
 * Where a requested scene stands:
 * - `loading`: its code or its files are on their way;
 * - `preparing`: its entities exist, and the renderer is getting its objects ready to draw;
 * - `ready`: it is on screen, and its systems run;
 * - `failed`: a file could not be loaded.
 */
export type SceneStatus = 'loading' | 'preparing' | 'ready' | 'failed';

/** Fills a scene with its entities. */
export type ScenePrefab = (scene: Scene) => void;

/** A system that runs only while its scene is loaded. Only sceneSystem() makes one, so a bare system cannot join a scene's list. */
export type SceneSystem = System & { readonly isSceneSystem: true };

/** The systems a scene adds to the pipeline, by stage. */
export type SceneStageSystems = Partial<Record<StageName, SceneSystem[]>>;

/** The route of every scene by scene name. */
export type SceneRoutes = Record<string, string>;

/** Every scene's controller by scene name. In the app a controller is lazy: it is downloaded when its scene is first requested. */
export type SceneList = Record<string, ComponentType | LazyExoticComponent<ComponentType>>;
