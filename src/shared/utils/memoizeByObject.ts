/**
 * Wraps a function so that it runs once per argument object and returns the same result afterwards.
 * The result is dropped together with the object, so nothing has to be cleared.
 */
export function memoizeByObject<Key extends object, Result>(create: (key: Key) => Result) {
	const results = new WeakMap<Key, Result>();

	return (key: Key): Result => {
		if (!results.has(key)) results.set(key, create(key));

		return results.get(key) as Result;
	};
}
