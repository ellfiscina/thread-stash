import type { NextConfig } from 'next';

const config: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
        search: '',
      },
    ],
  },
  sassOptions: {
    // Bootstrap 5.3 still uses @import and global Sass functions internally;
    // hide deprecation warnings that come from dependencies, not our code.
    quietDeps: true,
  },
};

export default config;
