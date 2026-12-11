import React from 'react';

import { SCENE_NAME } from '@/scenes/helmet/constants';
import { SceneRequestController } from '@/shared/controllers/dom';

export default function HelmetPage() {
	return <SceneRequestController scene={SCENE_NAME} />;
}
