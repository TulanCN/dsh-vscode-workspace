import { createInterface } from 'node:readline'

console.log('Ready. Send ping or any line of text.')
for await (const line of createInterface({ input: process.stdin })) {
  console.log(line === 'ping' ? 'pong' : `Received ${line.length} characters`)
}
