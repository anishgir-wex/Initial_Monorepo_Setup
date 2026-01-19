module.exports = {
  name: 'cards',
  filename: 'remoteEntry.js',
  exposes: {
    './form': './features/form',
  },
  shared: {
    react: {
      singleton: true,
      requiredVersion: false,
      eager: true,
    },
    'react-dom': {
      singleton: true,
      requiredVersion: false,
      eager: true,
    },
  },
};

