const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Keep Expo's SDK-specific cache format, but persist it outside the OS temp folder.
const ExpoFileStore = config.cacheStores[0].constructor;
config.cacheStores = [new ExpoFileStore({
  root: path.join(__dirname, '.expo', 'metro-cache'),
})];
config.resolver.blockList = [
  ...config.resolver.blockList,
  /[/\\]\.expo[/\\]metro-cache[/\\].*/,
];

module.exports = config;
