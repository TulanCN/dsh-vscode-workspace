import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createDesk } from '../index.js'

test('only an authenticated owner can open a workspace and use a current file handle', async (t) => {
  const tmp = await mkdtemp(path.join(tmpdir(), 'desk-host-'))
  const root = path.join(tmp, 'project'),
    file = path.join(tmp, 'example.code-workspace')
  const desk = createDesk({ list: () => [{ path: root }] })
  t.after(async () => {
    await desk.dispose()
    await rm(tmp, { recursive: true, force: true })
  })
  await mkdir(root)
  await writeFile(path.join(root, 'one'), 'hello')
  await writeFile(file, JSON.stringify({ folders: [{ path: 'project' }] }))
  const rpc = (op, data, kind = 'owner') =>
    desk.rpc('tulancn-vscode-workspace/' + op, data, null, { principal: { kind } })
  assert.equal((await rpc('open', { file }, 'remote')).ok, false)
  assert.equal((await rpc('discover', {})).value.paths[0], file)
  const ws = (await rpc('open', { file })).value
  assert.equal((await rpc('list', { file: ws.file, root: 0 })).ok, false)
  const data = { ...ws, folders: [{ path: '/', exists: true }], root: 0, path: 'one' }
  assert.deepEqual(
    (await rpc('list', { ...data, path: '' })).value.entries.map((x) => x.name),
    ['one'],
  )
  for (const op of ['read', 'save']) assert.equal((await rpc(op, data)).ok, false)
  assert.equal((await rpc('catalog', ws)).value.items.length, 0)
  await writeFile(file, JSON.stringify({ folders: [{ path: '.' }] }))
  assert.equal((await rpc('list', { ...data, path: '' })).ok, false)
  assert.equal((await rpc('stopAll', data)).ok, true)
})
