import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { Helmet } from '@/scenes/helmet/views/canvas';
import { IsHelmet } from '@/shared/ecs/traits/state';
import { useObject3DRef, useResource } from '@/shared/hooks';
import { helmetGeometry, helmetMaterial } from '@/shared/resources';

/** Draws the scene's helmet once its entity exists. */
export const HelmetController = () => {
	const helmet = useQueryFirst(IsHelmet);

	return helmet ? <HelmetOf entity={helmet} /> : null;
};

const HelmetOf = (props: { entity: Entity }) => {
	const geometry = useResource(helmetGeometry);
	const material = useResource(helmetMaterial);
	const ref = useObject3DRef(props.entity);

	return <Helmet ref={ref} geometry={geometry} modelMaterial={material} />;
};
