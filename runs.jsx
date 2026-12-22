const statusText = (status) =>
  ({
    running: t('运行中', 'Running'),
    preparing: t('准备中', 'Preparing'),
    stopping: t('停止中', 'Stopping'),
    failed: t('失败', 'Failed'),
    exited: t('已结束', 'Exited'),
    stopped: t('已停止', 'Stopped'),
  })[status] || ''

function RunIcon({ name, size = 15 }) {
  const paths = {
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z M16 16l5 5',
    group: 'M12 3l10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5',
    signal: 'M5 9v6 M12 4v16 M19 7v10',
    play: 'M6 4l14 8-14 8z',
    expand: 'M4 10V4h6M14 4h6v6 M4 14v6h6 M14 20h6v-6',
    shrink: 'M4 10h6V4M14 4v6h6 M4 14h6v6 M14 20v-6h6',
    send: 'M20 5v8H4 M10 7l-6 6 6 6',
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'signal' ? 2.5 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

function Runs({ m, s }) {
  const [query, setQuery] = useState('')
  const [folded, setFolded] = useState({})
  const [filterId, setFilterId] = useState('')
  const configs = new Map(s.items.map((item) => [item.id, item]))
  const history = new Map(s.runs.map((run) => [run.id, run]))
  const live = s.runs.filter(active)
  // A renamed or deleted configuration may still own a running process.
  const orphans = live.filter((r) => !configs.has(r.id)).map((r) => ({ ...r, kind: 'launch' }))
  const filter = configs.get(filterId)
  const search = query.trim().toLowerCase()
  const items = [...s.items, ...orphans].filter(
    (i) =>
      i.name.toLowerCase().includes(search) &&
      (!filter || i.kind === 'compound' || filter.members?.includes(i.id)),
  )
  const sections = {
    compound: t('组合启动', 'Groups'),
    launch: t('启动配置', 'Launch'),
    task: t('任务', 'Tasks'),
  }

  function filterBy(item) {
    setFilterId(filter === item ? '' : item.id)
    setQuery('')
    setFolded((prev) => ({ ...prev, launch: false }))
  }

  function renderItem(item) {
    const group = item.kind === 'compound'
    const members = group ? s.runs.filter((r) => r.groupId === item.id) : []
    const liveCount = members.filter(active).length
    const row = group ? members.find(active) || members[0] : history.get(item.id)
    const running = active(row)
    const selected = !group && s.selected === item.id
    const status = group ? `${liveCount}/${item.members?.length || 0}` : statusText(row?.status)
    const detail = group ? item.members?.map((id) => configs.get(id)?.name).join('\n') : item.cwd
    const title = [item.name, status, item.reason || detail].filter(Boolean).join('\n')
    const prefix = !group && item.name.match(/^[^:：]+[:：]\s*/)?.[0]
    const label = group ? item.name.replace(/^启动(?=.+)/, '') : item.name.slice(prefix?.length || 0)
    return (
      <div
        key={item.id}
        className={`wd-run-entry${group ? ' wd-group' : ''}${selected ? ' wd-current' : ''}${running ? ' wd-live' : ''}`}
      >
        {group ? (
          <Button
            label={t('筛选组合成员', 'Filter by group') + ' ' + item.name}
            className="wd-group-filter"
            aria-pressed={filter === item}
            onClick={() => filterBy(item)}
            disabled={!item.members?.length}
          >
            <RunIcon name="group" />
          </Button>
        ) : null}
        <button
          type="button"
          className="wd-run-label"
          title={title}
          aria-label={item.name}
          aria-current={selected || undefined}
          disabled={!row && (!group || !item.members?.length)}
          onClick={() => (row ? m.select(row.id) : filterBy(item))}
        >
          {!group && (
            <span className="wd-run-indicator">
              {selected && running ? (
                <RunIcon name="signal" size={14} />
              ) : (
                <i className="wd-indicator" data-status={row?.status} />
              )}
            </span>
          )}
          <span className="wd-run-copy">
            <span className="wd-run-title">
              {prefix && <span className="wd-run-prefix">{prefix}</span>}
              {label}
            </span>
            {item.reason && <span className="wd-run-reason">{item.reason}</span>}
          </span>
          {group ? (
            <span className="wd-run-count">{status}</span>
          ) : (
            row &&
            row.status !== 'running' && (
              <span className="wd-run-state" data-status={row.status}>
                {status}
              </span>
            )
          )}
        </button>
        <div className="wd-run-actions">
          {running && (
            <Button
              className="wd-run-restart"
              label={t('重启', 'Restart') + ' ' + item.name}
              icon="refresh"
              disabled={!item.runnable || s.busy}
              onClick={() => m.run('restart', item.id)}
            />
          )}
          <Button
            className={running ? 'wd-run-stop' : 'wd-run-start'}
            label={(running ? t('停止', 'Stop') : t('启动', 'Run')) + ' ' + item.name}
            disabled={s.busy || (!running && !item.runnable)}
            onClick={() => m.run(running ? 'stop' : 'start', item.id)}
          >
            {running ? <Icon name="stop" size={12} /> : <RunIcon name="play" size={14} />}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="wd-runs">
      <div className="wd-run-tools">
        <label className="wd-run-search">
          <RunIcon name="search" />
          <input
            type="search"
            aria-label={t('筛选配置', 'Filter configurations')}
            placeholder={t('筛选启动配置', 'Filter configurations')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setFolded({})
            }}
          />
        </label>
        <button
          type="button"
          className="wd-run-stop-all"
          disabled={s.busy || !live.length}
          onClick={() => {
            if (confirm(t('停止这个工作区内的全部运行？', 'Stop everything in this workspace?')))
              m.run('stopAll')
          }}
        >
          <Icon name="stop" size={12} />
          {t('全部停止', 'Stop all')}
        </button>
      </div>
      {filter && (
        <Button
          className="wd-run-filter"
          label={t('清除分组筛选', 'Clear group filter')}
          onClick={() => setFilterId('')}
        >
          <span>{filter.name}</span>
          <Icon name="close" size={13} />
        </Button>
      )}
      <div className="wd-run-list">
        {s.warnings.map((msg, i) => (
          <p key={i}>{msg}</p>
        ))}
        {!items.length && (
          <p>
            {search || filter
              ? t('没有匹配项', 'No matches')
              : t('未找到启动配置或任务。', 'No launch configurations or tasks.')}
          </p>
        )}
        {Object.entries(sections).map(([kind, label]) => {
          const list = items.filter((i) => i.kind === kind)
          if (!list.length) return null
          const closed = folded[kind]
          return (
            <section key={kind}>
              <button
                type="button"
                className="wd-run-section"
                aria-expanded={!closed}
                onClick={() => setFolded((prev) => ({ ...prev, [kind]: !closed }))}
              >
                <Icon name={closed ? 'right' : 'down'} size={13} />
                {label}
                <span>{list.length}</span>
              </button>
              {!closed && list.map(renderItem)}
            </section>
          )
        })}
      </div>
    </div>
  )
}

// Collapse only adjacent Vite network announcements. Preserve all other output as text.
function RunLog({ text }) {
  const [expanded, setExpanded] = useState(false)
  const chunks = React.useMemo(() => {
    const parts = []
    let offset = 0
    const network = /^(?:[ \t]*(?:[➜→][ \t]*)?Network:[ \t]+https?:\/\/\S+[ \t]*\r?(?:\n|$)){2,}/gm
    for (const match of text.matchAll(network)) {
      parts.push(text.slice(offset, match.index), {
        text: match[0],
        count: match[0].split('Network:').length - 1,
      })
      offset = match.index + match[0].length
    }
    parts.push(text.slice(offset))
    return parts
  }, [text])
  if (!text) return <span className="wd-log-muted">{t('等待进程输出…', 'Waiting for output…')}</span>
  return chunks.map((chunk, i) =>
    typeof chunk === 'string' ? (
      chunk
    ) : (
      <React.Fragment key={i}>
        <button
          className="wd-log-fold"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <Icon name={expanded ? 'down' : 'right'} size={12} />
          {expanded ? t('收起', 'Collapse') : t('展开', 'Show')} {chunk.count}{' '}
          {t('个网络地址', 'network addresses')}
        </button>
        {'\n'}
        {expanded && chunk.text}
      </React.Fragment>
    ),
  )
}

function RunInput({ m, s, row }) {
  const [line, setLine] = useState('')
  return (
    <form
      className="wd-log-input"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!s.busy && (await m.run('input', row.id, line + '\n'))) setLine('')
      }}
    >
      <Icon name="right" size={14} />
      <input
        type="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={16383}
        aria-label={t('标准输入', 'Standard input')}
        placeholder={t('发送一行到进程', 'Send a line to the process')}
        disabled={s.busy}
        value={line}
        onChange={(e) => setLine(e.target.value)}
      />
      <button type="submit" disabled={s.busy} aria-label={t('发送', 'Send')} title={t('发送', 'Send')}>
        <RunIcon name="send" />
      </button>
    </form>
  )
}

