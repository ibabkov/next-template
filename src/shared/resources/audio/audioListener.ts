import { AudioListener } from 'three';

import { defineResource } from '@/shared/utils';

/**
 * The one listener of the app: every sound object plays through it. The camera carries it, so that sounds
 * placed in space are heard from where the camera is. It stays for the whole session.
 */
export const audioListener = defineResource({ create: () => new AudioListener(), keep: true });
