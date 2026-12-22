// Variant-aware app config: app.json stays the base (and the version source for
// scripts/release.js); APP_VARIANT=development gives dev builds their own
// identity so they install side-by-side with release builds and never share data.
const appJson = require('./app.json');

const isDev = process.env.APP_VARIANT === 'development';

const expo = { ...appJson.expo };

if (isDev) {
  expo.name = 'CashBook Dev';
  expo.scheme = 'cashbook-dev';
  expo.android = { ...expo.android, package: 'com.nteddy.cashbook.dev' };
  expo.ios = { ...expo.ios, bundleIdentifier: 'com.nteddy.cashbook.dev' };
  expo.updates = {
    ...expo.updates,
    requestHeaders: { 'expo-channel-name': 'development' },
  };
}

module.exports = { expo };
