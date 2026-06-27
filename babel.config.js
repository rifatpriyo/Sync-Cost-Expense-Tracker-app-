module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo (SDK 56) automatically appends `react-native-worklets/plugin`
    // (the Reanimated 4 babel plugin) as the LAST plugin when the package is installed,
    // so we must NOT add it manually here or it will be registered twice.
    presets: ['babel-preset-expo'],
  };
};
