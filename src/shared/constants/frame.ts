/** Longest frame the pipeline accepts, in seconds, so the first frame after an idle period does not jump. */
export const MAX_DELTA = 0.1;
/**
 * How many frames a loaded scene is drawn behind the loader screen before it is shown. In those frames the renderer
 * compiles the shaders of the scene's objects and uploads their data, so that they all appear at once.
 */
export const SCENE_PREPARATION_FRAMES = 3;
