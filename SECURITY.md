# Security

Only open trusted workspaces. Review the workspace, each root's `.vscode` files, scripts, runtime paths and environment files before launching a command. Shell tasks can execute arbitrary commands with your operating system privileges. A task can access files outside the workspace. Process groups provide lifecycle management, not isolation.

Workspace RPCs require the DSH owner principal. The sidebar lists and searches folders and passes selected file addresses to DSH. The viewer owns file access and editing. The plugin stores recent workspace paths in the client and keeps process output in host memory. Log masking cannot catch every transformation or values split across streams. Never share raw logs or paste secrets into stdin.

For sensitive reports, use [GitHub private vulnerability reporting](https://github.com/TulanCN/dsh-vscode-workspace/security/advisories/new) if available. Otherwise open an issue requesting a private contact channel without posting sensitive details. Include the affected version and platform and use a minimal synthetic workspace when sharing a reproduction privately.
