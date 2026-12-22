import { isUtf8 } from 'node:buffer'
import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { open, opendir, realpath, stat } from 'node:fs/promises'
import path from 'node:path'
import { parseJsonc } from './core.js'

const maxBytes = 2 * 1024 * 1024
const listLimit = 1000
const searchLimit = 200
const scanLimit = 30000
const ignored = new Set(['.git', '.hg', '.svn', 'node_modules', '.cache', '.venv', '__pycache__'])
const rootPaths = new WeakMap()

function checkText(text) {
  if (typeof text !== 'string' || !text.isWellFormed()) throw new Error('需要有效的 UTF-8 文本。')
  if (Buffer.byteLength(text) > maxBytes) throw new Error('文件超过 2 MiB。')
  if (/[\x00-\x08\x0e-\x1f]/.test(text)) throw new Error('不支持二进制文件。')
}

async function readText(absolute) {
  const flags = constants.O_RDONLY
  const handle = await open(absolute, flags | constants.O_NOFOLLOW | constants.O_NONBLOCK)
  try {
    const info = await handle.stat()
    if (!info.isFile()) throw new Error('只能打开普通文件。')
    if (info.size > maxBytes) throw new Error('文件超过 2 MiB。')
    // Bound the actual read even if the file grows after stat.
    const bytes = Buffer.alloc(info.size + 1)
    let offset = 0
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset)
      if (!bytesRead) break
      offset += bytesRead
    }
    if (offset !== info.size) throw new Error('读取期间工作区文件发生变化，请刷新。')
    const data = bytes.subarray(0, offset)
    if (!isUtf8(data)) throw new Error('不支持二进制或非 UTF-8 文件。')
    const text = data.toString('utf8')
    checkText(text)
    return text
  } finally {
    await handle.close()
  }
}

export async function describe(file) {
  const suffix = '.code-workspace'
  if (typeof file !== 'string' || !file.endsWith(suffix) || file.includes('\0')) {
    throw new Error('请选择 .code-workspace 文件。')
  }
  file = path.resolve(file)
  const text = await readText(await realpath(file))
  const document = parseJsonc(text, file)
  if (!Array.isArray(document?.folders)) throw new Error('工作区缺少 folders 数组。')
  const folders = []
  for (const folder of document.folders) {
    if (typeof folder?.path !== 'string' || !folder.path) continue
    if (folder.path.includes('\0')) throw new Error('工作区目录路径无效。')
    const absolute = path.resolve(path.dirname(file), folder.path)
    const name =
      typeof folder.name === 'string' && folder.name.trim()
        ? folder.name
        : path.basename(absolute) || absolute
    const base = await realpath(absolute).catch(() => null)
    const exists =
      base !== null &&
      (await stat(base).then(
        (info) => info.isDirectory(),
        () => false,
      ))
    const entry = { name, path: absolute, exists }
    if (exists) rootPaths.set(entry, base)
    folders.push(entry)
  }
  const roots = folders.map((folder) => rootPaths.get(folder))
  const revision = createHash('sha256').update(text).update(JSON.stringify(roots)).digest('hex')
  return { file, name: path.basename(file, suffix), folders, revision }
}

function folderAt(workspace, root) {
  if (!Number.isInteger(root) || !workspace.folders[root]?.exists) throw new Error('工作区目录不存在。')
  return workspace.folders[root]
}

async function resolveInside(folder, relative) {
  if (
    typeof relative !== 'string' ||
    /[\0\\]/.test(relative) ||
    path.win32.isAbsolute(relative) ||
    /^[a-z]:/i.test(relative) ||
    relative.split('/').includes('..')
  ) {
    throw new Error('需要工作区目录内的相对路径。')
  }
  // Pin the root at describe time, including when it is itself a symlink.
  const base = rootPaths.get(folder) ?? (await realpath(folder.path))
  const absolute = await realpath(path.resolve(folder.path, relative))
  const rest = path.relative(base, absolute)
  if (rest === '..' || rest.startsWith(`..${path.sep}`) || path.isAbsolute(rest)) {
    throw new Error('路径超出工作区目录。')
  }
  return absolute
}

export async function fileAction(workspace, request) {
  if (request.op !== 'list' && request.op !== 'search') throw new Error('不支持的文件操作。')
  const search = request.op === 'search'
  const entries = []
  const queue = []
  let query
  if (search) {
    if (typeof request.query !== 'string' || request.query.includes('\0')) throw new Error('搜索词无效。')
    query = request.query.trim().toLowerCase()
    if (!query) return { entries, truncated: false }
    workspace.folders.forEach((folder, root) => {
      if (folder.exists) queue.push({ root, relative: '' })
    })
  } else {
    queue.push({ root: request.root, relative: request.path ?? '' })
  }

  let scanned = 0
  let truncated = false
  walk: for (const { root, relative } of queue) {
    const folder = folderAt(workspace, root)
    try {
      const directory = await opendir(await resolveInside(folder, relative))
      for await (const item of directory) {
        if (++scanned > scanLimit) {
          truncated = true
          break walk
        }
        const dir = item.isDirectory()
        if (!dir && !item.isFile()) continue
        const name = item.name
        const child = path.posix.join(relative, name)
        if (search && dir) {
          if (!ignored.has(name)) queue.push({ root, relative: child })
          continue
        }
        if (search && !name.toLowerCase().includes(query)) continue
        if (entries.length >= (search ? searchLimit : listLimit)) {
          truncated = true
          break walk
        }
        entries.push({ root, path: child, name, dir })
      }
    } catch (error) {
      if (!search || !['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(error.code)) throw error
      truncated = true
    }
  }
  entries.sort((a, b) => Number(b.dir) - Number(a.dir) || a.root - b.root || a.path.localeCompare(b.path))
  return { entries, truncated }
}
