import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { RING_CAPACITY } from '@/scenes/helmet/constants';
import { Tori } from '@/scenes/helmet/views/canvas';
import { IsInstances, IsTorus } from '@/shared/ecs/traits/state';
import { torusGeometry } from '@/shared/geometries';
import { useInstancesRef } from '@/shared/hooks';
import { toriMaterial } from '@/shared/materials';

/** Draws the scene's ring of tori once the ring's entity exists. */
export const ToriController = () => {
	const ring = useQueryFirst(IsInstances, IsTorus);

	return ring ? <ToriOf ring={ring} /> : null;
};

const ToriOf = (props: { ring: Entity }) => {
	const ref = useInstancesRef(props.ring);

	return <Tori ref={ref} geometry={torusGeometry} material={toriMaterial} capacity={RING_CAPACITY} />;
};
