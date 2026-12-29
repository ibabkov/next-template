import type { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import React from 'react';

import { IsScreen } from '@/scenes/torus/ecs/traits/state';
import { screenTexture, screenVideo } from '@/scenes/torus/resources';
import { Screen } from '@/scenes/torus/views/canvas';
import { useObject3DRef, useResource, useVideoRef } from '@/shared/hooks';

/** Draws the scene's screen once its entity exists, and lets the entity play the film on it. */
export const ScreenController = () => {
	const screen = useQueryFirst(IsScreen);

	return screen ? <ScreenOf entity={screen} /> : null;
};

const ScreenOf = (props: { entity: Entity }) => {
	const video = useResource(screenVideo);
	const texture = useResource(screenTexture);
	const ref = useObject3DRef(props.entity);

	useVideoRef(props.entity, video);

	return <Screen ref={ref} texture={texture} />;
};
