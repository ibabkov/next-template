import React from 'react';
import type { Texture } from 'three';

export interface IEnvironmentMapProps {
	texture: Texture;
}

/** Makes the texture the scene's environment: what its PBR materials reflect, for as long as this is mounted. */
export const EnvironmentMap = (props: IEnvironmentMapProps) => {
	const { texture } = props;

	return <primitive object={texture} attach="environment" />;
};
