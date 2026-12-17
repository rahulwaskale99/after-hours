const fs = require('node:fs'),
  esbuild = require('esbuild');
const read = (name) => fs.readFileSync(name, 'utf8');
let js = read('world.js') + '\n' + read('extras.js') + '\n' + read('exports.js') + '\n' + read('ui.js');

const code = esbuild.buildSync({
  stdin: { contents: js, resolveDir: process.cwd(), loader: 'js' },
  bundle: true,
  write: false,
  format: 'iife',
  legalComments: 'none',
  minify: true,
  target: 'es2020',
}).outputFiles[0].text;
const layout = read('index.src');
const out = layout
  .replace('/*STYLES*/', () => read('style.css'))
  .replace(
    '<!--SCRIPT-->',
    () =>
      '<script>\n/*! three.js\n' +
      read('node_modules/three/LICENSE') +
      '\ngifenc\n' +
      read('node_modules/gifenc/LICENSE.md') +
      '*/\n' +
      code.replaceAll('</script', '<\\/script') +
      '\n</script>',
  );
fs.writeFileSync('index.html', out);
