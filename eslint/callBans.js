/**
 * Call bans: what the code of each layer may not call.
 *
 * The bans go by name, so they can flag an unrelated call such as map.set();
 * a one-line disable comment covers that rare case.
 */
import { message } from './message.js';

const calls = names => `CallExpression[callee.type='MemberExpression'][callee.property.name=/^(${names.join('|')})$/]`;
const REACT_STATE_HOOKS = '/^use(State|Reducer|Effect|LayoutEffect|InsertionEffect)$/';

const WORLD_WRITE = {
	selector: calls(['set', 'add', 'remove', 'destroy', 'updateEach']),
	message: message(
		'Controllers, hooks and views cannot call .set(), .add(), .remove(), .destroy() or .updateEach().',
		'all changes to the world go through actions, so behaviour stays in systems.',
		'add or reuse an action in ecs/actions and call it via useActions(actions).',
	),
};

const SPAWN = {
	selector: calls(['spawn']),
	message: message(
		'Only prefabs can call .spawn().',
		'a prefab is the one definition of an entity kind.',
		'add or reuse a prefab in ecs/prefabs and call it.',
	),
};

const UPDATE_EACH = {
	selector: calls(['updateEach']),
	message: message(
		'Actions cannot call .updateEach().',
		"actions only record; looping over entities is a system's job.",
		'record the request in an input or event trait and let a system apply it.',
	),
};

const USE_FRAME = {
	selector: "CallExpression[callee.name='useFrame']",
	message: message(
		'Only FrameloopController and EffectsController can call useFrame().',
		'one pipeline drives all behaviour; nothing else runs per frame.',
		'put per-frame logic in a system and register it in its stage.',
	),
};

const REACT_STATE = {
	selector: `CallExpression[callee.name=${REACT_STATE_HOOKS}], CallExpression[callee.property.name=${REACT_STATE_HOOKS}]`,
	message: message(
		'Views cannot use React state or effect hooks.',
		'views are passive markup: props in, JSX out.',
		'keep state and effects in the controller and pass the result as props.',
	),
};

const ban = (folders, ...bans) => ({
	files: folders.map(folder => `src/**/${folder}/**/*.{ts,tsx}`),
	rules: { 'no-restricted-syntax': ['error', ...bans] },
});

/** The bans that hold in every file. */
export const EVERYWHERE = [SPAWN, USE_FRAME];

/**
 * A later block replaces the bans of an earlier one, so each block lists every ban for its files,
 * from the most general block to the most specific.
 */
export const callBans = [
	{ files: ['src/**/*.{ts,tsx}'], rules: { 'no-restricted-syntax': ['error', ...EVERYWHERE] } },
	ban(['ecs/prefabs'], USE_FRAME),
	ban(['ecs/actions'], SPAWN, UPDATE_EACH, USE_FRAME),
	ban(['controllers', 'hooks'], WORLD_WRITE, SPAWN, USE_FRAME),
	ban(['views'], WORLD_WRITE, SPAWN, USE_FRAME, REACT_STATE),
	ban(['controllers/canvas/FrameloopController', 'controllers/canvas/EffectsController'], WORLD_WRITE, SPAWN),
];
