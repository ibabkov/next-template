import React from 'react';
import type { AudioListener, PerspectiveCamera } from 'three';

import { CAMERA_FAR, CAMERA_FOV, CAMERA_NEAR, CAMERA_POSITION, CAMERA_TARGET } from '@/shared/constants';

export interface ICameraProps {
	ref?: React.Ref<PerspectiveCamera>;
	/** What hears the app's sounds. It travels with the camera. */
	listener: AudioListener;
}

export const Camera = (props: ICameraProps) => {
	const { ref, listener } = props;

	return (
		<perspectiveCamera
			ref={ref}
			fov={CAMERA_FOV}
			near={CAMERA_NEAR}
			far={CAMERA_FAR}
			position={CAMERA_POSITION}
			onUpdate={camera => camera.lookAt(...CAMERA_TARGET)}
		>
			<primitive object={listener} />
		</perspectiveCamera>
	);
};
