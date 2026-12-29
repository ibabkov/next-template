import { SCREEN_VIDEO_URL } from '@/scenes/torus/constants';
import { defineResource, VideoLoader } from '@/shared/utils';

/** The film that plays on the scene's screen, as a video element. Freeing it stops it. */
export const screenVideo = defineResource({ loader: VideoLoader, url: SCREEN_VIDEO_URL });
