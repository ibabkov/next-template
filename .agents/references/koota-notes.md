# koota and tween.js notes

Behaviour of koota 0.6 and tween.js 25 that the code relies on or works around. Each was found by running it. Check them again when either package is upgraded.

## Change tracking

**`updateEach` hides its writes from other queries by default.** Its automatic mode reports a change only to a `Changed` modifier in the same query. A system whose writes another system picks up passes the option:

```ts
followers.updateEach(
	([rotation]) => {
		rotation.y = pointer.x * MAX_ROTATION_Y;
	},
	{ changeDetection: 'always' },
);
```

With `'always'` koota compares the values before and after, so only real changes are reported. `entity.set()` reports a change every time, even with the same value.

**`Or(Changed(...))` is not part of a query's cache key.** A query with trackers inside `Or` is mixed up with the same query without them: whichever runs first is returned for both. Ask one query per tracker:

```ts
const changes = [Added(Object3DRef), Changed(Position), Changed(Rotation), Changed(Scale)];

for (const change of changes) world.query(Object3DRef, Position, Rotation, Scale, change).readEach(write);
```

An entity that changed in two traits is written twice, which is harmless.

**The first run of a tracking query ignores the required traits.** An entity that changed before the query first ran is returned once even if it lacks a trait the query asks for, and its value arrives as `undefined`. A sync system guards for it: `if (!object) return;`.

**A world trait cannot be asked for with `Changed`.** The world's own entity is in no query. `Pointer` therefore carries `hasMoved`, written by the system that owns it.

**Trackers are created once, at module level**, with `createAdded()` and `createChanged()`. Each tracker reports a change once.

## Entities and worlds

- koota allows 16 worlds at a time. The app destroys its world on unmount, and tests create theirs with `createTestWorld()`, which destroys it after the test.
- An action called on a destroyed world throws. `createAppWorldLifetime` therefore destroys the world one microtask after the app lets go of it, when the controllers have cleaned up.
- koota keeps the value of an object-holding trait in a freed slot until another entity takes the slot. Clear such a value before destroying its entity, as `destroyTween` does with its tween group.
- A relation can hold data: `InstanceOf(set, { index })`, read with `item.get(InstanceOf(set))`. `item.targetFor(InstanceOf)` gives the set.
- A relation with `autoDestroy: 'orphan'` destroys the source when its target is destroyed. `InScene` and `TweenOf` use it.

## Jest

koota's two CommonJS entries each bundle their own copy of its core, so an entity made through one breaks in the other. `jest.config.js` maps `koota` and `koota/react` to the ES module builds, and `next.config.js` transpiles the package.

## tween.js

- A sequence has a `Group` of its own. No shared or global group is used.
- Time is fed in milliseconds from `Time.elapsed`. A step's `duration` and `delay` are given in seconds and converted once, in `spawnTween`.
- All steps on one trait move the same working values, so a later step goes on from where the earlier one ended.
- `group.allStopped()` is true before the first tween starts as well as after the last one ends, so a sequence is started in the call that creates it.
