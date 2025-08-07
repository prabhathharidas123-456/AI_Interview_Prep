/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['placeholder.svg'],
    unoptimized: true, // Required for static export
  },
  trailingSlash: true, // Better for static hosting
  output: 'export', // Enable static export for Netlify
  distDir: 'out', // Output directory for static files
}

export default nextConfig
