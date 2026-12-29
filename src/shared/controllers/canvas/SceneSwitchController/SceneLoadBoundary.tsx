import React from 'react';

export interface ISceneLoadBoundaryProps {
	/** Told once when the scene inside fails to load. */
	onFail: () => void;
	children: React.ReactNode;
}

/**
 * Catches the error of a scene whose file could not be loaded, reports it and renders nothing in the scene's place.
 * React offers this only to a class. A new `key` mounts it afresh, which is how the scene is tried again.
 */
export class SceneLoadBoundary extends React.Component<ISceneLoadBoundaryProps, { hasFailed: boolean }> {
	state = { hasFailed: false };

	static getDerivedStateFromError() {
		return { hasFailed: true };
	}

	componentDidCatch() {
		this.props.onFail();
	}

	render() {
		return this.state.hasFailed ? null : this.props.children;
	}
}
