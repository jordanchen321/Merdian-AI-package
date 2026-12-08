/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // `next build` and `next dev` share .next by default, so a build run while the dev server
  // is up leaves it serving half-overwritten chunks. Give each its own directory instead.
  distDir: process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
}

export default nextConfig
