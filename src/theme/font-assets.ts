// Kept apart from fonts.ts so tests can import the helpers without loading binary assets.
// Each file is named after its family: Android then finds the copy packed in the app (app.json,
// expo-font) and the app starts without loading them; elsewhere they load here as before.
export const FONT_ASSETS = {
  'Jakarta-400': require('../../assets/fonts/Jakarta-400.ttf'),
  'Jakarta-500': require('../../assets/fonts/Jakarta-500.ttf'),
  'Jakarta-600': require('../../assets/fonts/Jakarta-600.ttf'),
  'Jakarta-700': require('../../assets/fonts/Jakarta-700.ttf'),
  'Jakarta-800': require('../../assets/fonts/Jakarta-800.ttf'),
};
