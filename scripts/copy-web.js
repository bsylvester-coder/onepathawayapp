// Copies the latest One Path Away page into www/ for the iPhone app,
// and adds the small MIDI bridge so Discovery Mode can hear USB and Bluetooth keyboards.
// The page on main is never changed: the bridge is added only to the app's copy.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'index.html');
const outDir = path.join(root, 'www');
const bridgeName = 'capacitor-midi-bridge.js';
const bridgeSrc = path.join(root, 'web-bridge', bridgeName);
const tag = '<script src="' + bridgeName + '"></script>';

if (!fs.existsSync(src)) {
  console.error('Could not find index.html next to package.json. Run "npm run update-web" to pull it from main.');
  process.exit(1);
}

let html = fs.readFileSync(src, 'utf8');
if (!html.includes(tag)) {
  if (html.includes('</head>')) html = html.replace('</head>', tag + '\n</head>');
  else html = tag + '\n' + html;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
fs.copyFileSync(bridgeSrc, path.join(outDir, bridgeName));

// Copy any other files the page may use later (images, icons), but not project files.
const skip = new Set(['index.html', 'www', 'ios', 'android', 'README-ANDROID.md', 'node_modules', 'plugins', 'scripts', 'web-bridge', '.git',
  'package.json', 'package-lock.json', 'capacitor.config.json', 'netlify.toml', '.gitignore', 'README-IOS.md']);
for (const name of fs.readdirSync(root)) {
  if (skip.has(name) || name.startsWith('.')) continue;
  const from = path.join(root, name);
  fs.cpSync(from, path.join(outDir, name), { recursive: true });
}

console.log('Copied index.html into www/ with the MIDI bridge added.');
