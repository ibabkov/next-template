import type { Entity } from 'koota';
import { useActions, useQueryFirst } from 'koota/react';
import React from 'react';

import { RING_CAPACITY } from '@/scenes/torus/constants';
import { torusActions } from '@/scenes/torus/ecs/actions';
import { Helmets } from '@/scenes/torus/views/canvas';
import { IsHelmet, IsInstances } from '@/shared/ecs/traits/state';
import { useInstancesRef, useResource } from '@/shared/hooks';
import { helmetGeometry, helmetsMaterial } from '@/shared/resources';

/** Draws the scene's ring of helmets once the ring's entity exists, and reports a click on one of them. */
export const HelmetsController = () => {
	const ring = useQueryFirst(IsInstances, IsHelmet);

	return ring ? <HelmetsOf ring={ring} /> : null;
};

const HelmetsOf = (props: { ring: Entity }) => {
	const geometry = useResource(helmetGeometry);
	const material = useResource(helmetsMaterial);
	const ref = useInstancesRef(props.ring);
	const { recordClick } = useActions(torusActions);

	return <Helmets ref={ref} geometry={geometry} material={material} capacity={RING_CAPACITY} onItemClick={recordClick} />;
};
