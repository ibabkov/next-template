/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// AGENTS.md is written by hand: Next.js adds no sections of its own to it. Its pitfalls section points to Next's bundled docs.
	agentRules: false,
	experimental: { agentUpgrade: false },
	// Jest loads the ES module builds of these packages and needs them compiled; next/jest reads this list.
	transpilePackages: ['three', 'koota'],
};

export default nextConfig;
