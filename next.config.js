/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// Jest loads the ES module builds of these packages and needs them compiled; next/jest reads this list.
	transpilePackages: ['three', 'koota'],
};

export default nextConfig;
