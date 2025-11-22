
import { NextConfig } from 'next';

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'egittoculturatravel.com',
      }
    ],
  },
  experimental: {
    allowedDevOrigins: ["*.cloudworkstations.dev"],
  }
};

export default nextConfig;
