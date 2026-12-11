import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { Torus } from '@/scenes/torus/views/canvas';
import { IsTorus } from '@/shared/ecs/traits/state';
import { torusGeometry } from '@/shared/geometries';
import { useObject3DRef } from '@/shared/hooks';

/** Draws the scene's torus once its entity exists. */
export const TorusController = () => {
	const torus = useQueryFirst(IsTorus);

	return torus ? <TorusOf entity={torus} /> : null;
};

const TorusOf = (props: { entity: Entity }) => {
	const ref = useObject3DRef(props.entity);

	return <Torus ref={ref} geometry={torusGeometry} />;
};
