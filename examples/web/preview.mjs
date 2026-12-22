import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const page = await readFile(new URL('index.html', import.meta.url))
const server = createServer((request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  response.end(page)
})
server.listen(0, '127.0.0.1', () => {
  console.log(`Preview ready at http://127.0.0.1:${server.address().port}/`)
})
