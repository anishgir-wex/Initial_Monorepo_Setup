/**
 * Module Federation Configuration for Angular
 * This exposes Angular components for use in Next.js
 */

const ModuleFederationPlugin = require('@module-federation/enhanced').ModuleFederationPlugin;

module.exports = {
  name: 'angular-ui',
  filename: 'remoteEntry.js',
  exposes: {
    './angular-elements': './src/angular-elements.ts',
  },
  shared: {
    '@angular/core': {
      singleton: true,
      strictVersion: false,
      requiredVersion: 'auto',
    },
    '@angular/common': {
      singleton: true,
      strictVersion: false,
      requiredVersion: 'auto',
    },
    '@angular/platform-browser': {
      singleton: true,
      strictVersion: false,
      requiredVersion: 'auto',
    },
    '@angular/elements': {
      singleton: true,
      strictVersion: false,
      requiredVersion: 'auto',
    },
  },
};

