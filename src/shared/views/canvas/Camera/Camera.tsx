import React from 'react';
import type { PerspectiveCamera } from 'three';

import { CAMERA_FAR, CAMERA_FOV, CAMERA_NEAR, CAMERA_POSITION, CAMERA_TARGET } from '@/shared/constants';

export interface ICameraProps {
	ref?: React.Ref<PerspectiveCamera>;
}

export const Camera = (props: ICameraProps) => {
	const { ref } = props;

	return (
		<perspectiveCamera
			ref={ref}
			fov={CAMERA_FOV}
			near={CAMERA_NEAR}
			far={CAMERA_FAR}
			position={CAMERA_POSITION}
			onUpdate={camera => camera.lookAt(...CAMERA_TARGET)}
		/>
	);
};
