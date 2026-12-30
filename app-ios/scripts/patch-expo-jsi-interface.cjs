// Expo 57.1.1's interface sanitizer recognizes Swift's old __ObjC. spelling.
// Xcode 27 can emit __ObjC:: instead. Apply the same upstream block removal
// to either spelling; no runtime source or encryption behavior is changed.
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(path.dirname(require.resolve('expo-modules-jsi/package.json')), 'apple/scripts/build-xcframework.sh');
const source = fs.readFileSync(file, 'utf8');
const oldPattern = String.raw`/^extension __ObjC\./`;
const newPattern = '/^extension __ObjC[.:]/';
if (source.includes(oldPattern)) fs.writeFileSync(file, source.replace(oldPattern, newPattern));
else if (!source.includes(newPattern)) throw new Error('Expo JSI sanitizer changed; review the Xcode compatibility patch.');
