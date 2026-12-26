// What someone who builds MacroSnap from GitHub gets (2026-12-26: publik's guide built a commit without the app token,
// and Android Studio's Run built an app with no JavaScript in it).
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// Every build signs in to publik with the public app token, so .env has to be in the repo with that token and nothing else.
assert.equal(execFileSync('git', ['ls-files', '.env'], { cwd: root, encoding: 'utf8' }).trim(), '.env', '.env is committed');
const lines = read('.env').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
assert.equal(lines.length, 1, '.env holds one value: never add a key to it');
assert.match(lines[0], /^EXPO_PUBLIC_PUBLIK_APP_TOKEN=pat_[A-Za-z0-9_-]{20,}$/);

// The version publik is told is the version of the app.
const version = JSON.parse(read('app.json')).expo.version;
assert.equal(JSON.parse(read('package.json')).version, version);
assert.equal(read('src/publik/publik.ts').match(/APP_VERSION = "([^"]+)"/)[1], version);

// Run in Android Studio: the app carries its own code. Checked against the project file this Expo version generates.
assert.ok(JSON.parse(read('app.json')).expo.plugins.includes('./plugins/withStandaloneBuilds'));
const { standalone } = require(path.join(root, 'plugins', 'withStandaloneBuilds.js'));
const template = execFileSync('tar', ['-xOzf', 'node_modules/expo/template.tgz', 'package/android/app/build.gradle'], { cwd: root, encoding: 'utf8' });
const built = standalone(template);
assert.match(built, /^ {4}debuggableVariants = \[\]$/m);
assert.match(built, /^ {8}release \{\n {12}setDefault\(true\)$/m);
assert.equal(standalone(built), built);
assert.throws(() => standalone('android {}'), /no place for/);

console.log('publik build: token, version and Android Studio settings ok');
