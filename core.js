// JSONC, quoting and workspace resolution adapted from Sinva's runner
// (MIT, see LICENSE.runner). Compiled plans stay on the host.
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/**
 * Parse JSON with comments and trailing commas, which is the format VS Code
 * uses for workspace, launch, task and settings files.
 */
export function parseJsonc(text, label = 'JSONC') {
  const trimmed = String(text).replace(/^\uFEFF/, '')
  const withoutComments = stripComments(trimmed)
  const withoutTrailingCommas = stripTrailingCommas(withoutComments)
  try {
    return JSON.parse(withoutTrailingCommas)
  } catch {
    // SyntaxError.message can contain a snippet of an inline environment.
    throw new Error(`${label} 的 JSONC 格式有误`)
  }
}

function stripComments(text) {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    const next = text[i + 1]
    if (ch === '"') {
      const start = i
      i += 1
      while (i < text.length) {
        if (text[i] === '\\') {
          i += 2
          continue
        }
        if (text[i] === '"') {
          i += 1
          break
        }
        i += 1
      }
      out += text.slice(start, i)
      continue
    }
    if (ch === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i += 1
      continue
    }
    if (ch === '/' && next === '*') {
      i += 2
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i += 1
      i += 2
      continue
    }
    out += ch
    i += 1
  }
  return out
}

function stripTrailingCommas(text) {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"') {
      const start = i
      i += 1
      while (i < text.length) {
        if (text[i] === '\\') {
          i += 2
          continue
        }
        if (text[i] === '"') {
          i += 1
          break
        }
        i += 1
      }
      out += text.slice(start, i)
      continue
    }
    if (ch === ',') {
      let j = i + 1
      while (j < text.length && /\s/.test(text[j])) j += 1
      if (text[j] === '}' || text[j] === ']') {
        i += 1
        continue
      }
    }
    out += ch
    i += 1
  }
  return out
}

const list = value => Array.isArray(value) ? value : []
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)

export async function readSmallFile(file) {
  const info = await fs.stat(file)
  if (!info.isFile() || info.size > 2 * 1024 * 1024) throw new Error('需要不超过 2 MiB 的常规文件')
  return fs.readFile(file, 'utf8')
}

