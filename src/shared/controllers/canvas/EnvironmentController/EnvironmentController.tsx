import { useThree } from '@react-three/fiber';
import React, { useLayoutEffect, useRef } from 'react';
import type { PerspectiveCamera } from 'three';

import { useResource } from '@/shared/hooks';
import { audioListener, groundMaterial, studioEnvironment } from '@/shared/resources';
import { Camera, EnvironmentMap, Ground, Lights } from '@/shared/views/canvas';

/**
 * Mounts what every scene shares and none owns: the camera, the lights, the ground and the studio environment.
 * It sits outside the scenes, so a scene switch recreates none of it.
 */
export const EnvironmentController = () => {
	const camera = useRef<PerspectiveCamera>(null);
	const ground = useResource(groundMaterial);
	const environment = useResource(studioEnvironment);
	const listener = useResource(audioListener);
	const getCanvasState = useThree(state => state.get);
	const setCanvasState = useThree(state => state.set);

	// The camera below becomes the one the canvas draws with. From then on the canvas keeps its aspect up to date.
	useLayoutEffect(() => {
		const { camera: previous, size } = getCanvasState();
		const current = camera.current;

		if (!current) return;

		current.aspect = size.width / size.height;
		current.updateProjectionMatrix();
		setCanvasState({ camera: current });

		return () => setCanvasState({ camera: previous });
	}, [getCanvasState, setCanvasState]);

	return (
		<>
			<Camera ref={camera} listener={listener} />
			<Lights />
			<Ground material={ground} />
			<EnvironmentMap texture={environment} />
		</>
	);
};
