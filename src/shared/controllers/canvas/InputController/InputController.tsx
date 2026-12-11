import { useThree } from '@react-three/fiber';
import { useActions } from 'koota/react';
import { useEffect } from 'react';

import { actions } from '@/shared/ecs/actions';

/** Reports the canvas's raw input to the world: where the pointer is and how large the canvas is. Systems do the rest. */
export const InputController = () => {
	const canvas = useThree(state => state.gl.domElement);
	const size = useThree(state => state.size);
	const { setPointer, setViewport } = useActions(actions);

	useEffect(() => {
		setViewport(size.width, size.height);
	}, [size, setViewport]);

	useEffect(() => {
		const handlePointerMove = (event: PointerEvent) => setPointer(event.offsetX, event.offsetY);

		canvas.addEventListener('pointermove', handlePointerMove);

		return () => canvas.removeEventListener('pointermove', handlePointerMove);
	}, [canvas, setPointer]);

	return null;
};
