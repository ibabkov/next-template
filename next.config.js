/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// three ships ES modules only; Jest needs them compiled, and next/jest reads this list.
	transpilePackages: ['three'],
};

export default nextConfig;
