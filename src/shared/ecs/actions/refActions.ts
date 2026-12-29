import type { Entity, World } from 'koota';
import type { Audio, InstancedMesh, Object3D } from 'three';

import { AnimationRef, AudioRef, type IAnimationPlayer, InstanceRef, Object3DRef, VideoRef } from '@/shared/ecs/traits/refs';

export const refActions = (world: World) => ({
	/** Links an entity to the scene object that draws it. Given null, it removes the link. */
	attachObject3D: (entity: Entity, object: Object3D | null) => {
		if (!world.has(entity)) return;

		entity.remove(Object3DRef);

		if (object) entity.add(Object3DRef(object));
	},

	/** Links an instanced set to the mesh that draws its items: one write for the whole set. Given null, it removes the link. */
	bindInstances: (set: Entity, mesh: InstancedMesh | null) => {
		if (!world.has(set)) return;

		set.remove(InstanceRef);

		if (mesh) set.add(InstanceRef(mesh));
	},

	/** Links an entity to the sound object it plays through. Given null, it removes the link. */
	attachAudio: (entity: Entity, audio: Audio | null) => {
		if (!world.has(entity)) return;

		entity.remove(AudioRef);

		if (audio) entity.add(AudioRef(audio));
	},

	/** Links an entity to what plays the clips of its object. Given null, it removes the link. */
	attachAnimation: (entity: Entity, player: IAnimationPlayer | null) => {
		if (!world.has(entity)) return;

		entity.remove(AnimationRef);

		if (player) entity.add(AnimationRef(player));
	},

	/** Links an entity to the video it shows. Given null, it removes the link. */
	attachVideo: (entity: Entity, video: HTMLVideoElement | null) => {
		if (!world.has(entity)) return;

		entity.remove(VideoRef);

		if (video) entity.add(VideoRef(video));
	},
});
