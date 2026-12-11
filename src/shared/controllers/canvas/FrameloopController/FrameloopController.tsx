import { useFrame, useThree } from '@react-three/fiber';
import { useTraitEffect, useWorld } from 'koota/react';

import { MAX_DELTA } from '@/shared/constants';
import { FrameRequest } from '@/shared/ecs/traits/input';
import type { Pipeline } from '@/shared/types';

export interface IFrameloopControllerProps {
	pipeline: Pipeline;
}

/** Runs the pipeline once per frame, and asks for a frame only when the world requests one. */
export const FrameloopController = (props: IFrameloopControllerProps) => {
	const { pipeline } = props;
	const world = useWorld();
	const invalidate = useThree(state => state.invalidate);

	useTraitEffect(world, FrameRequest, () => invalidate());

	useFrame((_, delta) => pipeline(world, Math.min(delta, MAX_DELTA)));

	return null;
};
