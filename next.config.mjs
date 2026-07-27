/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: import.meta.dirname,
  transpilePackages: ['three'],
  webpack: (config) => {
    config.resolve.alias = { ...(config.resolve.alias || {}), 'hls.js': false };
    config.module.rules.push({ test: /\.mjs$/, include: /node_modules/, type: 'javascript/auto' });
    config.cache = false;
    return config;
  },
};
export default nextConfig;
