//@ts-check

const { composePlugins, withNx } = require('@nx/next');

/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
  // Use this to set Nx-specific options
  // See: https://nx.dev/recipes/next/next-config-setup
  nx: {},
  webpack: (config, options) => {
    const { isServer, webpack } = options;
    
    // Only apply Module Federation on client-side
    if (!isServer) {
      try {
        // Use the standard webpack ModuleFederationPlugin to avoid CachedSource issues
        const ModuleFederationPlugin = webpack.container.ModuleFederationPlugin;
        
        if (!ModuleFederationPlugin) {
          throw new Error('ModuleFederationPlugin not available. Make sure webpack is properly configured.');
        }
        
        config.plugins.push(
          new ModuleFederationPlugin({
            name: 'cards',
            filename: 'static/chunks/remoteEntry.js',
            exposes: {
              './form': './features/form',
            },
            shared: {
              react: {
                singleton: true,
                requiredVersion: false,
                eager: false, // Let host provide React
              },
              'react-dom': {
                singleton: true,
                requiredVersion: false,
                eager: false, // Let host provide ReactDOM
              },
            },
            // Ensure the container is exposed on window
            library: {
              type: 'var',
              name: 'cards',
            },
          })
        );
        
        // Set publicPath for Module Federation
        if (!config.output) {
          config.output = {};
        }
        config.output.publicPath = options.dev ? 'http://localhost:3000/_next/' : 'auto';
      } catch (error) {
        console.error('Error setting up Module Federation:', error);
        throw error;
      }
    }
    
    return config;
  },
  async rewrites() {
    return [
      {
        source: '/remoteEntry.js',
        destination: '/api/remoteEntry',
      },
    ];
  },
};

const plugins = [
  // Add more Next.js plugins to this list if needed.
  withNx,
];

module.exports = composePlugins(...plugins)(nextConfig);
