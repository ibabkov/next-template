import React from 'react';

import { SCENE_NAME } from '@/scenes/torus/constants';
import { SceneRequestController } from '@/shared/controllers/dom';

export default function TorusPage() {
	return <SceneRequestController scene={SCENE_NAME} />;
}
