window.__ModuleLoader__.load({
  id: '@tulancn/dsh-vscode-workspace',
  factory(require) {
    const React = require('react')
    const { useState, useEffect, useRef, useSyncExternalStore } = React
    const kind = 'tulancn-vscode-workspace',
      tabId = '@tulancn/dsh-vscode-workspace',
      bottom = kind + '-output'
    const css = /*STYLE*/ null
    const icons = {
      desk: 'M3 6H9L11 8H21V20H3ZM10 11V17L15 14Z',
      play: 'M6 4L20 12L6 20Z',
      stop: 'M5 5H19V19H5Z',
      refresh: 'M4 11A8 8 0 1 1 6 18M4 4V11H11',
      down: 'M6 9L12 15L18 9',
      right: 'M9 6L15 12L9 18',
      file: 'M5 3H14L19 8V21H5ZM14 3V9H19',
      folder: 'M2 5H9L11 7H22V20H2Z',
      back: 'M20 12H4M10 6L4 12L10 18',
      close: 'M6 6L18 18M18 6L6 18',
      dock: 'M3 4H21V20H3ZM3 13H21',
      term: 'M3 5L10 12L3 19M12 19H21',
      plus: 'M12 5V19M5 12H19',
      tree: 'M3 4h18v16H3zM10 4v16M6 8h1M6 12h1',
      search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z M16 16l5 5',
      pin: 'M15 3l6 6-4 1-4 5v4l-8-8h4l5-4zM9 15l-6 6',
      fold: 'M7 3h14v14M3 7h14v14H3z M7 14h6',
      copy: 'M8 8h13v13H8zM16 5V3H3v13h2',
      edit: 'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
    }
    function Icon({ name = 'desk', size = 16 }) {
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={['play', 'stop'].includes(name) ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={icons[name]} />
        </svg>
      )
    }
    function Button({ label, icon, children, ...props }) {
      return (
        <button type="button" aria-label={label} title={label} {...props}>
          {icon && <Icon name={icon} />}
          {children}
        </button>
      )
    }
    const active = (row) => ['running', 'preparing', 'stopping'].includes(row?.status)
    const sessions = new Map()
    let api, t, dock, sidebar
    function recent() {
      try {
        return JSON.parse(localStorage.getItem(kind) || '[]').filter((x) => typeof x === 'string')
      } catch {
        return []
      }
    }
    const cleanLog = (s) => s.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').replace(/\r(?!\n)/g, '\n')
    // Share selection and polling between the right pane and its optional bottom console.
    function createModel(sessionId) {
      let state = {
        sessionId,
        ws: null,
        items: [],
        runs: [],
        warnings: [],
        chooser: true,
        paths: [],
        recent: recent(),
        busy: false,
        error: '',
        log: '',
        selected: '',
        tree: 0,
      }
      const listeners = new Set()
      let sequence = 0,
        timer,
        pending = false,
        started = false
      const patch = (fields) => {
        state = { ...state, ...fields }
        listeners.forEach((f) => f())
      }
      const fail = (e) => patch({ error: e.message || String(e) })
      const call = (op, params = {}) => api(op, { file: state.ws?.file, key: state.ws?.key, ...params })
      async function poll() {
        if (!state.ws || pending || !listeners.size) return
        const seq = sequence,
          id = state.selected
        pending = true
        try {
          const data = await call('status', { id })
          if (seq === sequence && id === state.selected)
            patch({ ...data, log: cleanLog(data.log), connectionError: '' })
        } catch (e) {
          if (seq === sequence) patch({ connectionError: e.message })
        } finally {
          pending = false
        }
      }
      async function open(file) {
        if (!file || state.busy) return
        const prev = state.ws?.file
        ++sequence
        patch({ busy: true, error: '' })
        try {
          const ws = await api('open', { file })
          workspaceFor(sessionId, ws).refresh(ws)
          const history = [ws.file, ...recent().filter((x) => x !== ws.file)].slice(0, 12)
          try {
            localStorage.setItem(kind, JSON.stringify(history))
            sessionStorage.setItem(kind + sessionId, ws.file)
          } catch {}
          patch({
            ws,
            recent: history,
            chooser: false,
            items: [],
            warnings: [],
            tree: state.tree + 1,
            ...(ws.file !== prev ? { runs: [], selected: '', log: '', console: false } : {}),
          })
          patch(await call('catalog'))
          await poll()
        } catch (e) {
          fail(e)
        } finally {
          patch({ busy: false })
        }
      }
      async function run(op, id, text) {
        if (state.busy) return
        const it = state.items.find((i) => i.id === id)
        const row = state.runs.find((i) => i.id === id)
        const group = state.items.find((i) => i.id === row?.groupId)
        if (
          op === 'stop' &&
          group?.stopAll &&
          state.runs.filter((r) => r.groupId === group.id && active(r)).length > 1 &&
          !confirm(t('将联动停止整个组合', 'Stop all members of') + '「' + group.name + '」？')
        )
          return
        patch({ busy: true, error: '' })
        ++sequence
        try {
          const { runs } = await call(op, { id, text, revision: state.revision })
          patch({ runs })
          if (['start', 'restart'].includes(op)) {
            const next =
              it.kind === 'compound'
                ? runs.find((r) => r.groupId === id && active(r))?.id || it.members[0]
                : id
            patch({ selected: next, log: '', console: true })
          }
          await poll()
          return true
        } catch (e) {
          fail(e)
        } finally {
          patch({ busy: false })
        }
      }
      function showBottom() {
        try {
          dock.openTab({ type: bottom, target: 'bottom', reveal: true }, { sessionId })
          patch({ console: false })
        } catch {
          patch({ console: true })
        }
      }
      function discover() {
        api('discover', {})
          .then((x) => patch({ ...x, recent: recent() }))
          .catch(fail)
      }
      return {
        get: () => state,
        patch,
        call,
        fail,
        open,
        run,
        showBottom,
        discover,
        select(id) {
          patch({ selected: id, console: true, log: '' })
          poll()
        },
        subscribe(fn) {
          listeners.add(fn)
          if (!started) {
            started = true
            discover()
            let last
            try {
              last = sessionStorage.getItem(kind + sessionId)
            } catch {}
            if (last || state.recent[0]) open(last || state.recent[0])
          }
          if (listeners.size === 1) {
            poll()
            timer = setInterval(() => {
              if (!document.hidden) poll()
            }, 1100)
          }
          return () => {
            listeners.delete(fn)
            if (!listeners.size) clearInterval(timer)
          }
        },
      }
    }
    function useDesk(sessionId) {
      if (!sessions.has(sessionId)) sessions.set(sessionId, createModel(sessionId))
      const m = sessions.get(sessionId)
      return [m, useSyncExternalStore(m.subscribe, m.get)]
    }
    function Chooser({ m, s }) {
      const [path, setPath] = useState('')
      const paths = [...new Set([...s.recent, ...s.paths])]
      return (
        <div className="wd-scroll wd-choose">
          <h3>{t('打开工作区', 'Open workspace')}</h3>
          <p>
            {t(
              '选择可信的 .code-workspace 文件。启动命令会以本机用户身份运行。',
              'Choose a trusted .code-workspace. Commands run as your local user.',
            )}
          </p>
          {s.pick && (
            <button
              className="wd-primary"
              disabled={s.busy}
              onClick={async () => {
                try {
                  const { file } = await api('pick', {})
                  if (file) m.open(file)
                } catch (e) {
                  m.fail(e)
                }
              }}
            >
              <Icon name="folder" />
              {t('选择文件…', 'Choose file…')}
            </button>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              m.open(path.trim())
            }}
          >
            <input
              aria-label={t('工作区路径', 'Workspace path')}
              placeholder="~/Projects/app.code-workspace"
              value={path}
              onChange={(e) => setPath(e.target.value)}
            />
            <button disabled={!path.trim() || s.busy}>{t('打开', 'Open')}</button>
          </form>
          {!!paths.length && <h4>{t('最近及附近的工作区', 'Recent and nearby')}</h4>}
          {paths.map((f) => (
            <button className="wd-path" title={f} key={f} disabled={s.busy} onClick={() => m.open(f)}>
              <Icon />
              <span>
                <strong>
                  {f
                    .split('/')
                    .pop()
                    .replace(/\.code-workspace$/, '')}
                </strong>
                <small>{f}</small>
              </span>
            </button>
          ))}
        </div>
      )
    }
    /* COMPONENTS */
    function Notice({ m, s }) {
      return s.error || s.connectionError ? (
        <div className="wd-alert" role="alert">
          <span>{s.error || s.connectionError}</span>
          <Button
            icon="close"
            label={t('关闭', 'Close')}
            onClick={() => m.patch({ error: '', connectionError: '' })}
          />
        </div>
      ) : null
    }
    function Output({ scope }) {
      const [m, s] = useDesk(scope.sessionId)
      return (
        <div className="wd-root">
          <style>{css}</style>
          <Notice m={m} s={s} />
          <Console m={m} s={s} />
        </div>
      )
    }
    return {
      inject: ['slots', 'locale', 'connection', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        sidebar = ctx.sidebarRight
        api = async (op, payload) => {
          const result = await ctx.connection.rpc.call(
            '/tulancn-vscode-workspace',
            'tulancn-vscode-workspace/' + op,
            payload,
          )
          if (!result.ok) throw Error(result.error.message)
          return result.value
        }
        t = (zh, en) => ctx.locale.resolveText({ zh, en })
        const title = () => t('项目工作台', 'DSH VS Code Workspace')
        ctx.effect(
          () =>
            ctx.sidebarRightTabs.register({
              id: tabId,
              kind,
              priority: 'extension',
              title,
              guide: [
                {
                  id: kind,
                  order: 25,
                  title,
                  description: () => t('打开工作区并运行项目', 'Open a workspace and run projects'),
                  icon: Icon,
                },
              ],
            }),
          'desk: tab',
        )
        const slot = (name, info, component) =>
          ctx.effect(
            () => ctx.slots.inject(name, () => ctx.slots.register({ name, ...info }, component)),
            'desk: ' + name,
          )
        slot('sidebar.right.pane.tab', { key: tabId }, Desk)
        slot('conversation.session.header.actions', { id: kind, order: -5, label: title }, () => (
          <button
            type="button"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              cursor: 'pointer',
              background: 'transparent',
              color: 'inherit',
              border: 'none',
              WebkitAppRegion: 'no-drag',
            }}
            title={title()}
            aria-label={title()}
            onClick={() => ctx.sidebarRight.openTab(kind)}
          >
            <Icon size={18} />
          </button>
        ))
        ctx.inject(['betterSidebar'], (child) =>
          child.effect(() => {
            const service = child.betterSidebar
            const release = service.registerTab({
              id: bottom,
              bottomOnly: true,
              single: true,
              title: () => t('运行输出', 'Run output'),
              icon: (size) => <Icon name="term" size={size} />,
              component: Output,
            })
            dock = service
            return () => {
              dock = null
              release?.()
            }
          }, 'desk: output'),
        )
      },
    }
  },
})
