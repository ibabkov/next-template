import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { IsFox } from '@/scenes/helmet/ecs/traits/state';
import { foxModel, foxScene } from '@/scenes/helmet/resources';
import { Fox } from '@/scenes/helmet/views/canvas';
import { useAnimationRef, useObject3DRef, useResource } from '@/shared/hooks';

/** Draws the scene's fox once its entity exists, and lets the entity play the model's clips. */
export const FoxController = () => {
	const fox = useQueryFirst(IsFox);

	return fox ? <FoxOf entity={fox} /> : null;
};

const FoxOf = (props: { entity: Entity }) => {
	const model = useResource(foxModel);
	const scene = useResource(foxScene);
	const ref = useObject3DRef(props.entity);
	const modelRef = useAnimationRef(props.entity, model.animations);

	return <Fox ref={ref} modelRef={modelRef} model={scene} />;
};
