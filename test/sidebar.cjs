// Run with playwright-core, React 18 UMD and Chrome. Real RPC, simulated DSH tab lifecycle.
const { chromium } = require('playwright-core'),
  fs = require('node:fs/promises'),
  path = require('node:path'),
  assert = require('node:assert/strict')
const screenshots = process.argv.includes('--screenshots')
async function main() {
  const { createDesk } = await import(path.resolve('index.js'))
  const base = await fs.mkdtemp(
    path.join(await fs.realpath(require('os').tmpdir()), 'tulancn-vscode-workspace-'),
  )
  const desk = createDesk({ list: () => [{ path: base }] })
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    if (!screenshots) {
      for (const root of ['web', 'api']) {
        await fs.mkdir(path.join(base, root))
        await fs.writeFile(path.join(base, root, 'index.ts'), `export const service = '${root}'\n`.repeat(90))
      }
      await fs.writeFile(path.join(base, 'web', '设计 #1?.png'), Buffer.from([0, 1, 2]))
      for (let i = 0; i < 50; i++) await fs.writeFile(path.join(base, 'web', `file-${i}.md`), 'text')
      await fs.writeFile(
        path.join(base, 'demo.code-workspace'),
        JSON.stringify({
          folders: [{ path: 'web' }, { path: 'api' }],
          launch: {
            configurations: [
              {
                type: 'node-terminal',
                request: 'launch',
                name: 'Worker',
                command: `printf 'online\\n'; while read -r line; do echo "got:$line"; done`,
              },
              {
                type: 'node-terminal',
                request: 'launch',
                name: 'Web',
                command: `printf 'listening\\n'; cat`,
              },
            ],
            compounds: [{ name: 'Stack', configurations: ['Worker', 'Web'], stopAll: true }],
          },
        }),
      )
    } else {
      await fs.cp(path.resolve('examples'), base, { recursive: true })
    }
    for (const dock of [false, true]) {
      const page = await browser.newPage({ deviceScaleFactor: screenshots ? 2 : 1 })
      page.setDefaultTimeout(4000)
      const errors = []
      page.on('pageerror', (e) => {
        console.log(e)
        errors.push(e)
      })
      page.on('dialog', (d) => d.accept())
      await page.route('http://localhost/**', (route) =>
        route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html><style>body{color-scheme:${dock ? 'dark' : 'light'};color:${dock ? 'white' : '#1b2844'}}</style><div id="main" style="width:${dock ? 320 : 480}px;height:620px"></div><div id="bottom" style="height:200px"></div>`,
        }),
      )
      await page.goto('http://localhost')
      await page.exposeFunction('rpc', (endpoint, payload) =>
        desk.rpc(endpoint, payload, null, { principal: { kind: 'owner' } }),
      )
      for (const pkg of ['react', 'react-dom'])
        await page.addScriptTag({
          path: path.join(
            path.dirname(require.resolve(pkg + '/package.json')),
            'umd',
            pkg + '.production.min.js',
          ),
        })
      await page.evaluate((dock) => {
        const slots = {},
          kind = 'tulancn-vscode-workspace',
          tabs = new Map(),
          types = {},
          h = React.createElement,
          root = ReactDOM.createRoot(document.querySelector('#main')),
          out = ReactDOM.createRoot(document.querySelector('#bottom'))
        let current,
          output,
          inventory = []
        const listeners = new Set()
        const publish = () => {
          inventory = Array.from(tabs.values()).map((tab) => ({
            sessionId: 'test',
            tabId: tab.id,
            contentId: tab.contentId,
          }))
          listeners.forEach((fn) => fn())
        }
        function focus(id) {
          if (!tabs.has(id)) throw Error('unknown tab')
          current = id
        }
        function openResource(address) {
          const id = 'file' + tabs.size
          tabs.set(id, { id, contentId: address })
          current = id
          publish()
        }
        window.snapshot = () => ({ current, ids: inventory.map((r) => r.contentId) })
        function show(type = kind, params, key = kind) {
          const spec = types[type]
          let tab = tabs.get(key)
          if (!tab) {
            const controller = new AbortController()
            tab = {
              id: key,
              contentId: 'sidebar://' + type,
              controller,
              signal: controller.signal,
              visible: true,
              actions: { openResource },
              title: spec.title('sidebar://' + type + '/content/' + key),
              navigation: { params, revision: 1 },
            }
            tabs.set(key, tab)
            publish()
          }
          current = key
          const props = {
            key,
            sessionId: 'test',
            useTabInfo: () => ({ tab }),
            inputActions: { captureInsertion: () => ({}), insertText: (text) => (window.ref = text) },
          }
          root.render(h(slots['sidebar.right.pane.tab' + spec.id], props))
        }
        window.count = () => tabs.size
        window.show = () => show()
        window.closeFile = () => {
          if (current === kind) throw Error('cannot close desk')
          tabs.delete(current)
          publish()
          show()
        }
        window.__ModuleLoader__ = {
          load: (plugin) => {
            const ctx = {
              effect: (cb) => {
                cb()
              },
              connection: { rpc: { call: (_, e, p) => rpc(e, p) } },
              locale: { resolveText: (s) => s.zh },
              sidebarRightTabs: { register: (spec) => (types[spec.kind] = spec) },
              sidebarRight: {
                openTab: show,
                focus,
                mounted: { getSnapshot: () => 'test' },
                openTabs: {
                  subscribe: (fn) => {
                    listeners.add(fn)
                    return () => listeners.delete(fn)
                  },
                  getSnapshot: () => inventory,
                },
              },
              slots: { inject: (_, cb) => cb(), register: (s, c) => (slots[s.name + (s.key || '')] = c) },
              inject: (_, cb) => {
                if (dock) cb(ctx)
              },
              betterSidebar: {
                registerTab: (s) => (output = s.component),
                openTab: (_, scope) => out.render(h(output, { scope })),
              },
            }
            plugin.factory(() => React).apply(ctx)
            root.render(h(slots['conversation.session.header.actions']))
          },
        }
      }, dock)
      await page.addScriptTag({ path: path.resolve('client.js') })
      const btn = (name) => page.getByRole('button', { name, exact: true }),
        click = (name) => btn(name).click(),
        tree = page.locator('.wd-tree'),
        query = page.getByLabel('搜索文件', { exact: true })
      await click('项目工作台')
      await page.getByText('demo', { exact: true }).click()
      if (screenshots) {
        await page.locator('#main').evaluate((el) => {
          el.style.width = '420px'
          el.style.height = '558px'
        })
        await click('启动 Full stack')
        await page.locator('pre').filter({ hasText: 'Preview ready' }).waitFor()
        await page.getByRole('button', { name: 'API console', exact: true }).click()
        await page.locator('pre').filter({ hasText: 'Ready. Send' }).waitFor()
        await page.getByPlaceholder('发送一行到进程').fill('ping')
        await click('发送')
        await page.locator('pre').filter({ hasText: 'pong' }).waitFor()
        if (dock) {
          await click('目录')
          await click('api')
          await click('web')
          await click('console.mjs')
          await click('index.html')
          await page.getByText('已打开 2').waitFor()
        }
        await page.mouse.move(620, 650)
        await page.locator('#main').screenshot({ path: dock ? 'docs/explorer.png' : 'docs/runner.png' })
        if (dock) await click('收起目录')
        await click('停止 Full stack')
        await btn('启动 Full stack').waitFor()
        await page.close()
        continue
      }
      await btn('启动 Stack').waitFor()
      await click('目录')
      await click('web')
      await click('引用到对话 index.ts')
      assert.equal(await page.evaluate(() => window.ref), '@' + base + '/web/index.ts ')
      await click('index.ts')
      const snapshot = () => page.evaluate(() => window.snapshot())
      const deskId = 'tulancn-vscode-workspace'
      const prefix = 'dsh-resource://file/session/test/' + base
      assert.equal((await snapshot()).current, deskId)
      assert((await tree.evaluate((el) => el.scrollTop)) > 0)
      await click('设计 #1?.png')
      assert.equal((await snapshot()).current, deskId)
      assert.ok((await snapshot()).ids.includes(prefix + '/web/' + encodeURIComponent('设计 #1?.png')))
      await query.fill('index')
      const apiFile = page.getByText('api/index.ts')
      await apiFile.click()
      await apiFile.click()
      assert.deepEqual(await snapshot(), {
        current: deskId,
        ids: [
          'sidebar://' + deskId,
          prefix + '/web/index.ts',
          prefix + '/web/' + encodeURIComponent('设计 #1?.png'),
          prefix + '/api/index.ts',
        ],
      })
      assert.equal(await query.inputValue(), 'index')
      await apiFile.dblclick()
      assert.equal((await snapshot()).current, 'file3')
      await page.evaluate(() => window.closeFile())
      assert.equal(await page.evaluate(() => window.count()), 3)
      await page.getByText('已打开 2').waitFor()
      await click('固定目录')
      await page.getByText('web/index.ts').click()
      assert.equal((await snapshot()).current, deskId)
      await click('收起目录')
      await click('目录')
      assert.equal(await query.inputValue(), 'index')
      await query.focus()
      await page.keyboard.press('Escape')
      await tree.waitFor({ state: 'hidden' })
      await click('启动 Stack')
      await page.locator('pre').filter({ hasText: 'online' }).waitFor()
      await click('放大日志')
      await click('还原日志')
      if (dock) await click('移到底部')
      await page.getByPlaceholder('发送一行到进程').fill('hello')
      await click('发送')
      await page.locator('pre').filter({ hasText: 'got:hello' }).waitFor()
      await btn('Worker').hover()
      await click('重启 Worker')
      await click('停止 Stack')
      await btn('启动 Stack').waitFor()
      assert.equal(desk.summary()[0].running.length, 0)
      assert.equal(errors.length, 0)
      console.log('passed', dock ? 'dark 320px with dock' : 'light 480px inline')
      await page.close()
    }
  } finally {
    await desk.dispose()
    await browser.close()
    if (
      path.basename(base).startsWith('tulancn-vscode-workspace-') &&
      path.dirname(base) === (await fs.realpath(require('os').tmpdir()))
    )
      await fs.rm(base, { recursive: true, force: true })
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
