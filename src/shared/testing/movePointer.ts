import { act } from '@testing-library/react';

/** Moves the pointer over the canvas, to a position in CSS pixels from the canvas's top-left corner. */
export async function movePointer(canvas: HTMLCanvasElement, x: number, y: number) {
	const event = new MouseEvent('pointermove', { bubbles: true });

	// jsdom lays nothing out, so it cannot work out a position inside an element: the test states it.
	Object.defineProperties(event, { offsetX: { value: x }, offsetY: { value: y } });
	await act(async () => void canvas.dispatchEvent(event));
}
