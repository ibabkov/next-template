import { useThree } from '@react-three/fiber';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import type { PerspectiveCamera } from 'three';

import { ROOM_ENVIRONMENT_BLUR } from '@/shared/constants';
import { useRenderer } from '@/shared/hooks';
import { groundMaterial } from '@/shared/materials';
import { createRoomEnvironment } from '@/shared/utils';
import { Camera, Ground, Lights } from '@/shared/views/canvas';

/**
 * Mounts what every scene shares and none owns: the camera, the lights, the ground and the room environment.
 * It sits outside the scenes, so a scene switch recreates none of it.
 */
export const EnvironmentController = () => {
	const camera = useRef<PerspectiveCamera>(null);
	const renderer = useRenderer();
	const sceneGraph = useThree(state => state.scene);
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

	// PBR materials, such as the helmet's, mostly show what they reflect: the room gives them something to reflect.
	useEffect(() => {
		const environment = createRoomEnvironment(renderer, ROOM_ENVIRONMENT_BLUR);

		sceneGraph.environment = environment;

		return () => {
			sceneGraph.environment = null;
			environment.dispose();
		};
	}, [renderer, sceneGraph]);

	return (
		<>
			<Camera ref={camera} />
			<Lights />
			<Ground material={groundMaterial} />
		</>
	);
};
