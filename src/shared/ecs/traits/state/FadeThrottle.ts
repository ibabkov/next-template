import { trait } from 'koota';

/**
 * The throttle of the fade. While its window is open, a new visibility request is dropped.
 * `closesAt` is in pipeline time, and `lastRequest` is the request the fade last looked at.
 */
export const FadeThrottle = trait({ isOpen: false, closesAt: 0, lastRequest: true });
