import { TorusGeometry } from 'three';

import { TORUS_RADIAL_SEGMENTS, TORUS_RADIUS, TORUS_TUBE_RADIUS, TORUS_TUBULAR_SEGMENTS } from '@/shared/constants';

/** Shared by the single torus of one scene and the ring of tori of the other. Kept for the app's lifetime: nothing disposes it. */
export const torusGeometry = new TorusGeometry(TORUS_RADIUS, TORUS_TUBE_RADIUS, TORUS_RADIAL_SEGMENTS, TORUS_TUBULAR_SEGMENTS);
