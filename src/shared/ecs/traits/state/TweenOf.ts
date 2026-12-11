import { relation } from 'koota';

/** Points from a tween sequence to the entity it animates. A destroyed target takes its sequences with it. */
export const TweenOf = relation({ autoDestroy: 'orphan' });
