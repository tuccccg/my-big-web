/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // For hackathon/demo delivery, allow production build to pass even if only lint warnings remain.
    ignoreDuringBuilds: true
  },
  webpack: (config, { isServer }) => {
    if (isServer && config.output) {
      config.output.chunkFilename = "[name].js";
    }

    return config;
  }
};

module.exports = nextConfig;
