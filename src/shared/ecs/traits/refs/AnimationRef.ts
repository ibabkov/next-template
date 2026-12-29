import { trait } from 'koota';
import type { AnimationClip, AnimationMixer } from 'three';

/** What plays the clips of an entity's object: three.js's mixer for that object, and the clips it can play. */
export interface IAnimationPlayer {
	mixer: AnimationMixer;
	clips: AnimationClip[];
}

/** The player of the object that draws the entity. Present only while that object is mounted. */
export const AnimationRef = trait(() => null! as IAnimationPlayer);
