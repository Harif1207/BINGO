const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Konfigurasi untuk akses network yang lebih baik
config.server = {
  ...config.server,
  // Mengizinkan akses dari semua network interface
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      // Allow CORS untuk development
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      return middleware(req, res, next);
    };
  },
};

// Konfigurasi resolver untuk menghindari masalah dengan module resolution
config.resolver = {
  ...config.resolver,
  sourceExts: [...(config.resolver?.sourceExts || []), 'mjs', 'cjs'],
};

module.exports = withNativeWind(config, { input: './global.css' });
