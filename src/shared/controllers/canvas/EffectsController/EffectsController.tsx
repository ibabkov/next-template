import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { pass, renderOutput } from 'three/tsl';
import { RenderPipeline } from 'three/webgpu';

import { useRenderer } from '@/shared/hooks';
import { antialias, vignette } from '@/shared/postprocessingPasses';

/** Runs after the pipeline of FrameloopController. A frame callback with a priority also takes the drawing over from React Three Fiber. */
const DRAW_PRIORITY = 1;

/**
 * Chooses the postprocessing passes and draws the frame through them: the scene first, then each pass on its picture.
 * Without this controller React Three Fiber draws the scene directly, so it can be left out or unmounted at any time.
 */
export const EffectsController = () => {
	const renderer = useRenderer();
	const sceneGraph = useThree(state => state.scene);
	const camera = useThree(state => state.camera);
	const effects = useRef<RenderPipeline>(null);

	useEffect(() => {
		// The scene, then the vignette, then the output transform: tone mapping and the screen's colour space.
		// Antialiasing comes last, on the picture as it is shown, so the chain applies the transform itself.
		const chain = new RenderPipeline(renderer, antialias(renderOutput(vignette(pass(sceneGraph, camera)))));

		chain.outputColorTransform = false;

		effects.current = chain;

		return () => {
			effects.current = null;
			chain.dispose();
		};
	}, [renderer, sceneGraph, camera]);

	useFrame(() => effects.current?.render(), DRAW_PRIORITY);

	return null;
};
