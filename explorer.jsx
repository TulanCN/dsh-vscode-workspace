// Match DSH's sessionFileAddress, including the leading slash on absolute paths.
const libraries = new Map()
const nodeKey = (node) => `${node.root}:${node.path}`
const encodeSegment = (s) => encodeURIComponent(s).replace(/%3A/gi, ':')
function fileAddress(sessionId, path) {
  return `dsh-resource://file/session/${encodeSegment(sessionId)}/${path.split('/').map(encodeSegment).join('/')}`
}
function useNativeFiles(sessionId, ws) {
  const tabs = sidebar.openTabs
  const records = useSyncExternalStore(tabs.subscribe, tabs.getSnapshot)
  return React.useMemo(() => {
    const prefixes = ws.folders.map((f) => fileAddress(sessionId, f.path.replace(/\/$/, '') + '/'))
    const files = new Map()
    for (const tab of records) {
      if (tab.sessionId === sessionId && prefixes.some((prefix) => tab.contentId.startsWith(prefix)))
        files.set(tab.contentId, tab.tabId)
    }
    return files
  }, [records, ws, sessionId])
}
function workspaceFor(sessionId, ws) {
  const key = JSON.stringify([sessionId, ws.file, ws.revision])
  if (!libraries.has(key)) libraries.set(key, makeLibrary(ws, sessionId))
  return libraries.get(key)
}
function makeLibrary(ws, sessionId) {
  const listeners = new Set(),
    expanded = new Map()
  let state = { ws, visible: false, pinned: false, query: '', results: null, problem: '', change: 0 }
  function patch(fields = {}) {
    state = { ...state, ...fields, change: state.change + 1 }
    listeners.forEach((fn) => fn())
  }
  function call(op, data) {
    return api(op, { file: state.ws.file, key: state.ws.key, ...data })
  }
  const fail = (e) => patch({ problem: e.message || String(e) })
  const scroll = { tree: 0, search: 0 }
  function resetTree() {
    expanded.clear()
    scroll.tree = 0
    scroll.search = 0
    patch({ query: '', results: null, problem: '' })
  }
  function toggle(node) {
    const id = nodeKey(node)
    if (expanded.has(id)) {
      expanded.delete(id)
      patch()
      return
    }
    const pending = {}
    expanded.set(id, pending)
    patch()
    call('list', { root: node.root, path: node.path }).then(
      (data) => {
        if (expanded.get(id) === pending) {
          expanded.set(id, data)
          patch()
        }
      },
      (e) => {
        if (expanded.get(id) === pending) {
          expanded.delete(id)
          fail(e)
        }
      },
    )
  }
  function open(tab, address, foreground) {
    try {
      if (tab.signal.aborted || sidebar.mounted.getSnapshot() !== sessionId) return
      const found = sidebar.openTabs
        .getSnapshot()
        .find((f) => f.sessionId === sessionId && f.contentId === address)
      if (found) {
        if (foreground) sidebar.focus(found.tabId)
      } else {
        // Both commands commit synchronously. Never schedule a late focus that could steal a later click.
        tab.actions.openResource(address)
        if (!foreground && !tab.signal.aborted && sidebar.mounted.getSnapshot() === sessionId)
          sidebar.focus(tab.id)
      }
      patch({ last: address, problem: '' })
    } catch (e) {
      fail(e)
    }
  }
  return {
    sessionId,
    expanded,
    scroll,
    patch,
    call,
    fail,
    resetTree,
    toggle,
    open,
    get: () => state,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    refresh(ws) {
      patch({ ws })
      resetTree()
    },
  }
}
function mention(inputActions, path, lib) {
  const text = (/[\s"]/u.test(path) ? '@"' + path.replaceAll('"', '\\"') + '"' : '@' + path) + ' '
  if (!inputActions?.insertText(text, inputActions.captureInsertion()))
    lib.fail(Error(t('无法插入引用', 'Could not insert reference')))
}
function NodeRow({ lib, node, tab, files, level = 0, search = false, inputActions }) {
  const { ws } = lib.get(),
    id = nodeKey(node),
    children = lib.expanded.get(id)
  const path = ws.folders[node.root].path.replace(/\/$/, '') + '/' + node.path
  const address = node.dir ? null : fileAddress(lib.sessionId, path)
  const opened = files.has(address)
  const props = { lib, tab, files, inputActions }
  return (
    <>
      <div
        className={
          'wd-node wd-row' +
          (opened && lib.get().last === address ? ' wd-highlight' : '') +
          (!level ? ' wd-first' : '')
        }
        style={{ paddingLeft: Math.min(level, 9) * 14 }}
      >
        <button
          className="wd-grow"
          disabled={node.exists === false}
          aria-expanded={node.dir ? !!children : undefined}
          title={
            node.dir
              ? path
              : path + '\n' + t('单击后台打开，双击查看', 'Click to open in background, double-click to view')
          }
          aria-label={node.name}
          onClick={(e) =>
            node.dir ? lib.toggle(node) : lib.open(tab, address, e.detail === 2 || e.shiftKey)
          }
        >
          {node.dir ? (
            <>
              <Icon name={children ? 'down' : 'right'} size={13} />
              <Icon name="folder" size={15} />
            </>
          ) : (
            <span
              className={
                'wd-suffix ext-' + node.name.split('.').pop().replace(/\W/g, '').slice(0, 8).toLowerCase()
              }
            >
              {fileGlyph(node.name)}
            </span>
          )}
          <span className="wd-name">
            {node.name}
            {node.exists === false ? ' · ' + t('目录不存在', 'Missing') : ''}
            {search && (
              <small>
                {ws.folders[node.root].name}/{node.path}
              </small>
            )}
          </span>
          {opened && (
            <span className="wd-accent" title={t('已打开', 'Open')}>
              •
            </span>
          )}
        </button>
        {!node.dir && (
          <Button
            className="wd-ref"
            label={t('引用到对话 ', 'Mention ') + node.name}
            onClick={() => mention(inputActions, path, lib)}
          >
            @
          </Button>
        )}
      </div>
      {children &&
        (!children.entries ? (
          <small>…</small>
        ) : (
          <>
            {children.entries.map((child) => (
              <NodeRow key={nodeKey(child)} {...props} node={child} level={level + 1} />
            ))}
            {!children.entries.length && <small>{t('空目录', 'Empty directory')}</small>}
            {children.truncated && <small>{t('仅显示前 1000 项', 'Showing first 1,000 items')}</small>}
          </>
        ))}
    </>
  )
}
function fileGlyph(name) {
  return (
    {
      js: 'JS',
      jsx: 'JS',
      ts: 'TS',
      tsx: 'TS',
      vue: 'V',
      json: '{}',
      py: 'Py',
      md: 'M',
      css: '#',
      html: '<>',
    }[name.split('.').pop().toLowerCase()] || <Icon name="file" size={14} />
  )
}
function Explorer({ lib, tab, inputActions, hide, visible }) {
  const files = useNativeFiles(lib.sessionId, lib.get().ws)
  const { query, results, pinned, ws } = lib.get(),
    list = useRef(null),
    field = useRef(null)
  const searching = !!query.trim(),
    mode = searching ? 'search' : 'tree'
  useEffect(() => {
    if (!searching || results) return
    let alive = true
    const timer = setTimeout(
      () =>
        lib.call('search', { query }).then(
          (data) => {
            if (alive) lib.patch({ results: data })
          },
          (e) => {
            if (alive) {
              lib.patch({ results: { entries: [] } })
              lib.fail(e)
            }
          },
        ),
      200,
    )
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [lib, query, results, searching])
  React.useLayoutEffect(() => {
    if (visible && list.current) list.current.scrollTop = lib.scroll[mode]
  }, [visible, mode, results, lib])
  React.useLayoutEffect(() => {
    if (visible && !pinned) field.current?.focus({ preventScroll: true })
  }, [visible, pinned])
  const nodes = searching
    ? results?.entries
    : ws.folders.map((f, root) => ({ ...f, dir: true, path: '', root }))
  return (
    <aside className="wd-explorer" aria-label={t('目录树', 'Explorer')}>
      <div className="wd-row">
        <strong className="wd-name">
          {t('目录树', 'Explorer')} <span className="wd-muted">{ws.folders.length}</span>
        </strong>
        <Button label={t('刷新目录并折叠', 'Refresh and collapse')} icon="fold" onClick={lib.resetTree} />
        <Button
          icon="pin"
          label={pinned ? t('取消固定', 'Unpin') : t('固定目录', 'Pin explorer')}
          aria-pressed={pinned}
          onClick={() => lib.patch({ pinned: !pinned })}
        />
        <Button label={t('关闭目录', 'Close explorer')} icon="close" onClick={hide} />
      </div>
      <label className="wd-query">
        <Icon name="search" size={14} />
        <input
          ref={field}
          type="search"
          aria-label={t('搜索文件', 'Search files')}
          placeholder={t('搜索文件', 'Search files')}
          value={query}
          onChange={(e) => {
            lib.scroll.search = 0
            lib.patch({ query: e.target.value, results: null })
          }}
        />
      </label>
      <div
        className="wd-scroll wd-tree"
        ref={list}
        onScroll={(e) => {
          lib.scroll[mode] = e.currentTarget.scrollTop
        }}
      >
        {nodes?.map((node) => (
          <NodeRow key={nodeKey(node)} {...{ lib, tab, files, node, inputActions, search: searching }} />
        ))}
        {!nodes?.length && <p>{nodes ? t('没有匹配的文件', 'No matches') : t('搜索中…', 'Searching…')}</p>}
        {searching && results?.truncated && (
          <p>{t('仅显示部分结果，请缩小搜索范围', 'Partial results. Refine the search.')}</p>
        )}
      </div>
      <footer>
        <span>
          {t('已打开 ', 'Open ')}
          {files.size}
        </span>
        <button aria-label={t('收起目录', 'Hide explorer')} onClick={hide}>
          {t('收起目录', 'Hide explorer')} <kbd>Esc</kbd>
        </button>
      </footer>
    </aside>
  )
}
function Desk({ sessionId, inputActions, useTabInfo }) {
  const [m, s] = useDesk(sessionId),
    { tab } = useTabInfo()
  if (s.chooser || !s.ws)
    return (
      <div className="wd-root">
        <style>{css}</style>
        {s.ws && (
          <Button
            label={t('返回工作台', 'Back to desk')}
            icon="back"
            onClick={() => m.patch({ chooser: false })}
          >
            {s.ws.name}
          </Button>
        )}
        <Notice m={m} s={s} />
        <Chooser m={m} s={s} />
      </div>
    )
  return <Panel lib={workspaceFor(sessionId, s.ws)} {...{ m, s, inputActions, tab }} />
}
function Panel({ lib, inputActions, tab, m, s }) {
  const { ws, visible, pinned, problem } = useSyncExternalStore(lib.subscribe, lib.get)
  const trigger = useRef(null),
    root = useRef(null)
  function hide() {
    lib.patch({ visible: false })
    trigger.current?.focus()
  }
  React.useLayoutEffect(() => {
    const el = root.current
    if (tab.visible && !visible && el && !el.contains(el.ownerDocument.activeElement))
      el.focus({ preventScroll: true })
  }, [tab.visible, tab.navigation.revision])
  const tree = (
    <button
      type="button"
      className="wd-trigger"
      aria-label={t('目录', 'Explorer')}
      ref={trigger}
      aria-expanded={visible}
      onClick={() => (visible ? hide() : lib.patch({ visible: true }))}
    >
      <Icon name="tree" />
      <span>{t('目录', 'Files')}</span>
    </button>
  )
  const err = problem
  return (
    <div
      className="wd-root wd-body"
      ref={root}
      tabIndex={-1}
      onKeyDownCapture={(e) => {
        if (e.isComposing) return
        if (e.key === 'Escape' && visible) {
          e.preventDefault()
          e.stopPropagation()
          hide()
        }
      }}
    >
      <style>{css}</style>
      <div className="wd-top wd-row">
        <Button
          className="wd-grow"
          label={t('切换工作区', 'Switch workspace') + ' · ' + ws.file}
          onClick={() => {
            lib.patch({ visible: false })
            m.patch({ chooser: true, error: '' })
            m.discover()
          }}
          icon="desk"
        >
          <strong className="wd-name">{ws.name}</strong>
          <Icon name="down" size={13} />
        </Button>
        {s.runs.some(active) && (
          <span className="wd-active">
            <i className="wd-dot running" />
            {t('运行', 'Running')}
          </span>
        )}
        <Button
          label={t('刷新工作区', 'Refresh workspace')}
          disabled={s.busy}
          icon="refresh"
          onClick={() => m.open(ws.file)}
        />
        {tree}
      </div>
      {err && (
        <div className="wd-alert" role="alert">
          {err}
          <Button label={t('关闭提示', 'Dismiss')} icon="close" onClick={() => lib.patch({ problem: '' })} />
        </div>
      )}
      <Notice m={m} s={s} />
      <div className={'wd-space' + (visible && pinned ? ' wd-pinned' : '')}>
        {visible && (
          <>
            {!pinned && (
              <button aria-label={t('收起浮层', 'Dismiss explorer')} className="wd-shade" onClick={hide} />
            )}
            <Explorer {...{ lib, tab, inputActions, hide, visible: tab.visible }} />
          </>
        )}
        <div className="wd-main" key="content">
          <Runs m={m} s={s} />
          {s.console && <Console m={m} s={s} inline />}
        </div>
      </div>
    </div>
  )
}
