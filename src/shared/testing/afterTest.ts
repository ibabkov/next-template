type Task = () => void | Promise<unknown>;

const tasks: Task[] = [];

/**
 * Registers something to undo once the current test ends. What was registered last is undone first,
 * so a canvas unmounts before the world it reads is destroyed.
 */
export function afterTest(task: Task) {
	tasks.push(task);
}

afterEach(async () => {
	for (const task of tasks.splice(0).reverse()) await task();
});
