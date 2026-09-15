const fs = require('fs');
const path = require('path');

function patchFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('--no-sandbox')) return;
  const target = '[prebuiltBinaryPath ?? DEVTOOLS_BINARY_DOTSLASH_FILE]';
  const replacement =
    '[prebuiltBinaryPath ?? DEVTOOLS_BINARY_DOTSLASH_FILE, ...(process.platform === "linux" ? ["--no-sandbox"] : [])]';
  if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`[patch-devtools] Patched ${filePath}`);
  }
}

function findAndPatch(dir) {
  if (!fs.existsSync(dir)) return;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'debugger-shell') {
          patchFile(path.join(fullPath, 'dist', 'node', 'index.js'));
        } else if (
          entry.name === '.pnpm' ||
          entry.name === 'node_modules' ||
          entry.name.startsWith('@react-native')
        ) {
          findAndPatch(fullPath);
        }
      }
    }
  } catch {
    // ignore
  }
}

findAndPatch(path.join(__dirname, '..', 'node_modules'));
