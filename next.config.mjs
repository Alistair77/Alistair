/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/Alistair',
  assetPrefix: '/Alistair/',
  reactStrictMode: true,
  images: { unoptimized: true },
  transpilePackages: ['three'],
  webpack: (config) => {
    config.resolve.alias = { ...(config.resolve.alias || {}), 'hls.js': false };
    config.module.rules.push({ test: /\.mjs$/, include: /node_modules/, type: 'javascript/auto' });
    config.cache = false;
    return config;
  },
};
export default nextConfig;
