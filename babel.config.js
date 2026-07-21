module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        "babel-preset-expo",
        {
          jsxImportSource: "nativewind",
          // Zustand ESM uses import.meta; without this Expo web stays blank white
          unstable_transformImportMeta: true,
        },
      ],
      "nativewind/babel",
    ],
    plugins: [
      // reanimated plugin must be listed last
      "react-native-reanimated/plugin",
    ],
  };
};
