const fs = require('node:fs')
const read = (file) => fs.readFileSync(file, 'utf8')
const styles = ['style', 'runs', 'explorer'].map((name) => read(name + '.css')).join('\n')
// DSH injects React via the module loader. Keep the client free of runtime dependencies.
const source = read('client.jsx')
  .replace(/\/\*STYLE\*\/\s*null/, () => JSON.stringify(styles))
  .replace('/* COMPONENTS */', () => ['runs', 'explorer'].map((name) => read(name + '.jsx')).join('\n'))
const result = require('esbuild').transformSync(source, { loader: 'jsx', target: 'es2022', charset: 'utf8' })
fs.writeFileSync('client.js', result.code)
