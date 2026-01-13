const NextFederationPlugin = require('@module-federation/nextjs-mf');

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@org/ui-components'],
  // Set workspace root for Turbopack to find Next.js package
  turbopack: {
    root: '../../',
  },
  // Add CORS headers for Module Federation and cross-origin requests
  async headers() {
    return [
      {
        source: '/_next/static/chunks/remoteEntry.js',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*', // Allow all origins in development
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
        ],
      },
      {
        // Allow CORS for root path (for Angular to fetch HTML)
        source: '/',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, OPTIONS',
          },
        ],
      },
      {
        // Allow CORS for API routes
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type',
          },
        ],
      },
    ];
  },
  webpack: (config, options) => {
    const { isServer } = options;
    
    // Module Federation configuration
    config.plugins.push(
      new NextFederationPlugin({
        name: 'next-ui',
        filename: 'static/chunks/remoteEntry.js',
        exposes: {
          './react-elements': './src/react-elements.ts',
        },
        remotes: {
          'angular-ui': isServer
            ? 'angular-ui@http://localhost:4200/remoteEntry.js'
            : 'angular-ui@http://localhost:4200/remoteEntry.js',
        },
        shared: {
          react: {
            singleton: true,
            requiredVersion: false,
          },
          'react-dom': {
            singleton: true,
            requiredVersion: false,
          },
        },
      })
    );

    return config;
  },
};

module.exports = nextConfig;
