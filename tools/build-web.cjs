// Keep the downloadable HTML self-contained while keeping feature sources editable.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const target = path.join(root, 'index.html');
const art = fs.readFileSync(path.join(root, 'assets/hello-kitty-horror.png')).toString('base64');
const source = `window.CRIMSON_KITTY_ART="data:image/png;base64,${art}";\n` +
  ['camera-tracking.js', 'hell-face.js', 'kitty-face.js'].map(name => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n')).join('\n');
const block = `<!-- CRIMSON_FEATURE_MODULES_START -->\n<script>\n${source}\n</script>\n<!-- CRIMSON_FEATURE_MODULES_END -->`;
const html = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
const marker = /<!-- CRIMSON_FEATURE_MODULES_START -->[\s\S]*?<!-- CRIMSON_FEATURE_MODULES_END -->|<!-- CRIMSON_FEATURE_MODULES -->/;
if (!marker.test(html)) throw new Error('Feature insertion marker is missing');
fs.writeFileSync(target, html.replace(marker, () => block));
