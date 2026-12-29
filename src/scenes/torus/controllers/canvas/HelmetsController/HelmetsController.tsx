import type { Entity } from 'koota';
import { useActions, useQueryFirst } from 'koota/react';
import React from 'react';

import { RING_CAPACITY } from '@/scenes/torus/constants';
import { torusActions } from '@/scenes/torus/ecs/actions';
import { clickSound } from '@/scenes/torus/resources';
import { ClickSound, Helmets } from '@/scenes/torus/views/canvas';
import { IsHelmet, IsInstances } from '@/shared/ecs/traits/state';
import { useAudioRef, useInstancesRef, useResource } from '@/shared/hooks';
import { audioListener, helmetGeometry, helmetsMaterial } from '@/shared/resources';

/** Draws the scene's ring of helmets once the ring's entity exists, with the sound of a click, and reports a click on one of them. */
export const HelmetsController = () => {
	const ring = useQueryFirst(IsInstances, IsHelmet);

	return ring ? <HelmetsOf ring={ring} /> : null;
};

const HelmetsOf = (props: { ring: Entity }) => {
	const geometry = useResource(helmetGeometry);
	const material = useResource(helmetsMaterial);
	const sound = useResource(clickSound);
	const listener = useResource(audioListener);
	const ref = useInstancesRef(props.ring);
	const soundRef = useAudioRef(props.ring);
	const { recordClick } = useActions(torusActions);

	return (
		<>
			<Helmets ref={ref} geometry={geometry} material={material} capacity={RING_CAPACITY} onItemClick={recordClick} />
			<ClickSound ref={soundRef} buffer={sound} listener={listener} />
		</>
	);
};
