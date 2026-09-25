#!/usr/bin/env node

/**
 * Cashbook Mobile Release Script
 *
 * Prompts for release type (patch, minor, major, or custom),
 * updates package.json and app.json, creates a git commit and tag,
 * and pushes branch + tag to GitHub to trigger native release builds.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

const rootDir = path.resolve(__dirname, '..');
const packageJsonPath = path.join(rootDir, 'package.json');
const appJsonPath = path.join(rootDir, 'app.json');

function runCommand(command, options = {}) {
  try {
    return execSync(command, {
      cwd: rootDir,
      stdio: options.silent ? 'pipe' : 'inherit',
      encoding: 'utf8',
      ...options,
    });
  } catch (error) {
    if (!options.ignoreError) {
      console.error(`\n❌ Command failed: ${command}`);
      if (error.message) console.error(error.message);
      process.exit(1);
    }
    return null;
  }
}

function prompt(rl, questionText) {
  return new Promise((resolve) => {
    rl.question(questionText, (answer) => {
      resolve(answer.trim());
    });
  });
}

function parseSemver(version) {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)(.*)$/);
  if (!match) return null;
  return {
    major: parseInt(match[1], 10),
    minor: parseInt(match[2], 10),
    patch: parseInt(match[3], 10),
    suffix: match[4] || '',
  };
}

async function main() {
  console.log('\n======================================================');
  console.log('            🚀 Cashbook App Release Wizard             ');
  console.log('======================================================\n');

  // Verify git repository
  try {
    execSync('git rev-parse --is-inside-work-tree', { cwd: rootDir, stdio: 'pipe' });
  } catch {
    console.error('❌ Not inside a git repository.');
    process.exit(1);
  }

  const currentBranch = execSync('git rev-parse --abbrev-ref HEAD', {
    cwd: rootDir,
    encoding: 'utf8',
  }).trim();

  // Check working directory status
  const gitStatus = execSync('git status --porcelain', { cwd: rootDir, encoding: 'utf8' }).trim();
  if (gitStatus) {
    console.log('\x1b[33mℹ️  Note: You have other uncommitted/staged files.\x1b[0m');
    console.log('\x1b[33m   Only package.json and app.json will be committed for the release.\x1b[0m\n');
  }

  // Read package.json & app.json
  if (!fs.existsSync(packageJsonPath) || !fs.existsSync(appJsonPath)) {
    console.error('❌ Could not locate package.json or app.json in frontend root.');
    process.exit(1);
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));

  const currentVersion = packageJson.version || '0.0.0';
  const parsed = parseSemver(currentVersion);

  if (!parsed) {
    console.error(`❌ Current version "${currentVersion}" is not a valid Semantic Version (MAJOR.MINOR.PATCH).`);
    process.exit(1);
  }

  const patchVersion = `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
  const minorVersion = `${parsed.major}.${parsed.minor + 1}.0`;
  const majorVersion = `${parsed.major + 1}.0.0`;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let targetVersion = null;

  // Check if argument passed via CLI (e.g. pnpm release patch, pnpm release current, pnpm release 0.0.0)
  const arg = process.argv[2]?.toLowerCase();
  if (arg === '0' || arg === 'current') targetVersion = currentVersion;
  else if (arg === 'patch' || arg === '1') targetVersion = patchVersion;
  else if (arg === 'minor' || arg === '2') targetVersion = minorVersion;
  else if (arg === 'major' || arg === '3') targetVersion = majorVersion;
  else if (arg && parseSemver(arg)) targetVersion = arg;

  if (!targetVersion) {
    console.log(`Current Version: \x1b[36m${currentVersion}\x1b[0m (Branch: \x1b[33m${currentBranch}\x1b[0m)\n`);
    console.log('Select release type:');
    console.log(`  [0] current ->  \x1b[35m${currentVersion}\x1b[0m  (Release current version without incrementing)`);
    console.log(`  [1] patch   ->  \x1b[32m${patchVersion}\x1b[0m  (Small bug fixes, UI tweaks)`);
    console.log(`  [2] minor   ->  \x1b[32m${minorVersion}\x1b[0m  (New features, screens)`);
    console.log(`  [3] major   ->  \x1b[32m${majorVersion}\x1b[0m  (Major overhaul, breaking changes)`);
    console.log('  [4] custom  ->  (Enter specific version)');
    console.log('  [q] cancel\n');

    const choice = await prompt(rl, 'Enter choice [0-4 or q]: ');

    if (choice === '0' || choice.toLowerCase() === 'current') {
      targetVersion = currentVersion;
    } else if (choice === '1' || choice.toLowerCase() === 'patch') {
      targetVersion = patchVersion;
    } else if (choice === '2' || choice.toLowerCase() === 'minor') {
      targetVersion = minorVersion;
    } else if (choice === '3' || choice.toLowerCase() === 'major') {
      targetVersion = majorVersion;
    } else if (choice === '4' || choice.toLowerCase() === 'custom') {
      const customInput = await prompt(rl, 'Enter custom version (e.g. 1.2.3): ');
      if (!parseSemver(customInput)) {
        console.error('❌ Invalid semantic version.');
        rl.close();
        process.exit(1);
      }
      targetVersion = customInput;
    } else {
      console.log('Release cancelled.');
      rl.close();
      process.exit(0);
    }
  }

  // Check if git tag already exists
  const tagExists = execSync(`git tag -l "v${targetVersion}"`, {
    cwd: rootDir,
    encoding: 'utf8',
  }).trim();

  if (tagExists) {
    console.error(`\n❌ Git tag "v${targetVersion}" already exists. Please choose a different version or delete the tag first.`);
    rl.close();
    process.exit(1);
  }

  console.log(`\nPreparing release: \x1b[36m${currentVersion}\x1b[0m ➔ \x1b[32mv${targetVersion}\x1b[0m`);

  const confirm = await prompt(rl, `Proceed with release v${targetVersion} and push to GitHub? (Y/n): `);
  if (confirm.toLowerCase() === 'n' || confirm.toLowerCase() === 'no') {
    console.log('Release cancelled.');
    rl.close();
    process.exit(0);
  }

  rl.close();

  console.log('\n📝 1. Updating version in package.json and app.json...');
  packageJson.version = targetVersion;
  if (!appJson.expo) appJson.expo = {};
  appJson.expo.version = targetVersion;

  fs.writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8');
  fs.writeFileSync(appJsonPath, `${JSON.stringify(appJson, null, 2)}\n`, 'utf8');
  console.log(`   ✔ package.json -> ${targetVersion}`);
  console.log(`   ✔ app.json     -> ${targetVersion}`);

  console.log('\n📦 2. Staging and committing release files...');
  const hasChanges = execSync('git status --porcelain package.json app.json', { cwd: rootDir, encoding: 'utf8' }).trim();
  if (hasChanges) {
    runCommand('git add package.json app.json');
    runCommand(`git commit -m "chore(release): v${targetVersion}"`);
  } else {
    console.log('   ✔ Files are already at target version.');
  }

  console.log(`\n🏷️  3. Creating git tag v${targetVersion}...`);
  runCommand(`git tag -a "v${targetVersion}" -m "Release v${targetVersion}"`);

  console.log(`\n🚀 4. Pushing branch "${currentBranch}" and tag "v${targetVersion}" to GitHub...`);
  runCommand(`git push origin ${currentBranch}`);
  runCommand(`git push origin "v${targetVersion}"`);

  // If gh CLI is logged in, create the release immediately
  try {
    execSync('gh auth status', { cwd: rootDir, stdio: 'pipe' });
    console.log('\n🌐 5. Creating GitHub Release via GitHub CLI...');
    runCommand(`gh release create "v${targetVersion}" --title "Release v${targetVersion}" --generate-notes`);
    console.log('   ✔ GitHub Release created immediately!');
  } catch {
    // If gh CLI is not logged in, GitHub Actions creates it automatically upon tag push!
  }

  console.log('\n======================================================');
  console.log(`🎉 Successfully released and pushed v${targetVersion}!`);
  console.log('======================================================');
  console.log(`• Branch: ${currentBranch}`);
  console.log(`• Tag: v${targetVersion}`);
  console.log('• GitHub Actions native build workflow will automatically start.');
  console.log('• Track the build at: https://github.com/N-Teddy/cashbook-mobile/actions\n');
}

main().catch((err) => {
  console.error('\n❌ Unexpected error:', err);
  process.exit(1);
});
