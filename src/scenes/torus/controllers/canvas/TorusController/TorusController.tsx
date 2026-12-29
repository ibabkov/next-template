import type { ThreeEvent } from '@react-three/fiber';
import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { centreMaterial } from '@/scenes/torus/resources';
import { Torus } from '@/scenes/torus/views/canvas';
import { IsTorus } from '@/shared/ecs/traits/state';
import { useObject3DRef, useResource } from '@/shared/hooks';
import { torusGeometry } from '@/shared/resources';

/** Draws the scene's torus once its entity exists. */
export const TorusController = () => {
	const torus = useQueryFirst(IsTorus);

	return torus ? <TorusOf entity={torus} /> : null;
};

const TorusOf = (props: { entity: Entity }) => {
	const ref = useObject3DRef(props.entity);

	const geometry = useResource(torusGeometry);
	const material = useResource(centreMaterial);

	return <Torus ref={ref} geometry={geometry} material={material} onClick={stopClick} />;
};

/**
 * The torus is not clickable, but it stands in front of some ring helmets. A mesh without a handler lets a click
 * through to what is behind it, so the torus takes the click and stops it there.
 */
function stopClick(event: ThreeEvent<MouseEvent>) {
	event.stopPropagation();
}
