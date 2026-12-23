import type { NextConfig } from 'next';

const config: NextConfig = {
  // Stop `next dev` from writing a managed AGENTS.md into the repo.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  async redirects() {
    return [
      {
        source: '/fabric-calculator',
        destination: '/calculators',
        permanent: true,
      },
      {
        source: '/floss-calculator',
        destination: '/calculators',
        permanent: true,
      },
    ];
  },
  sassOptions: {
    // Bootstrap 5.3 still uses @import and global Sass functions internally;
    // hide deprecation warnings that come from dependencies, not our code.
    quietDeps: true,
  },
};

export default config;
