/**
 * The import allow-list.
 *
 * A module is src/shared or src/scenes/<name>. Each folder of a module is a layer, and a layer may import only
 * what its row lists; everything else is denied. A new package or folder is therefore denied until a row changes.
 * Every message has three parts: what is wrong, why, and the fix.
 */
import { message } from './message.js';

/** Importable from every layer. */
const COMMON_LAYERS = ['utils', 'constants', 'types'];
const COMMON_PACKAGES = ['@tweenjs/tween.js'];

const ANY_PACKAGE = 'any';

/** Traits that React layers may read. traits/refs stays inside the ECS. */
const READABLE_TRAITS = ['ecs/traits/input', 'ecs/traits/events', 'ecs/traits/state'];
const STAGE = 'ecs/systems/*';
const SYSTEM_LAYERS = [STAGE, 'ecs/systems'];
const ECS_LAYERS = [
	...READABLE_TRAITS,
	'ecs/traits/refs',
	'ecs/prefabs',
	'ecs/actions',
	'ecs/queries',
	'ecs/utils',
	...SYSTEM_LAYERS,
	'ecs',
];
/** resources/ holds what the resource manager owns: models, geometries, materials, textures and other loaded files. */
const GPU_LAYERS = ['resources', 'postprocessingPasses', 'shaders'];

/**
 * One row per layer: the layers and packages it may import besides the common ones.
 * A package name allows its sub-paths too; a name with a sub-path allows only that sub-path.
 */
const ROWS = [
	{
		layers: ['controllers/dom'],
		imports: ['controllers/dom', 'views/dom', 'hooks', 'stores', ...READABLE_TRAITS, 'ecs/actions', 'ecs/queries'],
		packages: ANY_PACKAGE,
		why: 'page-side controllers hold view logic only: they read state and call actions.',
		fix: 'put world logic in a system, shared view logic in hooks/, and anything that needs the canvas in controllers/canvas/.',
	},
	{
		layers: ['controllers/canvas'],
		imports: [
			'controllers/canvas',
			'views/canvas',
			'views/dom',
			'hooks',
			'stores',
			'resources',
			'postprocessingPasses',
			...READABLE_TRAITS,
			'ecs/actions',
			'ecs/queries',
			'ecs/prefabs',
		],
		packages: ANY_PACKAGE,
		why: 'canvas controllers hold view logic only: they read state, call actions and pass props to views.',
		fix: 'put world logic in a system and shared view logic in hooks/.',
	},
	{
		layers: ['views/canvas'],
		imports: ['views/canvas', 'views/dom', 'resources'],
		packages: ['react', 'three', '@react-three/fiber', '@react-three/drei'],
		why: 'views are passive markup: props in, JSX out.',
		fix: 'read what the view needs in its controller and pass it as props.',
	},
	{
		layers: ['views/dom'],
		imports: ['views/dom'],
		packages: ['react', 'next/link', 'next/image'],
		why: 'views are passive markup: props in, JSX out.',
		fix: 'read what the view needs in its controller and pass it as props.',
	},
	{
		layers: ['hooks'],
		imports: ['hooks', 'stores', ...READABLE_TRAITS, 'ecs/actions', 'ecs/queries'],
		packages: ANY_PACKAGE,
		why: 'hooks hold view logic shared by controllers: they read state and call actions.',
		fix: 'put world logic in a system; pass prefabs, materials and other instances in as arguments.',
	},
	{
		layers: ['stores'],
		imports: [],
		packages: ['zustand', 'react'],
		why: 'stores hold app and UI state that no system reads, and nothing else.',
		fix: 'if a system reads the value, make it a trait; a store value reaches the world through a sync controller and an action.',
	},
	{
		layers: ECS_LAYERS,
		imports: ECS_LAYERS.filter(layer => !SYSTEM_LAYERS.includes(layer)),
		packages: ['koota', 'three'],
		why: 'ecs/ is pure TypeScript that runs without React, stores or the DOM.',
		fix: 'record what the ECS needs through an action, and let React read results through traits and queries.',
	},
	{
		layers: GPU_LAYERS,
		imports: GPU_LAYERS,
		packages: ['three'],
		why: 'resources, passes and shaders are plain three.js objects and descriptions of them, with no React or ECS code.',
		fix: 'drive them from a sync system or a controller instead of importing state here.',
	},
	{
		layers: ['utils'],
		imports: [],
		packages: ANY_PACKAGE,
		why: 'utils/ is imported by every layer, so it stays free of project state.',
		fix: 'take what the function needs as arguments; a helper that needs traits belongs in ecs/utils/.',
	},
	{
		layers: ['constants'],
		imports: [],
		packages: [],
		why: 'constants are plain values that every layer can import safely.',
		fix: 'build objects from these values in the layer that uses them.',
	},
	{
		layers: ['app'],
		imports: ['controllers/dom', 'views/dom', 'styles'],
		packages: ['next', 'react'],
		why: 'routes only mount shared page-side controllers and views.',
		fix: "put the logic in a controller and render that controller from the route; take a scene's name from its constants/.",
	},
	{
		layers: ['scene'],
		subject: "A scene's index.ts",
		imports: [],
		packages: [],
		why: "a scene's index.ts exports only its name and its systems, which ship in the first bundle.",
		fix: 'export stage lists from ecs/systems/<stage>/index.ts and re-export them here; controllers load on demand.',
	},
	{
		layers: ['scenes'],
		subject: 'scenes/index.ts',
		imports: [],
		packages: ['react'],
		why: 'the composition root only lists the scenes and assembles the pipeline.',
		fix: "import each scene's index.ts, load scene controllers with a dynamic import, and take the stages from shared/ecs/systems.",
	},
	{
		layers: ['styles'],
		imports: [],
		packages: [],
		why: 'styles/ holds global CSS only.',
		fix: 'move code out of styles/.',
	},
];

