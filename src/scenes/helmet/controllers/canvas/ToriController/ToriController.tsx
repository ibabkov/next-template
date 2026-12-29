import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { RING_CAPACITY } from '@/scenes/helmet/constants';
import { Tori } from '@/scenes/helmet/views/canvas';
import { IsInstances, IsTorus } from '@/shared/ecs/traits/state';
import { useInstancesRef, useResource } from '@/shared/hooks';
import { toriMaterial, torusGeometry } from '@/shared/resources';

/** Draws the scene's ring of tori once the ring's entity exists. */
export const ToriController = () => {
	const ring = useQueryFirst(IsInstances, IsTorus);

	return ring ? <ToriOf ring={ring} /> : null;
};

const ToriOf = (props: { ring: Entity }) => {
	const ref = useInstancesRef(props.ring);

	const geometry = useResource(torusGeometry);
	const material = useResource(toriMaterial);

	return <Tori ref={ref} geometry={geometry} material={material} capacity={RING_CAPACITY} />;
};