function quoteArg(text) {
  if (/^[A-Za-z0-9_@%+=:,./-]+$/.test(text)) return text
  return `'${text.replace(/'/g, `'\\''`)}'`
}

function substitute(value, scope) {
  if (typeof value !== 'string') throw new Error('需要字符串参数')
  return value.replace(/\$\{([^}]+)\}/g, (_, key) => {
    if (key === 'cwd') return scope.base
    if (key === 'userHome') return os.homedir()
    if (key === 'pathSeparator' || key === '/') return path.sep
    if (key === 'workspaceFolder' || key === 'workspaceRoot') return scope.base
    if (key === 'workspaceFolderBasename') return path.basename(scope.base)
    if (key.startsWith('workspaceFolder:')) {
      const matches = scope.folders.filter(f => f.name === key.slice(16))
      if (matches.length === 1) return matches[0].base
    }
    if (key.startsWith('env:')) return scope.env[key.slice(4)] ?? ''
    if (key.startsWith('config:') && Object.hasOwn(scope.settings, key.slice(7))) {
      return String(scope.settings[key.slice(7)])
    }
    throw new Error('存在未定义、重名或需要编辑器交互的变量')
  })
}

function compileCommand(plan) {
  const { item, raw, scope } = plan
  const { type } = item
  const task = item.kind === 'task'
  if (!task && raw.request && raw.request !== 'launch') throw new Error('仅支持 launch 请求')
  const options = task ? raw.options ?? {} : raw
  const expand = value => substitute(value, scope)
  const argsOf = values => {
    if (values == null) return []
    if (!Array.isArray(values)) throw new Error('参数需要使用数组')
    return values.map(value => expand(typeof value === 'number' ? String(value) : value))
  }
  const args = argsOf(raw.args)
  plan.cwd = path.resolve(scope.base, expand(options.cwd ?? '.'))
  // Never put resolved environment/settings values in the public catalog.
  if (!/\$\{(?:env|config):/.test(options.cwd)) item.cwd = plan.cwd
  plan.env = Object.create(null)
  for (const [key, value] of Object.entries(options.env ?? {})) {
    if (!key || /[=\0]/.test(key)) throw new Error('环境变量名无效')
    plan.env[key] = value === null ? null : expand(String(value))
  }
  const envFile = options.envFile ?? raw.envFile
  if (envFile) plan.envFile = path.resolve(plan.cwd, expand(envFile))

  if (task && type === 'process') {
    plan.argv = [expand(raw.command), ...args]
  } else if (task && type === 'npm' && raw.script) {
    plan.argv = ['npm', 'run', expand(raw.script), ...(args.length ? ['--', ...args] : [])]
  } else if (task ? type === 'shell' : type === 'node-terminal') {
    if (!raw.command) throw new Error('缺少 command')
    const command = expand(raw.command)
    plan.argv = ['/bin/sh', '-c', [command, ...args.map(quoteArg)].join(' ')]
  } else if (!task && ['debugpy', 'python'].includes(type)) {
    const python = raw.python ?? raw.pythonPath ?? 'python3'
    const interpreter = Array.isArray(python) ? argsOf(python) : [expand(python)]
    const target = raw.module ? ['-m', expand(raw.module)] : [expand(raw.program)]
    plan.argv = [...interpreter, ...argsOf(raw.pythonArgs), ...target, ...args]
  } else if (!task && ['node', 'pwa-node'].includes(type)) {
    if (!raw.program && !raw.runtimeExecutable && !raw.runtimeArgs?.length) throw new Error('缺少 program')
    plan.argv = [expand(raw.runtimeExecutable ?? 'node'), ...argsOf(raw.runtimeArgs),
      ...(raw.program ? [expand(raw.program)] : []), ...args]
  } else {
    throw new Error('暂不支持此配置类型')
  }
  if (!plan.argv[0] || plan.argv.some(arg => arg.includes('\0'))) throw new Error('启动参数无效')
}

function reference(plans, scope, kind, ref) {
  const name = typeof ref === 'string' ? ref : ref?.name
  const folder = ref?.folder
  const candidates = [...plans.values()].filter(p => p.item.kind === kind && p.item.name === name &&
    (folder === undefined || p.scope.name === folder))
  const local = candidates.filter(p => p.scope === scope)
  const matches = local.length ? local : candidates
  if (matches.length !== 1) throw new Error(kind === 'task' ? '前置任务不存在或重名' : '组合成员不存在或重名')
  return matches[0]
}

// Resolve the graph up front so invalid dependencies cannot start half a group.
function compile(plan, plans) {
  if (plan.compiled) return
  if (plan.compiling) throw new Error('任务循环依赖')
  plan.compiling = true
  const { item, raw, scope } = plan
  try {
    if (item.kind === 'compound') {
      item.stopAll = raw.stopAll === true
      plan.members = [...new Set(list(raw.configurations).map(ref => reference(plans, scope, 'launch', ref)))]
      if (!plan.members.length) throw new Error('组合没有成员')
      item.members = plan.members.map(p => p.item.id)
      for (const member of plan.members) {
        compile(member, plans)
        if (!member.item.runnable) throw new Error(`成员「${member.item.name}」不可运行`)
      }
    } else {
      compileCommand(plan)
    }
    const refs = item.kind === 'task' ? raw.dependsOn : raw.preLaunchTask
    plan.before = []
    for (const ref of refs == null ? [] : [refs].flat()) {
      const task = reference(plans, scope, 'task', ref)
      compile(task, plans)
      if (!task.item.runnable || task.raw.isBackground) throw new Error(`无法等待前置任务「${task.item.name}」`)
      plan.before.push(task)
    }
    item.runnable = true
  } catch (error) {
    item.reason = error.message
  }
  plan.compiled = true
}

export async function loadWorkspace(file, env) {
  if (typeof file !== 'string' || !file.endsWith('.code-workspace')) throw new Error('请指定 .code-workspace 文件')
  file = path.resolve(file)
  const revision = createHash('sha256')
  const warnings = []
  async function readConfig(filename, optional = false) {
    try {
      const text = await readSmallFile(filename)
      revision.update(JSON.stringify([filename, text]))
      const value = parseJsonc(text, path.basename(filename))
      if (!record(value)) throw new Error('需要配置对象')
      return value
    } catch (error) {
      if (!optional) throw error
      if (error.code !== 'ENOENT') warnings.push(`无法读取或解析 ${filename}`)
      return {}
    }
  }
  const workspace = await readConfig(file)
  const base = path.dirname(file)
  const folders = []
  for (const def of list(workspace.folders)) {
    if (typeof def?.path !== 'string' || !def.path) {
      warnings.push('已忽略缺少本地路径的工作区目录')
      continue
    }
    const dir = path.resolve(base, def.path)
    if (!folders.some(f => f.base === dir)) folders.push({ name: def.name || path.basename(dir), base: dir })
  }
  const plans = new Map()
  function addScope(scope, launch, tasks) {
    const counts = new Map()
    for (const [kind, entries] of [['compound', launch?.compounds], ['launch', launch?.configurations], ['task', tasks]]) {
      for (const config of list(entries)) {
        const name = kind === 'task' ? config?.label : config?.name
        if (typeof name !== 'string' || !name) {
          warnings.push('已忽略没有名称的启动配置或任务')
          continue
        }
        const key = JSON.stringify([scope.name ?? null, scope.base, kind, name])
        const index = counts.get(key) ?? 0
        counts.set(key, index + 1)
        const id = kind + ':' + createHash('sha256').update(key + index).digest('hex').slice(0, 20)
        const raw = { ...config, ...(process.platform === 'darwin' ? config.osx : config.linux) }
        const item = { id, name, kind, runnable: false }
        if (kind !== 'compound') item.type = typeof raw.type === 'string' ? raw.type : (kind === 'task' ? 'shell' : '')
        plans.set(id, { item, raw, scope })
      }
    }
  }
  const settings = workspace.settings ?? {}
  addScope({ base, folders, settings, env }, workspace.launch, workspace.tasks?.tasks ?? workspace.tasks)
  for (const folder of folders) {
    const read = name => readConfig(path.join(folder.base, '.vscode', name + '.json'), true)
    const launch = await read('launch')
    const tasks = await read('tasks')
    const local = await read('settings')
    addScope({ ...folder, folders, settings: { ...settings, ...local }, env }, launch, tasks.tasks)
  }
  for (const plan of plans.values()) compile(plan, plans)
  const items = [...plans.values()].map(plan => plan.item)
  return { plans, catalog: { items, warnings, revision: revision.digest('hex') } }
}
