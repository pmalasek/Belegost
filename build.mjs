import { build } from 'esbuild'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'

async function bundle() {
  const { outputFiles } = await build({
    entryPoints: ['src/main.tsx'], bundle: true, minify: true,
    outfile: 'game.js', write: false, charset: 'utf8'
  })
  const file = suffix => outputFiles.find(f => f.path.endsWith(suffix)).text
  return `<!DOCTYPE html>
<html lang="cs"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Belegost • Noční směna</title>
<style>${file('.css')}</style></head>
<body><div id="root"></div><script>${file('.js').replaceAll('</script', '<\\/script')}</script></body></html>`
}
if (process.argv.includes('--serve')) {
  createServer(async (_, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    try { res.end(await bundle()) } catch (e) { res.statusCode = 500; res.end(String(e)) }
  }).listen(5173, '127.0.0.1', () => console.log('http://127.0.0.1:5173'))
} else {
  await mkdir('dist', {recursive:true})
  await writeFile('dist/index.html', await bundle())
}
