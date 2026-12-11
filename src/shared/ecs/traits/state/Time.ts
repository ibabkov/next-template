import { trait } from 'koota';

/** Pipeline time in seconds: the length of this frame and the total so far. Systems read time from here only. */
export const Time = trait({ delta: 0, elapsed: 0 });
