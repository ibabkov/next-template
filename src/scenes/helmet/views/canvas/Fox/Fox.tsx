import React from 'react';
import type { Group, Object3D } from 'three';

import { FOX_NAME } from '@/scenes/helmet/constants';

export interface IFoxProps {
	/** The object that is placed in the scene. */
	ref?: React.Ref<Group>;
	/** The loaded model that the clips move. */
	modelRef?: React.Ref<Object3D>;
	model: Object3D;
}

/** The fox: the loaded model as it is, inside a group that places it. */
export const Fox = (props: IFoxProps) => {
	const { ref, modelRef, model } = props;

	return (
		<group ref={ref} name={FOX_NAME}>
			<primitive ref={modelRef} object={model} />
		</group>
	);
};
