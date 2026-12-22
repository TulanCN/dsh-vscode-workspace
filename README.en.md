# dsh-vscode-workspace

**Open a multi-root VS Code workspace in DeepSeek Harness. Browse files, launch services and follow their output from one sidebar.**

[简体中文](README.md) · [Releases](https://github.com/TulanCN/dsh-vscode-workspace/releases/latest) · [Sample workspace](examples/demo.code-workspace) · [MIT](LICENSE)

Keep your existing `.code-workspace` file. Single-click several files to open native DSH tabs in the background, then start the frontend and backend together. VS Code can stay closed. Launching services takes no model call.

| Launch groups and process output | Multi-root explorer |
| --- | --- |
| ![Both demo processes running, with a ping and pong in the API console](docs/runner.png) | ![Two files opened from separate roots in the dark theme](docs/explorer.png) |

The screenshots show the bundled demo running in the browser test harness.

## Install

Target platform: macOS with DSH `0.3.0-rc.4` and a Node.js host at `22.19.0` or later. The plugin has no runtime npm dependencies. Your project commands and interpreters must be available on the host.

Install [@tulan/dsh-vscode-workspace](https://www.npmjs.com/package/@tulan/dsh-vscode-workspace) through the DSH plugin manager or send the following request in DSH.

```text
Use plugin_manager to install and enable @tulan/dsh-vscode-workspace@1.2.1
```

For offline installation, download `tulan-dsh-vscode-workspace-1.2.1.tgz` from [Releases](https://github.com/TulanCN/dsh-vscode-workspace/releases/latest). Use `file:/absolute/path/tulan-dsh-vscode-workspace-1.2.1.tgz` with the actual path.

If you installed `@tulancn/dsh-vscode-workspace` v1.2.0, stop managed services and disable the old bundle first to avoid duplicate entry points. If DS Bot asks for approval, review the permissions in its plugin settings. Open **DSH VS Code Workspace** from the conversation header or the right sidebar's new-tab page.

Select a nearby `.code-workspace` or paste its absolute path. Opening it loads configuration. **Review commands and prerequisites before starting them.** They run as your local OS user.

## Try it

Download the [source archive](https://github.com/TulanCN/dsh-vscode-workspace/archive/refs/heads/main.zip) and extract it. The example uses only Node.js built-ins.

1. Open [examples/demo.code-workspace](examples/demo.code-workspace) and start **Full stack**.
2. After **Check Node** succeeds, follow the loopback URL in **Web preview** or send `ping` to **API console** and look for `pong`.
3. Open files from both roots in the explorer. When done, stop **Full stack** to shut down both processes.

## Controls

| Action | Result |
| --- | --- |
| Click a file | Opens a native tab and returns focus to the workspace. Repeated clicks reuse the tab. |
| Double-click or Shift-click | Switches to the file. The active DSH viewer handles preview, editing and saving. |
| Click `@` | Inserts an absolute file reference into the conversation draft. |
| Pin or press Esc | Pins or hides the explorer. Search matches filenames across roots. |
| Click the group icon | Filters the list to group members. Select a process to view output, send a line, restart or stop it. |
| Refresh | Reloads workspace and folder configurations. |

Sessions on the same host share processes for the same workspace file. Closing a tab or switching projects leaves services running. **Stop all** only affects processes started by the plugin for that workspace. Stop services before disabling or upgrading. The plugin attempts to terminate managed process groups on unload.

## Compatibility

- Reads JSONC with trailing commas in workspace files and per-root `.vscode/launch.json`, `tasks.json` and `settings.json`. Supports named roots and `${workspaceFolder:name}`.
- Runs Node, `node-terminal`, Python and `debugpy` launch commands, plus shell, process and npm tasks. Handles `envFile`, `preLaunchTask`, `dependsOn`, compounds and manual `stopAll`. Breakpoints, attach, interactive variables and background prerequisites are unsupported.
- Keeps the latest 65,536 characters per process and sends input to stdin. Use a terminal for commands that require a PTY. [Better Sidebar](https://github.com/omdsh-dev/DSH-better-sidebar) optionally provides a bottom output panel.
- The tree skips symlinks and lists up to 1,000 entries per directory. Search skips common dependencies and caches, scans up to 30,000 entries and returns up to 200 files. Selecting a workspace leaves the session directory and agent permissions unchanged.

## Development

```sh
npm ci
npm test
npm run test:ui
npm pack
```

UI tests need Chrome. They exercise the real plugin host with a simulated DSH tab interface. Run `npm run build` and commit the generated `client.js` with source changes. See [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md).

## License

[MIT](LICENSE). The JSONC parser, quoting and workspace resolution code adapt parts of Sinva's [dsh-vscode-runner](https://github.com/sinvacn/dsh-vscode-runner) under its [original MIT license](LICENSE.runner). This is an independent community plugin.
