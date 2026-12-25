// Chép three.js và phông chữ từ node_modules vào vendor/. Chỉ cần chạy lại khi muốn nâng phiên bản: npm install rồi node tools/vendor.mjs
import { build } from 'esbuild';
import { copyFileSync, writeFileSync, readFileSync } from 'node:fs';
const note = `/* three.js ${JSON.parse(readFileSync('node_modules/three/package.json')).version}, giấy phép MIT, https://threejs.org */`;
await build({
  stdin: { contents: "export * from 'three';", resolveDir: '.' },
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'vendor/three.js',
  banner: { js: note },
  legalComments: 'none',
});
for (const [from, to] of [
  ['utils/BufferGeometryUtils', 'BufferGeometryUtils'],
  ['controls/OrbitControls', 'OrbitControls'],
])
  await build({
    entryPoints: [`node_modules/three/examples/jsm/${from}.js`],
    bundle: true,
    external: ['three'],
    minify: true,
    format: 'esm',
    target: 'es2022',
    outfile: `vendor/${to}.js`,
    banner: { js: note },
    legalComments: 'none',
  });
copyFileSync('node_modules/three/LICENSE', 'vendor/three.LICENSE.txt');
const css = [];
const VI =
    'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
  LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215';
for (const [name, pkg, wt] of [
  ['Bungee', 'bungee', 400],
  ['Be Vietnam Pro', 'be-vietnam-pro', 400],
  ['Be Vietnam Pro', 'be-vietnam-pro', 600],
  ['Be Vietnam Pro', 'be-vietnam-pro', 800],
])
  for (const [sub, u] of [
    ['vietnamese', VI],
    ['latin', LA],
  ]) {
    const f = `${pkg}-${sub}-${wt}-normal.woff2`;
    copyFileSync(`node_modules/@fontsource/${pkg}/files/${f}`, `vendor/fonts/${f}`);
    css.push(
      `@font-face { font-family: "${name}"; font-weight: ${wt}; font-display: swap; src: url("${f}") format("woff2"); unicode-range: ${u}; }`,
    );
  }
for (const p of ['bungee', 'be-vietnam-pro'])
  copyFileSync(`node_modules/@fontsource/${p}/LICENSE`, `vendor/fonts/${p}.LICENSE.txt`);
writeFileSync('vendor/fonts/fonts.css', '/* Bungee và Be Vietnam Pro, giấy phép OFL */\n' + css.join('\n') + '\n');
