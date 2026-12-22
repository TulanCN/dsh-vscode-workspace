import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { randomUUID } from 'node:crypto'
import { homedir } from 'node:os'
import { readdir, realpath } from 'node:fs/promises'
import path from 'node:path'
import { describe, fileAction } from './files.js'
import { DeskRunner } from './runner.js'

export const inject = ['connection', 'workspaceRegistry']
const prefix = 'tulancn-vscode-workspace/'
const controls = ['start', 'restart', 'stop', 'stopAll', 'input']
const active = (row) => ['preparing', 'running', 'stopping'].includes(row.status)

async function pick() {
  if (process.platform !== 'darwin') throw Error('请粘贴工作区文件的完整路径。')
  const script = `try
    set projectFile to choose file with prompt "选择 .code-workspace 工作区文件"
    return POSIX path of projectFile
  on error number -128
    return ""
  end try`
  const { stdout } = await promisify(execFile)('/usr/bin/osascript', ['-e', script], { timeout: 120000 })
  return stdout.trimEnd()
}

// Only inspect the immediate workspace directories and their parents. Never crawl a home directory.
async function nearby(registry) {
  const dirs = new Set()
  for (const record of await registry.list()) {
    const cwd = record.path || record.cwd
    if (!cwd || !path.isAbsolute(cwd)) continue
    dirs.add(cwd)
    dirs.add(path.dirname(cwd))
  }
  const found = new Set()
  for (const dir of [...dirs].slice(0, 48)) {
    if (dir === homedir() || dir === path.parse(dir).root) continue
    for (const f of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
      if (f.isFile() && f.name.endsWith('.code-workspace')) found.add(path.join(dir, f.name))
    }
  }
  return [...found].slice(0, 60)
}

export function createDesk(registry, runner = new DeskRunner()) {
  const opened = new Map()
  async function dispatch(op, args = {}) {
    if (op === 'discover') return { pick: process.platform === 'darwin', paths: await nearby(registry) }
    if (op === 'pick') return { file: await pick() }
    if (op === 'open') {
      const input = String(args.file || '').replace(/^~\//, () => homedir() + '/')
      if (!path.isAbsolute(input) || !input.endsWith('.code-workspace'))
        throw Error('请填写 .code-workspace 文件的完整路径。')
      const file = await realpath(input)
      const ws = await describe(file)
      const previous = opened.get(file)
      const key = previous?.revision === ws.revision ? previous.key : randomUUID()
      opened.set(file, { ...ws, key })
      return { ...ws, key }
    }
    const ws = opened.get(args.file)
    if (!ws) throw Error('工作台已重新加载，请重新打开工作区。')
    const { file } = ws
    const status = () => runner.status(file)
    // Stop and read output even after the workspace has been moved or edited.
    if (op === 'status')
      return {
        runs: status(),
        log: args.id && status().some((x) => x.id === args.id) ? runner.log(file, args.id) : '',
      }
    if (!['stop', 'stopAll'].includes(op)) {
      if (!args.key || args.key !== ws.key || (await describe(file)).revision !== ws.revision)
        throw Error('工作区配置已改变，请刷新工作区。')
    }
    if (op === 'catalog') return runner.catalog(file)
    if (controls.includes(op)) {
      if (op === 'input' && (typeof args.text !== 'string' || args.text.length > 16384))
        throw Error('输入过长。')
      await runner.action(file, { op, id: args.id, revision: args.revision, text: args.text })
      return { runs: status() }
    }
    if (op === 'list' || op === 'search') return fileAction(ws, { ...args, op })
    throw Error('未知操作。')
  }
  return {
    async rpc(endpoint, payload, signal, peer) {
      try {
        if (peer?.principal?.kind !== 'owner' || !endpoint.startsWith(prefix))
          throw Error('仅 DSH 所有者可以操作本机工作区。')
        signal?.throwIfAborted()
        return { ok: true, value: await dispatch(endpoint.slice(prefix.length), payload) }
      } catch (e) {
        return { ok: false, error: { code: 'gateway/internal', message: e.message, details: {} } }
      }
    },
    dispose: () => runner.dispose(),
    summary: () =>
      [...opened.values()].map((ws) => ({
        workspace: ws.name,
        running: runner
          .status(ws.file)
          .filter(active)
          .map((row) => row.name),
      })),
  }
}

export function apply(ctx) {
  const desk = createDesk(ctx.workspaceRegistry)
  ctx.effect(() => () => desk.dispose(), 'tulancn-vscode-workspace: release process groups')
  ctx.connection.rpc.handle('/tulancn-vscode-workspace', desk.rpc)
}
