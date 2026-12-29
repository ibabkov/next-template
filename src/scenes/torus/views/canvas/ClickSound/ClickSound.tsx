import { extend } from '@react-three/fiber';
import React from 'react';
import { Audio, type AudioListener } from 'three';

import { CLICK_SOUND_NAME } from '@/scenes/torus/constants';

// three.js's Audio under a name of its own: as a JSX element, `audio` is the HTML one.
const SceneAudio = extend(Audio);

export interface IClickSoundProps {
	ref?: React.Ref<Audio>;
	buffer: AudioBuffer;
	listener: AudioListener;
}

/** The sound object of the ring of helmets. It draws nothing: it is what plays the click. */
export const ClickSound = (props: IClickSoundProps) => {
	const { ref, buffer, listener } = props;

	return <SceneAudio ref={ref} name={CLICK_SOUND_NAME} args={[listener]} buffer={buffer} />;
};