function Console({ m, s, inline = false }) {
  const [maximized, setMaximized] = useState(false)
  const pre = useRef(null),
    follow = useRef(true)
  const row = s.runs.find((r) => r.id === s.selected) || s.runs[0]
  const processKey = `${s.ws?.file || ''}:${row?.id || ''}`
  useEffect(() => {
    follow.current = true
    if (row && row.id !== s.selected) m.patch({ selected: row.id, log: '' })
  }, [processKey, s.selected])
  useEffect(() => {
    if (pre.current && follow.current) pre.current.scrollTop = pre.current.scrollHeight
  }, [s.log, processKey, maximized])
  return (
    <div
      className={'wd-console' + (inline ? ' wd-inline' : '') + (inline && maximized ? ' wd-maximized' : '')}
    >
      <div className="wd-log-toolbar">
        <Icon name="term" size={15} />
        {row ? (
          <>
            <label className="wd-log-picker">
              <select
                title={row.name}
                aria-label={t('进程日志', 'Process output')}
                value={row.id}
                onChange={(e) => m.patch({ selected: e.target.value, log: '' })}
              >
                {s.runs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <Icon name="down" size={13} />
            </label>
            <span className="wd-log-status" data-status={row.status} title={statusText(row.status)}>
              <i className="wd-indicator" data-status={row.status} />
              <span>
                {statusText(row.status)} {row.exitCode ?? ''}
              </span>
            </span>
            {active(row) && (
              <Button
                className="wd-run-stop"
                label={t('停止进程', 'Stop process')}
                disabled={s.busy}
                onClick={() => m.run('stop', row.id)}
              >
                <Icon name="stop" size={12} />
              </Button>
            )}
          </>
        ) : (
          <span className="wd-log-empty">{t('暂无进程', 'No processes')}</span>
        )}
        {inline && (
          <>
            <Button
              label={maximized ? t('还原日志', 'Restore output') : t('放大日志', 'Expand output')}
              aria-pressed={maximized}
              onClick={() => setMaximized((prev) => !prev)}
            >
              <RunIcon name={maximized ? 'shrink' : 'expand'} />
            </Button>
            {dock && <Button label={t('移到底部', 'Dock below')} icon="dock" onClick={m.showBottom} />}
            <Button
              label={t('收起输出', 'Hide output')}
              icon="close"
              onClick={() => m.patch({ console: false })}
            />
          </>
        )}
      </div>
      <pre
        ref={pre}
        className="wd-log-body"
        tabIndex={0}
        aria-label={t('运行输出', 'Run output')}
        onScroll={(e) => {
          const el = e.currentTarget
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
        }}
      >
        <RunLog key={processKey} text={s.log || ''} />
      </pre>
      {row?.canInput && <RunInput key={processKey} m={m} s={s} row={row} />}
    </div>
  )
}
