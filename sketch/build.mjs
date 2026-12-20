import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'

async function bundle(entry) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    minify: true,
    target: ['safari16', 'chrome110'],
    loader: { '.woff2': 'dataurl', '.wav': 'dataurl', '.ttf': 'dataurl' },
  })
  return result.outputFiles[0].text
}
const css = await bundle('src/style.css')
const js = await bundle('src/main.js')
const credits = ['inter-license.txt']
  .map((f) => readFileSync('src/' + f, 'utf8'))
  .join('\n')
  .replaceAll('--', '–')
writeFileSync(
  'index.html',
  [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<title>Sketch · Violet</title><link rel="icon" href="data:,"><style>',
    css,
    '</style></head><body data-app="sketch"><div id="app"></div>',
    '<script>',
    js.replace(/<\/script/gi, '<\\/script'),
    '</script><!--\n',
    credits,
    '--></body></html>\n',
  ].join(''),
)
