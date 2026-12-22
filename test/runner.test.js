import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { DeskRunner } from '../runner.js'

const launch = (name, script, extra) => ({ name, type: 'node', runtimeArgs: ['-e', script], ...extra })
const task = (label, script) => ({ label, type: 'process', command: 'node', args: ['-e', script] })
const service = name => launch(name, 'console.log(process.pid); process.stdin.pipe(process.stdout)')

async function until(check) {
  const deadline = Date.now() + 5000
  while (!check()) {
    if (Date.now() > deadline) assert.fail(`超时 ${check}`)
    await delay(20)
  }
}

async function fixture(t, configurations, { compounds = [], tasks = [], files = {} } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'desk-runner-'))
  const file = path.join(root, 'selected.code-workspace')
  const runner = new DeskRunner()
  t.after(async () => {
    await runner.dispose()
    assert.equal(path.dirname(root), path.resolve(tmpdir()))
    assert.match(path.basename(root), /^desk-runner-[\w-]+$/)
    await rm(root, { recursive: true, force: true })
  })
  const write = async (name, data) => {
    const target = path.join(root, name)
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, typeof data === 'string' ? data : JSON.stringify(data))
  }
  const document = { folders: [{ name: 'src', path: 'app dir' }], launch: { configurations, compounds }, tasks: { tasks } }
  await mkdir(path.join(root, 'app dir'))
  await write('selected.code-workspace', document)
  for (const [name, data] of Object.entries(files)) await write(name, data)
  const catalog = await runner.catalog(file)
  const get = name => catalog.items.find(x => x.name === name)
  const status = name => runner.status(file).find(x => x.id === get(name).id)
  const log = name => runner.log(file, get(name).id)
  const act = (op, name, extra = {}) => runner.action(file, { op, id: get(name)?.id, revision: catalog.revision, ...extra })
  const wait = (name, state) => until(() => status(name)?.status === state)
  return { runner, file, catalog, get, status, log, act, wait, write, document }
}

test('只解析所选工作区及声明目录，刷新版本校验在重启前生效', async t => {
  const local = 'app dir/.vscode/launch.json'
  const { catalog, runner, file, get, act, status, write, wait } = await fixture(t, [
    service('live'), launch('attach', '', { request: 'attach' }),
    { name: 'py', type: 'debugpy', python: '${workspaceFolder:src}/.venv/bin/python', module: 'test' },
    launch('bad', '', { cwd: '${workspaceFolder:unknown}' }),
  ], {
    compounds: [{ name: 'group', configurations: [{ folder: 'src', name: 'local' }] }],
    files: {
      [local]: '\ufeff{/*x*/ "configurations":[{"name":"local", "type":"node-terminal","command":"echo ok",},]}',
      '.vscode/launch.json': { configurations: [service('outside')] },
      'other.code-workspace': { launch: { configurations: [service('other')] } },
    },
  })
  assert.equal(catalog.items.length, 6)
  assert.equal(get('py').runnable, true)
  assert.equal(get('attach').runnable, false)
  assert.equal(get('bad').runnable, false)
  assert.deepEqual(get('group').members, [get('local').id])
  await assert.rejects(runner.catalog(path.dirname(file)), /code-workspace/)
  await assert.rejects(act('start', 'live', { revision: undefined }), /刷新/)
  await act('start', 'live')
  await wait('live', 'running')
  await write(local, { configurations: [] })
  await assert.rejects(act('restart', 'live'), /刷新/)
  assert.equal(status('live').status, 'running')
  await write('selected.code-workspace', 'invalid')
  await act('stop', 'live')
  assert.equal(status('live').status, 'stopped')
})

test('envFile 在宿主注入，覆盖顺序正确，输出跨块脱敏，不采纳前端传入的程序', async t => {
  const secret = 'private-value'
  const { act, wait, status, log, catalog } = await fixture(t, [launch('env', `
    if (process.env.VALUE !== 'private-value' || process.env.DUP !== 'override') process.exit(3)
    process.stdout.write(process.env.VALUE.slice(0, 6))
    setTimeout(() => { console.log(process.env.VALUE.slice(6)); console.error(process.env.DUP); console.log('ready 101') }, 80)
  `, { cwd: '${workspaceFolder:src}', envFile: '.env', env: { DUP: 'override', PYTHONUNBUFFERED: '1' } })], {
    files: { 'app dir/.env': `VALUE="${secret}"\nDUP=file\nPREFIX=priv\n` },
  })
  assert.doesNotMatch(JSON.stringify(catalog), /private-value|override|process.exit|\.env/)
  await act('start', 'env', { command: 'false', argv: ['false'], env: { DUP: 'wrong' } })
  await wait('env', 'exited')
  assert.equal(status('env').exitCode, 0)
  assert.match(log('env'), /ready 101/)
  assert.doesNotMatch(log('env'), /priv|ate-value|override/)
})

test('重复启动、stdin、日志上限、退出后正常重启', async t => {
  const { act, wait, status, log, runner, file } = await fixture(t, [
    launch('live', `console.log('x'.repeat(90000)); console.log(process.pid); process.stdin.pipe(process.stdout)`),
  ])
  await Promise.all([act('start', 'live'), act('start', 'live')])
  await until(() => /\d+\n$/.test(log('live')))
  assert.ok(log('live').length <= 65536)
  const old = log('live').trim().split('\n').at(-1)
  assert.equal(status('live').canInput, true)
  await act('input', 'live', { text: 'from stdin\n' })
  await until(() => log('live').includes('from stdin'))
  await act('restart', 'live')
  await until(() => /\d+\n$/.test(log('live')))
  assert.notEqual(log('live').trim().split('\n').at(-1), old)
  assert.equal(runner.status(file).length, 1)
  await act('stopAll')
  await wait('live', 'stopped')
  await assert.rejects(act('input', 'live', { text: 'no' }), /输入/)
})

