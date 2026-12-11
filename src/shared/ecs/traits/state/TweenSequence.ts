import { Group } from '@tweenjs/tween.js';
import { trait, type Trait } from 'koota';

/** A running tween sequence: its own tween.js group, and the traits of the target that it animates. */
export const TweenSequence = trait(() => ({ group: new Group(), traits: [] as Trait[] }));
