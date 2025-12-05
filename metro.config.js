/**
 * Metro bundler configuration
 * React Native's JavaScript bundler config
 */

const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  resolver: {
    assetExts: [
      ...defaultConfig.resolver.assetExts,
      'bin',
      'txt',
      'jpg',
      'png',
      'json',
    ],
    sourceExts: [
      ...defaultConfig.resolver.sourceExts,
      'ts',
      'tsx',
      'js',
      'jsx',
      'json',
    ],
  },
};

module.exports = mergeConfig(defaultConfig, config);

