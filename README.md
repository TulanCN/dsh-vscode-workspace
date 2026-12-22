# dsh-vscode-workspace

**在 DeepSeek Harness 里打开 VS Code 多根工作区，直接选文件、启动项目、看日志。**

[English](README.en.md) · [下载安装包](https://github.com/TulanCN/dsh-vscode-workspace/releases/latest) · [试用示例](examples/demo.code-workspace) · [MIT](LICENSE)

如果前端、后端和脚本分散在多个仓库，打开已有的 `.code-workspace` 就能在一个侧栏中浏览它们。单击文件会在后台打开 DSH 原生标签，你可以接着选下一个。点组合旁的运行按钮即可启动整组服务，无需打开 VS Code，也无需向模型发送指令。

| 组合启动与进程日志 | 多根目录与后台打开 |
| --- | --- |
| ![运行示例中的两个进程，向 API console 发送 ping 后收到 pong](docs/runner.png) | ![深色主题中的浮动目录，web 和 api 各有一个文件已打开](docs/explorer.png) |

上图使用仓库内的示例工作区和浏览器测试环境生成。

## 安装

面向 macOS 上的 DSH `0.3.0-rc.4`，宿主 Node.js 需为 `22.19.0` 或更高版本。插件没有运行时 npm 依赖。项目自身的 Node.js、Python 或其他命令需在宿主上可用。

在 DSH 插件管理器中安装 [@tulan/dsh-vscode-workspace](https://www.npmjs.com/package/@tulan/dsh-vscode-workspace)，或在 DSH 对话中发送以下请求。

```text
请用 plugin_manager 安装并启用 @tulan/dsh-vscode-workspace@1.2.1
```

也可以从 [GitHub Releases](https://github.com/TulanCN/dsh-vscode-workspace/releases/latest) 下载 `tulan-dsh-vscode-workspace-1.2.1.tgz`，使用 `file:/absolute/path/tulan-dsh-vscode-workspace-1.2.1.tgz` 安装。请把路径换成实际绝对路径。

如果已安装 v1.2.0 的 `@tulancn/dsh-vscode-workspace`，请先停止受管服务并禁用旧包，避免出现两个入口。DS Bot 可能要求在插件设置中复核权限。点击会话标题栏的文件夹播放图标，或从右侧栏新标签页打开「项目工作台」。

首次使用可选择附近的工作区，或粘贴 `.code-workspace` 的绝对路径。打开工作区只加载配置。**请先检查启动命令和前置任务**，运行时它们会获得你当前系统用户的权限。

## 试跑两个进程

下载并解压[项目源码](https://github.com/TulanCN/dsh-vscode-workspace/archive/refs/heads/main.zip)，保留 `examples` 的目录结构。示例仅用 Node.js 内置模块。

1. 在工作台打开 [examples/demo.code-workspace](examples/demo.code-workspace)，点 **Full stack** 旁的播放按钮。
2. **Check Node** 成功后，两个进程开始运行。打开 **Web preview** 日志中的本地地址，或在 **API console** 发送 `ping`，应看到 `pong`。
3. 在「目录」中连续点击两个文件，再选中相应的 DSH 标签查看。试用后停止 **Full stack**，两个示例进程会一起退出。

## 日常操作

| 操作 | 效果 |
| --- | --- |
| 单击文件 | 新建后台标签并回到工作台。已有标签会被复用，目录保持展开。 |
| 双击或按住 Shift 点击 | 立即切到文件，由 DSH 当前的预览器处理预览、编辑和保存。 |
| 点文件行的 `@` | 把绝对路径插入对话草稿，不自动发送。 |
| 点图钉或按 Esc | 固定或收起目录。搜索按文件名跨根匹配。 |
| 点组合图标 | 只显示组合成员。选中进程可查看日志、发送一行输入、重启或停止。 |
| 点刷新 | 重新加载工作区与各根目录中的启动配置。 |

同一宿主中，打开相同工作区文件的会话共享运行状态。关掉标签或切换项目后，服务继续运行。「全部停止」只作用于当前工作区中由本插件启动的进程。升级或禁用前请先停好服务，插件卸载时会尝试清理受管进程组。

## 支持范围

- 解析工作区文件以及每个根目录的 `.vscode/launch.json`、`tasks.json` 和 `settings.json`，支持 JSONC 注释、尾逗号、命名目录和 `${workspaceFolder:名称}`。
- 支持 Node、`node-terminal`、Python、`debugpy` 的命令行启动，以及 `shell`、`process`、`npm` 任务。支持 `envFile`、`preLaunchTask`、`dependsOn`、组合和手动停止时的 `stopAll`。不提供断点调试、attach、交互变量或后台前置任务。
- 日志保留每个进程最近 65,536 个字符，输入通过标准输入发送。需要交互式终端的程序请使用终端。可选安装 [Better Sidebar](https://github.com/omdsh-dev/DSH-better-sidebar) 查看底部输出面板。
- 目录树跳过符号链接，每层最多显示 1,000 项。搜索跳过常见依赖及缓存目录，最多扫描 30,000 项并返回 200 个文件。选择工作区不会改变会话工作目录或扩大模型的文件权限。

## 开发

```sh
npm ci
npm test
npm run test:ui
npm pack
```

界面测试需要本机 Chrome，使用真实的插件宿主逻辑和模拟的 DSH 标签接口。提交前执行 `npm run build` 并一并提交生成的 `client.js`。详见 [贡献说明](CONTRIBUTING.md) 和 [安全说明](SECURITY.md)。

## 许可与致谢

本项目采用 [MIT 许可](LICENSE)。JSONC、参数转义和工作区解析部分改编自 Sinva 的 [dsh-vscode-runner](https://github.com/sinvacn/dsh-vscode-runner)，保留[上游 MIT 许可](LICENSE.runner)。本项目为独立社区插件。
