# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- An architecture for 3D apps: scenes, each with the same layers as `shared/`, loaded on demand and switched without recreating the canvas
- koota as the entity component system that holds all simulation state and logic, with a five-stage pipeline per frame
- zustand stores for app and UI state, created once per app instance
- ESLint rules that enforce the architecture: an import allow-list by layer, call bans, test guardrails and the React hooks rules
- Jest tests that drive each layer through its public contract, with helpers in `src/shared/testing/`
- A demo of two scenes: a helmet ringed by instanced tori, and a torus ringed by instanced helmets, with pointer rotation, fading, click-to-tint and a loader screen
- Tween sequences, on-demand rendering, translucent shadows and a postprocessing chain with a vignette and antialiasing
- Demo resources of several kinds: a model, geometries, materials, a ground texture, an HDR environment, a 3D title from a font, a colour palette loaded as JSON and checked on the way in, a click sound, an animated model and a looping video
- A status for the requested scene (loading, preparing, ready, failed), with a loader screen that waits until the scene is drawn and offers a retry after a failed load
- A resource manager: files and code-made GPU objects are described once, loaded once, and freed when no scene or component holds them
- Development tools, loaded in development only: a leva panel and a stats-gl overlay
- `AGENTS.md` as the contract for changes, with reference files in `.agents/references/`

### Changed

- The renderer is three.js's `WebGPURenderer`, with its WebGL 2 fallback; shaders are written in TSL
- The sources live in `src/app`, `src/scenes`, `src/shared` and `src/styles`
- `README.md` describes the new structure, the demo, the scripts and the tests

### Removed

- The WebGL-only postprocessing packages, the GLSL loaders and the forced webpack build

## [0.1.0]

### Added

This repo was created
