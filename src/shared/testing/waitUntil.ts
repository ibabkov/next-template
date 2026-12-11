import ReactThreeTestRenderer from '@react-three/test-renderer';

/** Lets React and timers run until the condition holds. Fails when it never does. */
export async function waitUntil(condition: () => boolean) {
	for (let attempt = 0; attempt < 200 && !condition(); attempt++) {
		await ReactThreeTestRenderer.act(async () => new Promise(resolve => setTimeout(resolve, 1)));
	}

	if (!condition()) throw new Error('The awaited condition never held');
}
