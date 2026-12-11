import React from 'react';

import {
	AMBIENT_LIGHT_INTENSITY,
	DIRECTIONAL_LIGHT_INTENSITY,
	DIRECTIONAL_LIGHT_POSITION,
	SHADOW_BIAS,
	SHADOW_CAMERA_EXTENT,
	SHADOW_CAMERA_FAR,
	SHADOW_CAMERA_NEAR,
	SHADOW_MAP_SIZE,
} from '@/shared/constants';

/** A low ambient light, and one directional light that casts the shadows. */
export const Lights = () => {
	return (
		<>
			<ambientLight intensity={AMBIENT_LIGHT_INTENSITY} />
			<directionalLight
				castShadow
				intensity={DIRECTIONAL_LIGHT_INTENSITY}
				position={DIRECTIONAL_LIGHT_POSITION}
				shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
				shadow-bias={SHADOW_BIAS}
			>
				{/* The area that receives shadows: a box around the origin, seen from the light. */}
				<orthographicCamera
					attach="shadow-camera"
					args={[
						-SHADOW_CAMERA_EXTENT,
						SHADOW_CAMERA_EXTENT,
						SHADOW_CAMERA_EXTENT,
						-SHADOW_CAMERA_EXTENT,
						SHADOW_CAMERA_NEAR,
						SHADOW_CAMERA_FAR,
					]}
				/>
			</directionalLight>
		</>
	);
};
