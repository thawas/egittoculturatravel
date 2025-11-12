
const nextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'egittoculturatravel.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'hawasdesign.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'Hawas-p.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
