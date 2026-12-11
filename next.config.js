/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// three ships ES modules only; Jest needs them compiled, and next/jest reads this list.
	transpilePackages: ['three'],
	webpack: config => {
		config.module.rules.push({
			test: /\.(glsl|vs|fs|vert|frag)$/,
			exclude: /node_modules/,
			use: ['raw-loader', 'glslify-loader'],
		});

		return config;
	},
};

export default nextConfig;