test('组合共享前置任务，短脚本退出不联停，单项和组合重启、手动 stopAll', async t => {
  const { act, wait, get, status, log, runner, file } = await fixture(t, [
    { ...service('a'), preLaunchTask: 'prep' }, service('b'),
    { name: 'build', type: 'node-terminal', command: 'echo built' },
  ], {
    compounds: [{ name: 'all', configurations: ['a', 'b', 'build'], stopAll: true, preLaunchTask: 'prep' }],
    tasks: [task('prep', `require('fs').writeFileSync('once','ok',{flag:'wx'}); console.log('prepared')`)],
  })
  await act('start', 'all')
  await wait('build', 'exited')
  await until(() => [log('a'), log('b')].every(s => /\d+\n$/.test(s)))
  assert.equal(status('a').groupId, get('all').id)
  assert.equal(status('b').status, 'running')
  assert.equal(runner.status(file).length, 4)
  assert.match(log('a'), /prepared/)
  const previous = log('b')
  await act('restart', 'b')
  await until(() => /\d+\n$/.test(log('b')))
  assert.notEqual(log('b'), previous)
  assert.equal(status('a').status, 'running')
  await act('stop', 'b')
  assert.equal(status('a').status, 'stopped')
  assert.equal(status('build').status, 'exited')
  await act('restart', 'all')
  await wait('a', 'failed')
  assert.equal(status('prep').exitCode, 1)
  await wait('b', 'failed')
  assert.match(log('b'), /前置任务未成功/)
})

test('组合不接管独立服务，stopAll 为 false 时仅停止所选项', async t => {
  const { act, wait, status } = await fixture(t, ['a', 'b', 'c'].map(service), {
    compounds: [{ name: 'group', configurations: ['a', 'b', 'c'] }],
  })
  await act('start', 'a')
  await act('start', 'group')
  await wait('c', 'running')
  await act('stop', 'b')
  assert.equal(status('c').status, 'running')
  await act('restart', 'group')
  await wait('b', 'running')
  await act('stop', 'group')
  assert.equal(status('b').status, 'stopped')
  assert.equal(status('c').status, 'stopped')
  assert.equal(status('a').status, 'running')
  assert.equal(status('a').groupId, undefined)
})

test('前置任务可取消，失败或启动文件缺失不会启动主程序', async t => {
  const { act, wait, status, log } = await fixture(t, [
    { ...service('app'), preLaunchTask: 'block' },
    launch('broken', '', { runtimeExecutable: '/nonexistent/desk-test' }),
    launch('noenv', 'console.log("should not run")', { envFile: 'absent.env' }),
  ], { tasks: [task('block', 'console.log("waiting");setInterval(()=>{}, 1000)')] })
  await act('start', 'app')
  await until(() => log('app').includes('waiting'))
  assert.equal(status('app').status, 'preparing')
  await act('stop', 'app')
  assert.equal(status('block').status, 'stopped')
  assert.equal(status('app').status, 'stopped')
  await act('start', 'broken')
  await wait('broken', 'failed')
  await act('start', 'noenv')
  await wait('noenv', 'failed')
  assert.doesNotMatch(log('noenv'), /should not run/)
})

test('卸载回收忽略 SIGTERM 的孙进程，并禁止再次启动', async t => {
  const { act, runner, log } = await fixture(t, [launch('tree', `
    require('child_process').spawn(process.execPath, ['-e',
      'process.on("SIGTERM",()=>{});console.log(process.pid);setInterval(()=>{},1000)'], {stdio:'inherit'})
  `)])
  await act('start', 'tree')
  await until(() => /\d+\n/.test(log('tree')))
  const pid = Number(log('tree').trim())
  await runner.dispose()
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' })
  await assert.rejects(act('start', 'tree'), /关闭/)
})

test('相同配置名在不同工作区的启动、日志、停止相互独立', async t => {
  const { act, wait, runner, file, log, status, write, document } = await fixture(t, [service('same')])
  await write('another.code-workspace', document)
  const other = path.join(path.dirname(file), 'another.code-workspace')
  const { revision, items } = await runner.catalog(other)
  const id = items[0].id
  await act('start', 'same')
  await runner.action(other, { op: 'start', id, revision })
  await wait('same', 'running')
  await until(() => runner.log(other, id) && log('same'))
  assert.notEqual(runner.log(other, id), log('same'))
  await act('stopAll')
  assert.equal(status('same').status, 'stopped')
  assert.equal(runner.status(other)[0].status, 'running')
})

test('启动脚本自然退出后回收仍在运行的同组子进程', async t => {
  const { act, wait, log } = await fixture(t, [launch('wrapper', `
    const child = require('child_process').spawn(process.execPath, ['-e', 'setInterval(()=>{}, 1000)'], { stdio: 'inherit' })
    console.log(child.pid)
    child.unref()
  `)])
  await act('start', 'wrapper')
  await wait('wrapper', 'exited')
  const pid = Number(log('wrapper').trim())
  assert.ok(pid > 1)
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' })
})
