const { withProjectBuildGradle } = require('expo/config-plugins');

/**
 * Expo Config Plugin to enforce rootProject.ext.ndkVersion across all Android subprojects/modules.
 * Prevents subprojects (such as expo-updates) from falling back to AGP's default older NDK version.
 */
const withNdkEnforcement = (config) => {
  return withProjectBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language === 'groovy') {
      let contents = modConfig.modResults.contents;
      const snippet = `
subprojects { subproject ->
  if (subproject != rootProject) {
    subproject.pluginManager.withPlugin('com.android.library') {
      subproject.android {
        if (rootProject.ext.has("ndkVersion")) {
          ndkVersion rootProject.ext.ndkVersion
        }
      }
    }
  }
}
`;
      if (!contents.includes('subproject.pluginManager.withPlugin')) {
        modConfig.modResults.contents = contents.trim() + '\n' + snippet;
      }
    }
    return modConfig;
  });
};

module.exports = withNdkEnforcement;
