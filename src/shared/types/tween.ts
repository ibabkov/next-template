import type { Trait, TraitRecord } from 'koota';

/** One step of a tween sequence: it moves some number fields of one trait of the target. */
export interface ITweenStep<T extends Trait = Trait> {
	trait: T;
	/** The fields to move, with the values they end at. */
	to: Partial<TraitRecord<T>>;
	/** In seconds. */
	duration: number;
	/** Seconds to wait before the step starts. */
	delay?: number;
	/** Maps progress from 0 to 1 onto the eased amount, such as tween.js's `Easing.Cubic.InOut`. Linear without it. */
	easing?: (amount: number) => number;
	/** How many more times the step runs. */
	repeat?: number;
	/** Whether a repeat runs backwards. */
	yoyo?: boolean;
}
