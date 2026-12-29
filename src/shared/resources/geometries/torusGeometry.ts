import { TorusGeometry } from 'three';

import { TORUS_RADIAL_SEGMENTS, TORUS_RADIUS, TORUS_TUBE_RADIUS, TORUS_TUBULAR_SEGMENTS } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

/** The geometry of the single torus of one scene and of the ring of tori of the other. */
export const torusGeometry = defineResource({
	create: () => new TorusGeometry(TORUS_RADIUS, TORUS_TUBE_RADIUS, TORUS_RADIAL_SEGMENTS, TORUS_TUBULAR_SEGMENTS),
});
