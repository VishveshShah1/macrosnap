// Metro config, customised for the web build.
//
// expo-sqlite runs on the web through a WebAssembly build of SQLite, so Metro has
// to treat .wasm files as assets. It also needs SharedArrayBuffer, which browsers
// only expose to cross-origin-isolated pages — hence the two headers below on the
// dev server. Production gets the same headers from public/_headers.
//
// require-corp rather than credentialless: Safari does not support credentialless,
// and iOS is the whole reason the web build exists.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('wasm');

config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  return middleware(req, res, next);
};

module.exports = config;
