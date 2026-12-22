import { spawn } from 'node:child_process'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { parseEnv } from 'node:util'
import { loadWorkspace, readSmallFile } from './core.js'

const LOG_LIMIT = 64 * 1024
const active = run => ['preparing', 'running', 'stopping'].includes(run?.status)
const canInput = run => run?.status === 'running' && !!run.child?.stdin.writable

// Keep the desktop host's credentials and Electron switches out of child processes.
function hostEnv() {
  const env = Object.create(null)
  for (const key of ['PATH', 'HOME', 'USER', 'LOGNAME', 'SHELL', 'LANG', 'LC_ALL', 'LC_CTYPE',
    'TMPDIR', 'TZ', 'TERM', 'SSH_AUTH_SOCK', 'JAVA_HOME', 'NVM_DIR', 'XDG_CONFIG_HOME']) {
    if (process.env[key] !== undefined) env[key] = process.env[key]
  }
  return env
}

function append(run, text) {
  run.log = (run.log + text).slice(-LOG_LIMIT)
  for (const parent of run.parents) append(parent, text)
}

// Keep a possible partial match private until the next chunk. Each pipe has its
// own decoder and pending suffix, even when stdout and stderr interleave.
function capture(stream, run, values) {
  let pending = ''
  const prefixes = Map.groupBy(values, value => value[0])
  function consume(chunk, final) {
    if (!prefixes.size) return append(run, chunk)
    const text = pending + chunk
    let safe = ''
    let start = 0
    let i = 0
    // Try the longest value first, even when a shorter one already matches.
    scan: while (i < text.length) {
      const candidates = prefixes.get(text[i])
      if (candidates) for (const value of candidates) {
        if (!final && i + value.length > text.length && value.startsWith(text.slice(i))) break scan
        if (text.startsWith(value, i)) {
          safe += text.slice(start, i) + '***'
          i += value.length
          start = i
          continue scan
        }
      }
      i++
    }
    pending = text.slice(i)
    append(run, safe + text.slice(start, i))
  }
  stream.setEncoding('utf8')
  stream.on('data', chunk => consume(chunk, false))
  stream.on('end', () => consume('', true))
  stream.on('error', () => append(run, '\n读取进程输出失败\n'))
}

function signalGroup(pid, signal) {
  try {
    process.kill(-pid, signal)
    return true
  } catch (error) {
    if (error.code === 'ESRCH') return false
    throw error
  }
}

// detached makes the child the leader of a separate POSIX process group. A
// shell can exit before its children, so the leader's exit alone isn't enough.
async function terminate(pid) {
  if (!pid || !signalGroup(pid, 'SIGTERM')) return
  for (let i = 0; i < 60; i++) {
    await delay(25)
    if (!signalGroup(pid, 0)) return
    if (i === 39) signalGroup(pid, 'SIGKILL')
  }
  throw new Error('进程组未退出')
}

async function execute(run, plan) {
  let fromFile = {}
  if (plan.envFile) {
    try {
      fromFile = parseEnv(await readSmallFile(plan.envFile))
    } catch {
      append(run, '无法读取或解析 envFile\n')
      return
    }
  }
  if (run.status === 'stopping') return
  const env = { ...plan.scope.env, ...fromFile, ...plan.env }
  for (const key of Object.keys(env)) if (env[key] === null) delete env[key]
  // Public numeric switches in launch.json would otherwise obscure every 0 or
  // 1 in a stack trace. Always mask every nonempty value loaded from envFile.
  const inline = Object.entries(plan.env)
    .filter(([key, value]) => !(/^(PORT|CELERY_WORKER|PYTHONUNBUFFERED)$/.test(key) && /^\d+$/.test(value)))
    .map(([, value]) => value)
  const values = [...new Set([...Object.values(fromFile), ...inline].filter(Boolean))]
    .sort((a, b) => b.length - a.length)
  const [command, ...args] = plan.argv
  const child = spawn(command, args, { cwd: plan.cwd, env, detached: true, stdio: 'pipe' })
  run.child = child
  child.stdin.on('error', () => child.stdin.destroy())
  capture(child.stdout, run, values)
  capture(child.stderr, run, values)
  child.once('spawn', () => {
    if (run.status !== 'stopping') run.status = 'running'
  })
  const closed = new Promise(resolve => child.once('close', resolve))
  const code = await new Promise(resolve => {
    child.once('exit', resolve)
    child.on('error', error => {
      append(run, `进程启动失败（${error.code ?? '未知错误'}）\n`)
      if (!child.pid) resolve(null)
    })
  })
  await (run.termination ??= terminate(child.pid))
  // A process that deliberately created its own session may still own a pipe.
  const timer = setTimeout(() => {
    child.stdout.destroy()
    child.stderr.destroy()
  }, 500)
  await closed
  clearTimeout(timer)
  if (typeof code === 'number') run.exitCode = code
}

