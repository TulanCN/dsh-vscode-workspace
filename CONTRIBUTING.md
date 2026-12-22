# Contributing

Use Node.js 22.19 or newer, npm and Google Chrome. Start on a branch and run `npm ci` from the repository root.

| Area | Files |
| --- | --- |
| Workspace discovery and owner-only RPC | `index.js`, `files.js` |
| JSONC and command planning | `core.js` |
| Process groups, input and output | `runner.js` |
| Panel, explorer and run controls | `client.jsx`, `explorer.jsx`, `runs.jsx` and their stylesheets |
| Bundle registration | `package.json`, `cordis.patch.yml`, `locale/` |

Run `npm test` for the Node suite and `npm run test:ui` for the Chrome tests. The latter also rebuilds `client.js`. Commit that generated file alongside the source. Run `npm pack --dry-run` to inspect the distributable. To regenerate the screenshots, build the client and run `node test/sidebar.cjs --screenshots`.

Use temporary sample projects in tests. The demo binds only to loopback on an OS-assigned port. For a UI change, describe which DSH version, platform and sidebar width you tried. Include reproduction steps in bug reports and remove private paths, logs, environment variables and customer information.
