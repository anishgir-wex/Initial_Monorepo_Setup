const ModuleFederationPlugin = require('@module-federation/enhanced').ModuleFederationPlugin;
const mfConfig = require('./module-federation.config.js');

module.exports = (config, options) => {
  // Only apply Module Federation in browser builds
  if (options.target === 'web' || !options.target) {
    // Remove any existing ModuleFederationPlugin
    config.plugins = config.plugins.filter(
      (plugin) => plugin.constructor.name !== 'ModuleFederationPlugin'
    );

    // Add Module Federation plugin
    config.plugins.push(
      new ModuleFederationPlugin({
        ...mfConfig,
        // Ensure output path is correct
        publicPath: 'auto',
      })
    );
  }

  return config;
};