const TESTS = { file: { categories: 'test' } };
const ANYTHING = { module: { origin: ['local', 'external', 'core'] } };

const layer = (type, extra = {}) => ({ element: { type, ...extra } });
/** 'three' is the package with all its sub-paths; 'next/link' is one sub-path; a scoped name keeps its scope. */
const packageSelector = name => {
	const subPath = name.split('/');
	const source = subPath.splice(0, name.startsWith('@') ? 2 : 1).join('/');

	return { module: { origin: 'external', source, ...(subPath.length > 0 ? { internalPath: subPath.join('/') } : {}) } };
};
const packages = list => (list === ANY_PACKAGE ? [{ module: { origin: ['external', 'core'] } }] : list.map(packageSelector));

const layerPolicies = ROWS.flatMap(row => [
	{
		from: layer(row.layers),
		disallow: { to: ANYTHING },
		message: message(`${row.subject ?? '{{ from.element.types.[0] }}/'} cannot import "{{ dependency.source }}".`, row.why, row.fix),
	},
	{
		from: layer(row.layers),
		allow: { to: [layer([...COMMON_LAYERS, ...row.imports]), ...packages(COMMON_PACKAGES), ...packages(row.packages)] },
	},
]);

/** Rules that the table cannot express: single files, the ECS internals, tests and modules. */
const finerPolicies = [
	// types/: any package, as types only.
	{
		from: layer('types'),
		disallow: { to: ANYTHING },
		message: message(
			'types/ cannot import "{{ dependency.source }}" as a value.',
			'types/ holds type declarations only, so every layer can import it at no cost.',
			'use `import type`, and take project types from types/, utils/ or constants/ only.',
		),
	},
	{
		from: layer('types'),
		dependency: { kind: 'type' },
		allow: { to: [layer(COMMON_LAYERS), { module: { origin: ['external', 'core'] } }] },
	},

	// A scene's index.ts re-exports its stage lists; the composition root collects them and loads the controllers on demand.
	{ from: layer('scene'), allow: { to: layer(STAGE, { fileInternalPath: 'index.ts' }) } },
	{
		from: layer('scenes'),
		allow: {
			to: [
				layer('scene', { fileInternalPath: 'index.ts' }),
				layer(STAGE, { fileInternalPath: 'index.ts' }),
				layer('ecs/systems', { fileInternalPath: 'pipeline.ts' }),
			],
		},
	},
	{
		from: layer('scenes'),
		dependency: { nodeKind: 'dynamic-import' },
		allow: { to: layer('controllers/canvas', { fileInternalPath: '*SceneController/index.ts' }) },
	},

	// ecs/ stays free of React.
	{
		from: layer(ECS_LAYERS),
		disallow: { to: [packageSelector('koota/react'), packageSelector('react'), packageSelector('react-dom')] },
		message: message(
			'ecs/ cannot import "{{ dependency.source }}".',
			'ecs/ is pure TypeScript that runs without React.',
			'read the world from React in a controller or a hook, through koota/react.',
		),
	},

	// Systems: a stage is a closed folder with one entry, and only the pipeline runs systems.
	{
		from: layer(ECS_LAYERS),
		disallow: { to: layer(SYSTEM_LAYERS) },
		message: message(
			'{{ from.element.types.[0] }}/ cannot import "{{ dependency.source }}".',
			'systems run only through the pipeline, and a stage folder is entered only through its index.ts.',
			'move shared logic to ecs/utils/ and call it from each system.',
		),
	},
	{ from: layer(SYSTEM_LAYERS), allow: { to: layer('ecs/systems') } },
	{ from: layer('ecs/systems'), allow: { to: layer(STAGE, { fileInternalPath: 'index.ts' }) } },
	{ from: layer('controllers/canvas'), allow: { to: layer('ecs/systems', { fileInternalPath: 'pipeline.ts' }) } },

	// traits/refs: links to scene objects stay with the code that draws.
	{
		from: layer(ECS_LAYERS),
		disallow: { to: layer('ecs/traits/refs') },
		message: message(
			'{{ from.element.types.[0] }}/ cannot import "{{ dependency.source }}".',
			'traits/refs links entities to scene objects, and only sync systems, actions and prefabs may reach scene objects.',
			'write plain numbers to a state trait and let a sync system copy them to the object.',
		),
	},
	{ from: [layer(['ecs/actions', 'ecs/prefabs']), layer(STAGE, { captured: { stage: 'sync' } })], allow: { to: layer('ecs/traits/refs') } },

	// actions only record.
	{
		from: layer('ecs/actions'),
		disallow: { to: layer([STAGE, 'ecs/systems', 'ecs/traits/state']) },
		message: message(
			'ecs/actions/ cannot import "{{ dependency.source }}".',
			'actions only record input, events and refs; state traits and behaviour belong to systems.',
			'record the request in an input or event trait and let a system act on it.',
		),
	},

	// Single files with a wider reach.
	{
		from: layer('controllers/dom'),
		disallow: { to: packageSelector('@react-three/fiber') },
		message: message(
			'Page-side controllers cannot import "@react-three/fiber".',
			'its hooks work only inside the canvas.',
			'move the code to controllers/canvas/; only ApplicationController mounts the canvas.',
		),
	},
	{
		from: layer('controllers/dom', { fileInternalPath: 'ApplicationController/**' }),
		allow: { to: [packageSelector('@react-three/fiber'), layer('controllers/canvas'), layer('ecs', { fileInternalPath: 'world.ts' })] },
	},

	// Tests reach every layer through its public entry, never a system: of ecs/systems only the pipeline and the scene wrapper.
	{ from: [TESTS, layer('testing')], allow: { to: [ANYTHING] } },
	{
		from: [TESTS, layer('testing')],
		disallow: { to: [layer(STAGE), layer('ecs/systems', { fileInternalPath: '!(pipeline|sceneSystem).ts' })] },
		message: message(
			'Tests cannot import "{{ dependency.source }}".',
			'a test that imports a system breaks when code is rearranged, not when behaviour breaks.',
			'create a world, spawn with prefabs, call actions, run the pipeline and assert on traits.',
		),
	},
	{
		disallow: { to: layer('testing') },
		message: message(
			'Only tests can import "{{ dependency.source }}".',
			'testing/ holds fakes and helpers that must never ship.',
			'move code the app needs out of testing/.',
		),
	},
	{ from: [TESTS, layer('testing')], allow: { to: layer('testing') } },

	// Routes mount shared controllers and views only; a scene is requested by its name.
	{
		from: layer('app'),
		disallow: { to: layer(['controllers/dom', 'views/dom'], { path: 'src/scenes/**' }) },
		message: message(
			'app/ cannot import "{{ dependency.source }}".',
			'routes mount shared page-side controllers and views only; a scene is requested by name and loads on demand.',
			"render SceneRequestController with the scene's name, and let the scene mount its own controllers.",
		),
	},

	// Modules: a scene knows shared/ and itself; shared/ knows no scene.
	{
		from: { element: { captured: { scene: '*' } } },
		disallow: { to: { element: { captured: { scene: '!{{ from.element.captured.scene }}' } } } },
		message: message(
			'The {{ from.element.captured.scene }} scene cannot import "{{ dependency.source }}".',
			'scenes are independent, so one can be added, changed or removed without touching another.',
			'move what both scenes need to shared/.',
		),
	},
	{
		from: { element: { path: 'src/shared/**' } },
		disallow: { to: { element: { path: 'src/scenes{,/**}' } } },
		message: message(
			'shared/ cannot import "{{ dependency.source }}".',
			'shared/ is the base every scene builds on and knows no scene.',
			'pass what shared code needs as arguments or props; only RootController imports the scene list.',
		),
	},
	{
		from: layer('controllers/dom', { fileInternalPath: 'RootController/**', path: 'src/shared/**' }),
		allow: { to: layer('scenes', { fileInternalPath: 'index.ts' }) },
	},
];

const element = (type, pattern, capture) => ({ type, pattern, partialMatch: false, ...(capture ? { capture } : {}) });
const MODULE_LAYERS = [
	...ECS_LAYERS,
	'controllers/dom',
	'controllers/canvas',
	'views/dom',
	'views/canvas',
	'hooks',
	'stores',
	...GPU_LAYERS,
	...COMMON_LAYERS,
	'testing',
];

/** Most specific first: a file belongs to the first folder that matches. */
export const elements = [
	...MODULE_LAYERS.flatMap(type => [
		element(type, `src/shared/${type}`, type === STAGE ? ['stage'] : undefined),
		element(type, `src/scenes/*/${type}`, type === STAGE ? ['scene', 'stage'] : ['scene']),
	]),
	element('types', 'src/shared/typings'),
	element('scenes', 'src/scenes/__tests__'),
	element('scene', 'src/scenes/*', ['scene']),
	element('scenes', 'src/scenes'),
	element('app', 'src/app'),
	element('styles', 'src/styles'),
];

export const files = [{ category: 'test', pattern: '**/__tests__/**' }];

export const policies = [...layerPolicies, ...finerPolicies];
