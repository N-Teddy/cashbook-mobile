const fs = require('fs');
const path = require('path');

/**
 * Patches expo-updates android/build.gradle to inherit rootProject.ext.ndkVersion
 * preventing AGP from attempting to download older/incompatible NDK versions.
 */
function patchExpoUpdatesBuildGradle(filePath) {
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('ndkVersion rootProject.ext.ndkVersion')) return;

  const target = 'android {';
  const replacement = `android {
  if (rootProject.ext.has("ndkVersion")) {
    ndkVersion rootProject.ext.ndkVersion
  }`;

  if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`[patch-expo-updates-ndk] Successfully patched ${filePath}`);
  }
}

function findAndPatch(dir) {
  if (!fs.existsSync(dir)) return;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'expo-updates') {
          patchExpoUpdatesBuildGradle(path.join(fullPath, 'android', 'build.gradle'));
        } else if (entry.name.startsWith('expo-updates@')) {
          const nested = path.join(fullPath, 'node_modules', 'expo-updates', 'android', 'build.gradle');
          if (fs.existsSync(nested)) {
            patchExpoUpdatesBuildGradle(nested);
          } else {
            patchExpoUpdatesBuildGradle(path.join(fullPath, 'android', 'build.gradle'));
          }
        } else if (
          entry.name === '.pnpm' ||
          entry.name === 'node_modules' ||
          entry.name.startsWith('@expo')
        ) {
          findAndPatch(fullPath);
        }
      }
    }
  } catch (_err) {
    // ignore
  }
}

findAndPatch(path.join(__dirname, '..', 'node_modules'));
