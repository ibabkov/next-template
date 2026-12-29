import React from 'react';
import type { Audio, AudioListener } from 'three';

import { CLICK_SOUND_NAME } from '@/scenes/torus/constants';

export interface IClickSoundProps {
	ref?: React.Ref<Audio>;
	buffer: AudioBuffer;
	listener: AudioListener;
}

/** The sound object of the ring of helmets. It draws nothing: it is what plays the click. */
export const ClickSound = (props: IClickSoundProps) => {
	const { ref, buffer, listener } = props;

	return <threeAudio ref={ref} name={CLICK_SOUND_NAME} args={[listener]} buffer={buffer} />;
};
