import React from 'react';
import type { Mesh, Texture } from 'three';

import { SCREEN_NAME, SCREEN_SIZE } from '@/scenes/torus/constants';

export interface IScreenProps {
	ref?: React.Ref<Mesh>;
	/** The picture the screen shows. */
	texture: Texture;
}

/** A flat screen. It shows its picture as it is, unlit, the way a screen gives off its own light. */
export const Screen = (props: IScreenProps) => {
	const { ref, texture } = props;

	return (
		<mesh ref={ref} name={SCREEN_NAME}>
			<planeGeometry args={SCREEN_SIZE} />
			<meshBasicMaterial map={texture} toneMapped={false} />
		</mesh>
	);
};
