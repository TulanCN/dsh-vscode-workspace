import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import test from 'node:test'
import { DeskRunner } from '../runner.js'

async function until(check) {
  for (let n = 0; n < 200; n++) {
    if (check()) return
    await delay(40)
  }
  assert.fail(`Demo timed out waiting for ${check}`)
}

test('demo starts both roots, accepts ping and stops the group', async (t) => {
  const file = fileURLToPath(new URL('../examples/demo.code-workspace', import.meta.url))
  const runner = new DeskRunner()
  t.after(() => runner.dispose())
  const { items, warnings, revision } = await runner.catalog(file)
  assert.deepEqual(warnings, [])
  assert.equal(items.length, 4)
  assert(items.every((item) => item.runnable))
  const id = (name) => items.find((item) => item.name === name).id
  const address = () => runner.log(file, id('Web preview')).match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0]
  await runner.action(file, { op: 'start', id: id('Full stack'), revision })
  await until(() => address() && runner.log(file, id('API console')).includes('Ready'))
  const page = await fetch(address(), { signal: AbortSignal.timeout(3000) })
  assert.match(await page.text(), /Web preview is running/)
  await runner.action(file, { op: 'input', id: id('API console'), text: 'ping\n' })
  await until(() => runner.log(file, id('API console')).includes('pong'))
  await runner.action(file, { op: 'stop', id: id('Full stack') })
  assert.equal(runner.status(file).filter((row) => row.status === 'stopped').length, 2)
})
