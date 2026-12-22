import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rename, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { describe, fileAction } from '../files.js'

async function fixture(t) {
  const base = await mkdtemp(path.join(tmpdir(), 'dsh-desk-'))
  t.after(() => rm(base, { recursive: true, force: true }))
  const a = path.join(base, 'src')
  const b = path.join(base, 'src-other')
  const file = path.join(base, 'settings', 'demo.v1.code-workspace')
  await mkdir(a)
  await mkdir(b)
  await mkdir(path.dirname(file))
  await writeFile(
    file,
    `\uFEFF{ // folders are relative to this file
    "folders": [
      { "path": "../src", "name": "前端" },
      { "path": "../missing" },
      { "path": ${JSON.stringify(b)} },
    ],
  }`,
  )
  const workspace = await describe(file)
  const act = (op, name, extra) => fileAction(workspace, { op, root: 0, path: name, ...extra })
  return { base, a, b, file, workspace, act }
}

test('describe resolves local JSONC folders in order and reports missing roots', async (t) => {
  const { base, a, b, file, workspace, act } = await fixture(t)
  assert.equal(workspace.file, file)
  assert.equal(workspace.name, 'demo.v1')
  assert.deepEqual(workspace.folders, [
    { name: '前端', path: a, exists: true },
    { name: 'missing', path: path.join(base, 'missing'), exists: false },
    { name: 'src-other', path: b, exists: true },
  ])
  assert.ok(workspace.revision)
  assert.equal((await describe(file)).revision, workspace.revision)
  for (const root of [1, -1, '0', 0.5, 3]) await assert.rejects(act('list', '', { root }))
  await writeFile(file, '{"folders": []}')
  assert.notEqual((await describe(file)).revision, workspace.revision)
  for (const invalid of ['{}', '{', '{"folders":[{"path":"\\u0000"}]}']) {
    await writeFile(file, invalid)
    await assert.rejects(describe(file))
  }
  await assert.rejects(describe(path.join(base, 'settings.json')), /code-workspace/)
})

test('list sorts directories first and search matches filenames across existing roots', async (t) => {
  const { a, b, act } = await fixture(t)
  await mkdir(path.join(a, 'nested'))
  await mkdir(path.join(b, 'node_modules'))
  await writeFile(path.join(a, 'a.txt'), 'needle')
  await writeFile(path.join(a, 'nested', 'Needle.txt'), '')
  await writeFile(path.join(b, 'needle.js'), '')
  await writeFile(path.join(b, 'node_modules', 'needle.js'), '')
  assert.deepEqual(await act('list'), {
    entries: [
      { root: 0, path: 'nested', name: 'nested', dir: true },
      { root: 0, path: 'a.txt', name: 'a.txt', dir: false },
    ],
    truncated: false,
  })
  const nested = { root: 0, path: 'nested/Needle.txt', name: 'Needle.txt', dir: false }
  assert.deepEqual(await act('list', 'nested'), { entries: [nested], truncated: false })
  assert.deepEqual(await act('search', '', { query: 'NEEDLE' }), {
    entries: [nested, { root: 2, path: 'needle.js', name: 'needle.js', dir: false }],
    truncated: false,
  })
  assert.deepEqual(await act('search', '', { query: '  ' }), { entries: [], truncated: false })
  await assert.rejects(act('remove', 'a.txt'))
})

test('list and search stop at bounded result sizes', async (t) => {
  const { a, act } = await fixture(t)
  for (let i = 0; i < 1024; i += 32) {
    await Promise.all(Array.from({ length: 32 }, (_, j) => writeFile(path.join(a, `${i + j}.txt`), '')))
  }
  for (const [op, count] of [
    ['list', 1000],
    ['search', 200],
  ]) {
    const { entries, truncated } = await act(op, '', { query: '.txt' })
    assert.equal(entries.length, count)
    assert.equal(truncated, true)
  }
})

test('rejects traversal, absolute paths, NUL and symlinks crossing roots', async (t) => {
  const { a, b, act } = await fixture(t)
  const outside = path.join(b, 'secret')
  await writeFile(outside, 'private')
  await symlink(outside, path.join(a, 'link'))
  await symlink(b, path.join(a, 'other'), 'dir')
  for (const name of [
    outside,
    '../src-other/secret',
    'd/../../secret',
    'a\0b',
    'C:\\root',
    'link',
    'other/secret',
  ]) {
    await assert.rejects(act('list', name), /路径/)
  }
  await assert.rejects(act('list', 'other'), /路径/)
  assert.deepEqual((await act('list')).entries, [])
  assert.equal(await readFile(outside, 'utf8'), 'private')
})

test('a redirected root cannot change an already loaded workspace', async (t) => {
  const { a, b, act, file, workspace } = await fixture(t)
  await writeFile(path.join(b, 'secret'), 'private')
  await rename(a, `${a}-original`)
  await symlink(b, a, 'dir')
  await assert.rejects(act('list'), /路径/)
  assert.notEqual((await describe(file)).revision, workspace.revision)
})

test('refuses binary, malformed and oversized workspace files', async (t) => {
  const { file } = await fixture(t)
  for (const data of ['x\0', Buffer.from([0xff]), 'a'.repeat(2 ** 21 + 1)]) {
    await writeFile(file, data)
    await assert.rejects(describe(file), /二进制|UTF-8|MiB/)
  }
})