async function stop(run) {
  if (!active(run)) return
  run.status = 'stopping'
  run.cancel.resolve()
  if (run.child) await (run.termination ??= terminate(run.child.pid))
  await run.done
}

function start(history, plan, batch, group, automatic = false) {
  const { id, name } = plan.item
  const existing = history.get(id)
  if (active(existing)) return existing
  const run = {
    id, name, status: 'preparing', log: '', automatic, parents: new Set(),
    groupId: group?.id, stopAll: group?.stopAll, cancel: Promise.withResolvers(),
  }
  history.set(id, run)
  run.done = perform(run, history, plan, batch).catch(() => {
    append(run, '无法启动或关闭进程，请检查工作目录、程序和参数。\n')
  }).finally(() => {
    run.child = null
    run.status = run.status === 'stopping' ? 'stopped' : run.exitCode === 0 ? 'exited' : 'failed'
  })
  return run
}

async function perform(run, history, plan, batch) {
  // Parallel launches share a prerequisite once per start, including when a
  // faster member has already finished it. A cancelled waiter only stops a
  // prerequisite that has no other waiters and wasn't launched independently.
  const before = run.groupId ? [...batch.before, ...plan.before] : plan.before
  for (const task of before) {
    const id = task.item.id
    if (!batch.tasks.has(id)) batch.tasks.set(id, start(history, task, batch, undefined, true))
    const dependency = batch.tasks.get(id)
    dependency.parents.add(run)
    append(run, `前置任务「${task.item.name}」\n`)
    await Promise.race([dependency.done, run.cancel.promise])
    dependency.parents.delete(run)
    if (run.status === 'stopping') {
      if (dependency.automatic && !dependency.parents.size) await stop(dependency)
      return
    }
    if (dependency.status !== 'exited') {
      append(run, '前置任务未成功，已取消启动。\n')
      return
    }
  }
  await execute(run, plan)
}

export class DeskRunner {
  #workspaces = new Map()
  #queue = Promise.resolve()
  #closed = false

  async catalog(file) {
    return (await loadWorkspace(file, hostEnv())).catalog
  }

  status(file) {
    const history = this.#workspaces.get(path.resolve(file))
    return Array.from(history?.values() ?? [], run => ({
      id: run.id, name: run.name, status: run.status, canInput: canInput(run),
      ...(run.groupId && { groupId: run.groupId }),
      ...(run.exitCode !== undefined && { exitCode: run.exitCode }),
    }))
  }

  log(file, id) {
    return this.#workspaces.get(path.resolve(file))?.get(id)?.log ?? ''
  }

  async action(file, { op, id, revision, text }) {
    if (this.#closed) throw new Error('运行器已关闭')
    // Serialize admission and stop/restart, never the lifetime of the command.
    const next = this.#queue.then(() => this.#apply(path.resolve(file), op, id, revision, text))
    this.#queue = next.catch(() => {})
    await next
  }

  async #apply(file, op, id, revision, text) {
    const history = this.#workspaces.get(file) ?? new Map()
    const current = history.get(id)
    if (op === 'input') {
      if (!canInput(current)) throw new Error('进程当前不接受输入')
      if (typeof text !== 'string' || text.length > 16384 || current.child.stdin.writableNeedDrain) {
        throw new Error('输入过长或缓冲区已满')
      }
      current.child.stdin.write(text)
      return
    }
    if (op === 'stopAll') {
      await Promise.all([...history.values()].map(stop))
      return
    }
    if (typeof id !== 'string' || !id) throw new Error('缺少配置 ID')
    if (op === 'stop') {
      const groupId = active(current) && current.stopAll ? current.groupId : id
      await Promise.all([...history.values()].filter(r => r.id === id || r.groupId === groupId).map(stop))
      return
    }
    if (op !== 'start' && op !== 'restart') throw new Error('未知运行操作')
    const { plans, catalog } = await loadWorkspace(file, hostEnv())
    if (catalog.revision !== revision) throw new Error('工作区配置已变更，请刷新后重试')
    const plan = plans.get(id)
    if (!plan?.item.runnable) throw new Error(plan?.item.reason ?? '未找到启动配置')
    let group
    if (plan.members) group = plan.item
    if (op === 'restart') {
      if (current?.groupId) group = { id: current.groupId, stopAll: current.stopAll }
      await Promise.all([...history.values()].filter(r => r.id === id || r.groupId === id).map(stop))
    }
    if (this.#closed) throw new Error('运行器已关闭')
    this.#workspaces.set(file, history)
    const batch = { before: plan.members ? plan.before : [], tasks: new Map() }
    for (const member of plan.members ?? [plan]) start(history, member, batch, group)
  }

  async dispose() {
    this.#closed = true
    await this.#queue
    await Promise.all([...this.#workspaces.values()].flatMap(history => [...history.values()].map(stop)))
    this.#workspaces.clear()
  }
}
