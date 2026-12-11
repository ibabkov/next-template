import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { Helmet } from '@/scenes/helmet/views/canvas';
import { IsHelmet } from '@/shared/ecs/traits/state';
import { useHelmetModel, useObject3DRef } from '@/shared/hooks';

/** Draws the scene's helmet once its entity exists. */
export const HelmetController = () => {
	const helmet = useQueryFirst(IsHelmet);

	return helmet ? <HelmetOf entity={helmet} /> : null;
};

const HelmetOf = (props: { entity: Entity }) => {
	const { geometry, material } = useHelmetModel();
	const ref = useObject3DRef(props.entity);

	return <Helmet ref={ref} geometry={geometry} modelMaterial={material} />;
};
