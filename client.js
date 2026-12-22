window.__ModuleLoader__.load({
  id: "@tulancn/dsh-vscode-workspace",
  factory(require) {
    const React = require("react");
    const { useState, useEffect, useRef, useSyncExternalStore } = React;
    const kind = "tulancn-vscode-workspace", tabId = "@tulancn/dsh-vscode-workspace", bottom = kind + "-output";
    const css = ".wd-root {\n  --line: color-mix(in srgb, currentColor 14%, transparent);\n  --soft: color-mix(in srgb, currentColor 6%, transparent);\n  --accent: light-dark(#405aca, #90a9ff);\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  padding: 8px;\n  height: 100%;\n  width: 100%;\n  min-height: 0;\n  min-width: 0;\n  overflow: hidden;\n  color: inherit;\n  font:\n    13px/1.5 -apple-system,\n    BlinkMacSystemFont,\n    'Segoe UI',\n    sans-serif;\n}\n.wd-root,\n.wd-root * {\n  box-sizing: border-box;\n}\n.wd-root svg,\n.wd-root .wd-dot {\n  flex: none;\n}\n.wd-root button,\n.wd-root input,\n.wd-root textarea,\n.wd-root select {\n  appearance: none;\n  color: inherit;\n  border-radius: 6px;\n  padding: 5px;\n  background: transparent;\n  border: 1px solid transparent;\n  min-width: 0;\n  font: inherit;\n}\n.wd-root button {\n  display: inline-flex;\n  flex: none;\n  align-items: center;\n  gap: 6px;\n  justify-content: center;\n  white-space: nowrap;\n  min-height: 28px;\n  cursor: pointer;\n  line-height: 1.35;\n}\n.wd-root button:hover:not(:disabled),\n.wd-root .wd-row:hover:not(.wd-tabs, .wd-top) {\n  background: var(--soft);\n}\n.wd-root button:disabled {\n  cursor: default;\n  opacity: 0.55;\n}\n.wd-root :focus-visible {\n  outline: 2px solid var(--accent);\n  outline-offset: -2px;\n}\n.wd-root input,\n.wd-root select,\n.wd-root textarea {\n  border-color: var(--line);\n  padding: 6px 8px;\n  flex: 1;\n}\n.wd-root select {\n  appearance: auto;\n  color-scheme: inherit;\n}\n.wd-root input {\n  max-height: 34px;\n  flex-basis: 32px;\n}\n.wd-root > input,\n.wd-root .wd-pane > input {\n  flex: none;\n  width: 100%;\n}\n.wd-root p,\n.wd-note {\n  margin: 6px 3px 14px;\n  opacity: 0.77;\n  display: block;\n  overflow-wrap: anywhere;\n}\n.wd-root h4 {\n  font-size: 12px;\n  font-weight: 600;\n  margin: 14px 5px 4px;\n  opacity: 0.7;\n}\n.wd-root section:first-child h4 {\n  margin-top: 4px;\n}\n.wd-root h3 {\n  font-size: 16px;\n  margin: 3px 0 6px;\n}\n.wd-root .wd-row,\n.wd-root form,\n.wd-alert {\n  display: flex;\n  align-items: center;\n  gap: 3px;\n  min-width: 0;\n  border-radius: 6px;\n}\n.wd-root .wd-grow {\n  flex: 1;\n  justify-content: flex-start;\n  text-align: start;\n  padding-inline: 3px;\n  overflow: hidden;\n}\n.wd-root .wd-row .wd-grow:disabled {\n  opacity: 1;\n}\n.wd-root .wd-name,\n.wd-root .wd-path span {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n.wd-root small {\n  display: block;\n  opacity: 0.74;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-size: 11px;\n  flex: none;\n}\n.wd-row .wd-ref {\n  opacity: 0;\n}\n.wd-row:hover .wd-ref,\n.wd-row:focus-within .wd-ref {\n  opacity: 0.85;\n}\n@media (hover: none) {\n  .wd-row .wd-ref {\n    opacity: 0.85;\n  }\n}\n.wd-scroll {\n  min-height: 0;\n  flex: 1;\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n}\n.wd-root .wd-primary,\n.wd-root .wd-primary:hover:not(:disabled) {\n  background: #385ad3;\n  color: white;\n  padding-inline: 11px;\n}\n.wd-choose {\n  padding: 6px 4px;\n}\n.wd-choose form {\n  margin-top: 10px;\n}\n.wd-root .wd-path {\n  display: flex;\n  gap: 9px;\n  width: 100%;\n  text-align: left;\n  padding: 9px 6px;\n}\n.wd-path small {\n  direction: rtl;\n  text-align: left;\n}\n.wd-accent,\n.wd-muted {\n  display: inline-flex;\n}\n.wd-accent {\n  color: var(--accent);\n}\n.wd-muted {\n  opacity: 0.66;\n}\n.wd-root .wd-danger,\n.wd-dot.failed {\n  color: #db5358;\n}\n.wd-root .wd-green,\n.wd-dot.running {\n  color: #229d74;\n}\n.wd-dot {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--line);\n}\n.wd-dot.running,\n.wd-dot.failed {\n  background: currentColor;\n}\n.wd-alert {\n  display: flex;\n  align-items: center;\n  gap: 3px;\n  min-width: 0;\n  border-radius: 6px;\n}\n.wd-root .wd-grow {\n  flex: 1;\n  justify-content: flex-start;\n  text-align: start;\n  padding-inline: 3px;\n  overflow: hidden;\n}\n.wd-root .wd-row .wd-grow:disabled {\n  opacity: 1;\n}\n.wd-root .wd-name,\n.wd-root .wd-path span {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n.wd-root small {\n  display: block;\n  opacity: 0.74;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-size: 11px;\n  flex: none;\n}\n.wd-row .wd-ref {\n  opacity: 0;\n}\n.wd-row:hover .wd-ref,\n.wd-row:focus-within .wd-ref {\n  opacity: 0.85;\n}\n@media (hover: none) {\n  .wd-row .wd-ref {\n    opacity: 0.85;\n  }\n}\n.wd-scroll {\n  min-height: 0;\n  flex: 1;\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n}\n.wd-root .wd-primary,\n.wd-root .wd-primary:hover:not(:disabled) {\n  background: #385ad3;\n  color: white;\n  padding-inline: 11px;\n}\n.wd-choose {\n  padding: 6px 4px;\n}\n.wd-choose form {\n  margin-top: 10px;\n}\n.wd-root .wd-path {\n  display: flex;\n  gap: 9px;\n  width: 100%;\n  text-align: left;\n  padding: 9px 6px;\n}\n.wd-path small {\n  direction: rtl;\n  text-align: left;\n}\n.wd-accent,\n.wd-muted {\n  display: inline-flex;\n}\n.wd-accent {\n  color: var(--accent);\n}\n.wd-muted {\n  opacity: 0.66;\n}\n.wd-root .wd-danger,\n.wd-dot.failed {\n  color: #db5358;\n}\n.wd-root .wd-green,\n.wd-dot.running {\n  color: #229d74;\n}\n.wd-dot {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--line);\n}\n.wd-dot.running,\n.wd-dot.failed {\n  background: currentColor;\n}\n.wd-root .wd-run {\n  min-height: 35px;\n  padding-left: 4px;\n}\n.wd-root .wd-run .wd-name {\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.wd-root .wd-run small {\n  max-width: 100%;\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.wd-alert {\n  background: color-mix(in srgb, #db5358 12%, transparent);\n  border-left: 3px solid #db5358;\n  padding: 5px 8px;\n  overflow-wrap: anywhere;\n  max-height: 130px;\n  overflow: auto;\n  justify-content: space-between;\n}\n\n.wd-root .wd-runs,\n.wd-root .wd-console {\n  --run-negative: light-dark(#bd3f43, #ff9494);\n  --run-tint: color-mix(in srgb, var(--accent) 11%, transparent);\n  --run-muted: var(--sub, light-dark(#667186, #a8b1c4));\n  --run-positive: var(--green, light-dark(#10825e, #68dbb3));\n  display: flex;\n  flex: 1 1 0;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n  gap: 0;\n  container-type: inline-size;\n  background: var(--surface, transparent);\n}\n.wd-root .wd-run-tools,\n.wd-root .wd-run-search,\n.wd-root .wd-run-entry,\n.wd-root .wd-run-actions,\n.wd-root .wd-log-toolbar,\n.wd-root .wd-log-picker,\n.wd-root .wd-log-status,\n.wd-root .wd-log-input {\n  display: flex;\n  align-items: center;\n  min-width: 0;\n}\n.wd-root .wd-run-tools {\n  gap: 8px;\n  padding: 10px 14px 6px;\n  flex: none;\n}\n.wd-root .wd-run-search {\n  flex: 1;\n  gap: 7px;\n  height: 32px;\n  border-radius: 7px;\n  background: var(--soft);\n  color: var(--run-muted);\n  padding: 0 10px;\n}\n.wd-root .wd-run-search:focus-within,\n.wd-root .wd-log-input:focus-within {\n  box-shadow: inset 0 0 0 1.5px var(--accent);\n}\n.wd-root .wd-run-search input,\n.wd-root .wd-log-input input {\n  border: 0;\n  outline: 0;\n  flex: 1;\n  min-width: 0;\n  height: 100%;\n  padding: 0;\n  border-radius: 0;\n  font-size: 12.5px;\n  background: none;\n  color: inherit;\n}\n.wd-root .wd-run-search input:focus,\n.wd-root .wd-log-input input:focus {\n  color: var(--accent);\n}\n.wd-root .wd-run-search input::placeholder,\n.wd-root .wd-log-input input::placeholder {\n  color: var(--run-muted);\n  opacity: 1;\n}\n.wd-root button.wd-run-stop-all {\n  height: 32px;\n  border-radius: 7px;\n  padding: 0 9px;\n  font-size: 12px;\n  border: 1px solid var(--line);\n  color: var(--run-muted);\n}\n.wd-root .wd-run-tools .wd-run-stop-all:hover:not(:disabled),\n.wd-root .wd-console .wd-run-stop:hover:not(:disabled),\n.wd-root .wd-run-actions .wd-run-stop:hover:not(:disabled) {\n  color: var(--run-negative);\n  background: color-mix(in srgb, var(--run-negative) 10%, transparent);\n}\n.wd-root .wd-runs .wd-run-filter {\n  align-self: flex-start;\n  margin: 2px 14px;\n  background: var(--run-tint);\n  color: var(--accent);\n  max-width: calc(100% - 28px);\n  font-size: 12px;\n  padding: 2px 8px;\n}\n.wd-root .wd-run-list {\n  min-height: 0;\n  overflow: auto;\n  flex: 1;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  scrollbar-color: color-mix(in srgb, var(--run-muted) 32%, transparent) transparent;\n  padding-bottom: 8px;\n}\n.wd-root .wd-run-list p {\n  margin: 7px 16px 12px;\n  color: var(--run-muted);\n  overflow-wrap: anywhere;\n}\n.wd-root .wd-run-list section + section {\n  border-top: 1px solid var(--line);\n  padding-top: 5px;\n  margin-top: 6px;\n}\n.wd-root button.wd-run-section {\n  width: 100%;\n  padding: 0 16px;\n  min-height: 36px;\n  gap: 7px;\n  justify-content: flex-start;\n  color: var(--run-muted);\n  font-size: 12px;\n  font-weight: 600;\n  border-radius: 0;\n}\n.wd-root .wd-run-section span {\n  font:\n    11px/18px ui-monospace,\n    Menlo,\n    monospace;\n  padding-inline: 5px;\n  border-radius: 5px;\n  background: var(--soft);\n}\n.wd-root .wd-run-entry {\n  position: relative;\n  margin: 0 8px;\n  padding: 0 2px 0 8px;\n  min-height: 35px;\n  gap: 4px;\n  border-radius: 7px;\n}\n.wd-root .wd-run-entry:hover {\n  background: var(--soft);\n}\n.wd-root .wd-run-entry.wd-current {\n  background: var(--run-tint);\n  color: var(--accent);\n}\n.wd-root .wd-run-entry.wd-current::before {\n  content: '';\n  position: absolute;\n  inset-inline-start: 0;\n  width: 3px;\n  height: 17px;\n  background: var(--accent);\n  border-radius: 3px;\n}\n.wd-root .wd-run-entry.wd-group {\n  padding-inline-start: 3px;\n  min-height: 36px;\n  gap: 1px;\n}\n.wd-root .wd-run-entry .wd-run-label {\n  display: flex;\n  flex: 1;\n  align-self: stretch;\n  align-items: center;\n  justify-content: flex-start;\n  text-align: start;\n  min-width: 0;\n  gap: 9px;\n  padding: 5px 2px;\n  font-size: 13px;\n}\n.wd-root .wd-run-entry .wd-run-label:disabled {\n  opacity: 1;\n}\n.wd-root .wd-run-entry .wd-run-label:hover:not(:disabled) {\n  background: none;\n}\n.wd-root .wd-run-entry .wd-run-copy {\n  display: block;\n  flex: 1;\n  min-width: 0;\n}\n.wd-root .wd-run-title,\n.wd-root .wd-run-filter span {\n  display: block;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n  overflow: hidden;\n}\n.wd-root .wd-run-prefix,\n.wd-root .wd-run-reason,\n.wd-root .wd-run-state,\n.wd-root .wd-log-muted {\n  color: var(--run-muted);\n}\n.wd-root .wd-run-reason {\n  display: block;\n  white-space: normal;\n  overflow-wrap: anywhere;\n  font-size: 11.5px;\n  margin-top: 2px;\n}\n.wd-root .wd-group .wd-run-title {\n  font-weight: 500;\n}\n.wd-root .wd-current .wd-run-title {\n  font-weight: 600;\n}\n.wd-root .wd-current .wd-run-prefix,\n.wd-root .wd-current .wd-run-actions button {\n  color: inherit;\n}\n.wd-root .wd-run-state {\n  font-size: 11px;\n  white-space: nowrap;\n}\n.wd-root .wd-run-count {\n  font:\n    12px/1.4 ui-monospace,\n    Menlo,\n    monospace;\n  color: var(--run-muted);\n  padding: 2px 6px;\n  border-radius: 5px;\n  white-space: nowrap;\n}\n.wd-root .wd-group.wd-live .wd-run-count {\n  color: var(--run-positive);\n  background: color-mix(in srgb, var(--run-positive) 11%, transparent);\n}\n.wd-root .wd-run-indicator {\n  display: inline-grid;\n  place-items: center;\n  width: 15px;\n  flex: none;\n  color: var(--run-positive);\n}\n.wd-root .wd-indicator {\n  display: inline-block;\n  border-radius: 50%;\n  width: 7px;\n  height: 7px;\n  flex: none;\n  border: 1px solid color-mix(in srgb, var(--run-muted) 70%, transparent);\n}\n.wd-root .wd-indicator[data-status='running'] {\n  border: none;\n  background: var(--run-positive);\n}\n.wd-root .wd-indicator:is([data-status='preparing'], [data-status='stopping']) {\n  border: none;\n  background: var(--accent);\n}\n.wd-root .wd-indicator[data-status='failed'] {\n  border: none;\n  background: var(--run-negative);\n}\n.wd-root .wd-run-state[data-status='failed'],\n.wd-root .wd-log-status[data-status='failed'] {\n  color: var(--run-negative);\n}\n.wd-root .wd-run-actions {\n  flex: none;\n  gap: 1px;\n}\n.wd-root .wd-run-actions button,\n.wd-root .wd-run-entry .wd-group-filter,\n.wd-root .wd-console .wd-log-toolbar button,\n.wd-root .wd-log-input button {\n  width: 27px;\n  height: 27px;\n  min-height: 27px;\n  padding: 0;\n  flex: none;\n  color: var(--run-muted);\n}\n.wd-root .wd-run-actions .wd-run-start,\n.wd-root .wd-log-status[data-status='running'] {\n  color: var(--run-positive);\n}\n.wd-root .wd-run-entry.wd-live .wd-group-filter,\n.wd-root .wd-group-filter[aria-pressed='true'],\n.wd-root .wd-log-input button {\n  color: var(--accent);\n}\n.wd-root .wd-run-actions .wd-run-restart svg {\n  width: 14px;\n  height: 14px;\n}\n/* Keep the buttons in keyboard order and reserve the same target positions on hover. */\n@media (hover: hover) and (pointer: fine) {\n  .wd-root .wd-run-entry.wd-live:not(.wd-group, .wd-current, :hover, :focus-within) .wd-run-actions {\n    opacity: 0;\n    pointer-events: none;\n  }\n}\n@media (hover: none) {\n  .wd-root .wd-run-actions button,\n  .wd-root .wd-run-entry .wd-group-filter,\n  .wd-root .wd-console .wd-log-toolbar button {\n    width: 32px;\n    height: 34px;\n  }\n  .wd-root .wd-run-entry {\n    min-height: 39px;\n  }\n}\n.wd-root .wd-console.wd-inline {\n  flex: 0 1 34%;\n  min-height: 112px;\n  padding: 0;\n  border-top: 1px solid var(--line);\n}\n.wd-root .wd-console.wd-inline.wd-maximized {\n  flex: 1 1 0;\n}\n.wd-root:has(> .wd-maximized) > .wd-runs,\n.wd-root :has(> .wd-maximized) > .wd-runs {\n  display: none;\n}\n.wd-root .wd-log-toolbar {\n  height: 40px;\n  flex: none;\n  padding: 0 10px 0 13px;\n  gap: 4px;\n}\n.wd-root .wd-log-toolbar > svg {\n  color: var(--accent);\n}\n.wd-root .wd-log-picker,\n.wd-root .wd-log-empty {\n  flex: 1;\n  min-width: 0;\n  margin-right: 4px;\n}\n.wd-root .wd-log-picker select {\n  appearance: none;\n  flex: 1;\n  min-width: 0;\n  width: 100%;\n  border: 0;\n  height: 29px;\n  padding: 0 18px 0 3px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n}\n.wd-root .wd-log-picker select:hover {\n  background: var(--soft);\n}\n.wd-root .wd-log-picker svg {\n  pointer-events: none;\n  color: var(--run-muted);\n  margin-left: -17px;\n  margin-right: 4px;\n}\n.wd-root .wd-log-picker option {\n  background: var(--surface, Canvas);\n  color: CanvasText;\n}\n.wd-root .wd-log-status {\n  white-space: nowrap;\n  color: var(--run-muted);\n  font-size: 12px;\n  gap: 6px;\n  flex: none;\n  padding-right: 4px;\n}\n.wd-root .wd-log-status .wd-indicator {\n  width: 6px;\n  height: 6px;\n}\n.wd-root .wd-console pre.wd-log-body {\n  min-height: 0;\n  flex: 1;\n  margin: 0;\n  padding: 10px 16px;\n  border-radius: 0;\n  border-block: 1px solid var(--line);\n  background: color-mix(in srgb, var(--soft) 60%, transparent);\n  color: inherit;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  font:\n    12px/1.78 ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  user-select: text;\n  tab-size: 2;\n}\n.wd-root .wd-log-body .wd-log-fold {\n  font-size: 12px;\n  padding: 0;\n  min-height: 23px;\n  gap: 4px;\n  color: var(--run-muted);\n}\n.wd-root .wd-log-body .wd-log-fold:hover:not(:disabled) {\n  color: var(--accent);\n  background: none;\n}\n.wd-root .wd-console form.wd-log-input {\n  height: 37px;\n  border-radius: 0;\n  flex: none;\n  gap: 7px;\n  padding: 0 11px;\n  color: var(--run-muted);\n}\n@container (max-width:375px) {\n  .wd-root .wd-run-tools {\n    padding: 8px 9px 5px;\n    gap: 6px;\n  }\n  .wd-root .wd-run-entry {\n    margin-inline: 4px;\n    gap: 2px;\n    padding-inline-start: 5px;\n  }\n  .wd-root .wd-run-entry .wd-run-label {\n    gap: 5px;\n    font-size: 12px;\n  }\n  .wd-root .wd-run-entry.wd-group {\n    padding-inline-start: 0;\n  }\n  .wd-root .wd-run-search {\n    padding-inline: 7px;\n    gap: 4px;\n  }\n  .wd-root button.wd-run-section {\n    padding-inline: 10px;\n  }\n  .wd-root .wd-log-toolbar {\n    gap: 1px;\n    padding-inline: 7px;\n  }\n  .wd-root .wd-log-status[data-status='running'] span {\n    display: none;\n  }\n  .wd-root .wd-log-status {\n    font-size: 11px;\n    gap: 3px;\n    padding-right: 1px;\n  }\n  .wd-root .wd-console pre.wd-log-body {\n    font-size: 11.5px;\n    padding: 8px 11px;\n  }\n  .wd-root .wd-log-picker select {\n    font-size: 12px;\n  }\n}\n\n.wd-root {\n  --surface: light-dark(#fff, #1d2028);\n  --sub: light-dark(#62718b, #b2bccf);\n  --green: light-dark(#107d59, #69dcb4);\n  --accent: light-dark(#355ccc, #95afff);\n  --soft: color-mix(in srgb, currentColor 5%, transparent);\n  background: var(--surface);\n}\n.wd-root.wd-body {\n  position: relative;\n  isolation: isolate;\n  container: wd / inline-size;\n  gap: 0;\n  padding: 0;\n  outline: none;\n}\n.wd-root .wd-top {\n  min-height: 44px;\n  flex: none;\n  padding: 5px 10px;\n  border-bottom: 1px solid var(--line);\n  border-radius: 0;\n  gap: 5px;\n}\n.wd-root .wd-top button {\n  gap: 4px;\n  color: var(--sub);\n  font-size: 12px;\n}\n.wd-root .wd-top button.wd-primary {\n  color: white;\n}\n.wd-root .wd-top .wd-grow {\n  gap: 7px;\n  flex: 0 1 auto;\n  color: inherit;\n  max-width: 65%;\n  font-size: 14px;\n  margin-right: auto;\n}\n.wd-root .wd-top .wd-grow svg:first-child {\n  color: var(--accent);\n}\n.wd-root .wd-active {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 12px;\n  color: var(--green);\n}\n.wd-root .wd-trigger {\n  border-color: var(--line);\n  padding: 4px 7px;\n}\n.wd-root .wd-space,\n.wd-root .wd-main {\n  display: flex;\n  position: relative;\n  min-height: 0;\n  min-width: 0;\n  flex: 1;\n  overflow: hidden;\n}\n.wd-root .wd-main {\n  flex-direction: column;\n}\n.wd-root .wd-shade,\n.wd-root .wd-shade:hover:not(:disabled) {\n  position: absolute;\n  inset: 0;\n  z-index: 2;\n  background: rgba(27, 53, 96, 0.08);\n  border: 0;\n  border-radius: 0;\n  cursor: default;\n}\n.wd-root .wd-explorer {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  position: absolute;\n  z-index: 3;\n  top: 4px;\n  left: 8px;\n  bottom: 10px;\n  width: min(288px, calc(100% - 34px));\n  border-radius: 12px;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  box-shadow:\n    0 8px 32px #142c5524,\n    0 1px 5px #142c5512;\n  padding: 5px 8px 0;\n  min-height: 0;\n  min-width: 0;\n}\n.wd-root .wd-pinned .wd-explorer {\n  position: relative;\n  inset: auto;\n  flex: 0 0 min(38%, 290px);\n  border: 0;\n  border-right: 1px solid var(--line);\n  border-radius: 0;\n  box-shadow: none;\n}\n.wd-root .wd-explorer > .wd-row {\n  flex: none;\n  padding-left: 4px;\n  font-size: 12px;\n  gap: 1px;\n}\n.wd-root .wd-explorer > .wd-row button {\n  color: var(--sub);\n}\n.wd-root .wd-explorer > .wd-row button[aria-pressed='true'],\n.wd-root .wd-top .wd-trigger[aria-expanded='true'],\n.wd-root .wd-highlight {\n  color: var(--accent);\n  background: color-mix(in srgb, var(--accent) 11%, transparent);\n}\n.wd-root .wd-query {\n  color: var(--sub);\n  display: flex;\n  align-items: center;\n  background: var(--soft);\n  padding: 0 8px;\n  gap: 6px;\n  border-radius: 7px;\n  flex: none;\n  margin: 0 2px;\n}\n.wd-root .wd-query input {\n  padding: 5px 0;\n  border: none;\n  outline: none;\n  flex: 1;\n  font-size: 12px;\n  height: 31px;\n}\n.wd-root .wd-query:focus-within {\n  box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 60%, transparent);\n}\n.wd-root .wd-tree {\n  margin: 2px -2px 0;\n  overflow-anchor: none;\n  padding: 0 2px 4px;\n}\n.wd-root .wd-node {\n  font-size: 12.5px;\n  gap: 0;\n  min-height: 29px;\n}\n.wd-root .wd-node .wd-grow {\n  gap: 6px;\n  min-height: 29px;\n}\n.wd-root .wd-node button[aria-expanded] svg:first-child {\n  color: var(--sub);\n}\n.wd-root .wd-node button[aria-expanded] svg:nth-child(2) {\n  color: var(--accent);\n}\n.wd-root .wd-node.wd-first button[aria-expanded] {\n  font-weight: 600;\n}\n.wd-root .wd-node .wd-ref {\n  font-size: 12px;\n  min-width: 24px;\n  color: var(--sub);\n}\n.wd-root .wd-suffix {\n  display: inline-flex;\n  justify-content: center;\n  align-items: center;\n  flex: none;\n  width: 16px;\n  font:\n    600 10px/1.2 ui-monospace,\n    monospace;\n  color: var(--accent);\n  margin-left: 17px;\n}\n.wd-root .ext-vue {\n  color: var(--green);\n}\n.wd-root :is(.ext-json, .ext-js) {\n  color: light-dark(#a15c0b, #f5bc72);\n}\n.wd-root .wd-explorer footer {\n  display: flex;\n  gap: 6px;\n  align-items: center;\n  justify-content: space-between;\n  font-size: 12px;\n  min-height: 36px;\n  border-top: 1px solid var(--line);\n  color: var(--sub);\n  margin: 0 -8px;\n  padding: 0 8px;\n}\n.wd-root .wd-explorer footer button {\n  color: var(--accent);\n}\n.wd-root kbd {\n  padding: 0 4px;\n  color: var(--sub);\n  font-size: 11px;\n  border-radius: 4px;\n  border: 1px solid var(--line);\n}\n@container wd (max-width:460px) {\n  .wd-root .wd-top {\n    gap: 1px;\n    padding-inline: 6px;\n  }\n  .wd-root .wd-pinned .wd-explorer {\n    flex-basis: 46%;\n    padding-inline: 4px;\n  }\n  .wd-root .wd-pinned kbd {\n    display: none;\n  }\n  .wd-root .wd-pinned .wd-suffix {\n    margin-left: 0;\n  }\n  .wd-root .wd-pinned .wd-node {\n    padding-left: 0 !important;\n  }\n  .wd-root .wd-pinned footer {\n    margin: 0;\n    padding: 0;\n  }\n  .wd-root .wd-pinned .wd-node .wd-grow {\n    gap: 3px;\n  }\n}\n@container wd (max-width:340px) {\n  .wd-root .wd-active,\n  .wd-root .wd-pinned .wd-explorer strong,\n  .wd-root .wd-pinned footer span {\n    display: none;\n  }\n  .wd-root .wd-top button {\n    padding-inline: 4px;\n  }\n  .wd-root .wd-pinned .wd-explorer > .wd-row {\n    justify-content: space-between;\n  }\n}\n";
    const icons = {
      desk: "M3 6H9L11 8H21V20H3ZM10 11V17L15 14Z",
      play: "M6 4L20 12L6 20Z",
      stop: "M5 5H19V19H5Z",
      refresh: "M4 11A8 8 0 1 1 6 18M4 4V11H11",
      down: "M6 9L12 15L18 9",
      right: "M9 6L15 12L9 18",
      file: "M5 3H14L19 8V21H5ZM14 3V9H19",
      folder: "M2 5H9L11 7H22V20H2Z",
      back: "M20 12H4M10 6L4 12L10 18",
      close: "M6 6L18 18M18 6L6 18",
      dock: "M3 4H21V20H3ZM3 13H21",
      term: "M3 5L10 12L3 19M12 19H21",
      plus: "M12 5V19M5 12H19",
      tree: "M3 4h18v16H3zM10 4v16M6 8h1M6 12h1",
      search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z M16 16l5 5",
      pin: "M15 3l6 6-4 1-4 5v4l-8-8h4l5-4zM9 15l-6 6",
      fold: "M7 3h14v14M3 7h14v14H3z M7 14h6",
      copy: "M8 8h13v13H8zM16 5V3H3v13h2",
      edit: "M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4"
    };
    function Icon({ name = "desk", size = 16 }) {
      return /* @__PURE__ */ React.createElement(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: ["play", "stop"].includes(name) ? "currentColor" : "none",
          stroke: "currentColor",
          strokeWidth: "1.75",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": "true"
        },
        /* @__PURE__ */ React.createElement("path", { d: icons[name] })
      );
    }
    function Button({ label, icon, children, ...props }) {
      return /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": label, title: label, ...props }, icon && /* @__PURE__ */ React.createElement(Icon, { name: icon }), children);
    }
    const active = (row) => ["running", "preparing", "stopping"].includes(row?.status);
    const sessions = /* @__PURE__ */ new Map();
    let api, t, dock, sidebar;
    function recent() {
      try {
        return JSON.parse(localStorage.getItem(kind) || "[]").filter((x) => typeof x === "string");
      } catch {
        return [];
      }
    }
    const cleanLog = (s) => s.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, "").replace(/\r(?!\n)/g, "\n");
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
        error: "",
        log: "",
        selected: "",
        tree: 0
      };
      const listeners = /* @__PURE__ */ new Set();
      let sequence = 0, timer, pending = false, started = false;
      const patch = (fields) => {
        state = { ...state, ...fields };
        listeners.forEach((f) => f());
      };
      const fail = (e) => patch({ error: e.message || String(e) });
      const call = (op, params = {}) => api(op, { file: state.ws?.file, key: state.ws?.key, ...params });
      async function poll() {
        if (!state.ws || pending || !listeners.size) return;
        const seq = sequence, id = state.selected;
        pending = true;
        try {
          const data = await call("status", { id });
          if (seq === sequence && id === state.selected)
            patch({ ...data, log: cleanLog(data.log), connectionError: "" });
        } catch (e) {
          if (seq === sequence) patch({ connectionError: e.message });
        } finally {
          pending = false;
        }
      }
      async function open(file) {
        if (!file || state.busy) return;
        const prev = state.ws?.file;
        ++sequence;
        patch({ busy: true, error: "" });
        try {
          const ws = await api("open", { file });
          workspaceFor(sessionId, ws).refresh(ws);
          const history = [ws.file, ...recent().filter((x) => x !== ws.file)].slice(0, 12);
          try {
            localStorage.setItem(kind, JSON.stringify(history));
            sessionStorage.setItem(kind + sessionId, ws.file);
          } catch {
          }
          patch({
            ws,
            recent: history,
            chooser: false,
            items: [],
            warnings: [],
            tree: state.tree + 1,
            ...ws.file !== prev ? { runs: [], selected: "", log: "", console: false } : {}
          });
          patch(await call("catalog"));
          await poll();
        } catch (e) {
          fail(e);
        } finally {
          patch({ busy: false });
        }
      }
      async function run(op, id, text) {
        if (state.busy) return;
        const it = state.items.find((i) => i.id === id);
        const row = state.runs.find((i) => i.id === id);
        const group = state.items.find((i) => i.id === row?.groupId);
        if (op === "stop" && group?.stopAll && state.runs.filter((r) => r.groupId === group.id && active(r)).length > 1 && !confirm(t("将联动停止整个组合", "Stop all members of") + "「" + group.name + "」？"))
          return;
        patch({ busy: true, error: "" });
        ++sequence;
        try {
          const { runs } = await call(op, { id, text, revision: state.revision });
          patch({ runs });
          if (["start", "restart"].includes(op)) {
            const next = it.kind === "compound" ? runs.find((r) => r.groupId === id && active(r))?.id || it.members[0] : id;
            patch({ selected: next, log: "", console: true });
          }
          await poll();
          return true;
        } catch (e) {
          fail(e);
        } finally {
          patch({ busy: false });
        }
      }
      function showBottom() {
        try {
          dock.openTab({ type: bottom, target: "bottom", reveal: true }, { sessionId });
          patch({ console: false });
        } catch {
          patch({ console: true });
        }
      }
      function discover() {
        api("discover", {}).then((x) => patch({ ...x, recent: recent() })).catch(fail);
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
          patch({ selected: id, console: true, log: "" });
          poll();
        },
        subscribe(fn) {
          listeners.add(fn);
          if (!started) {
            started = true;
            discover();
            let last;
            try {
              last = sessionStorage.getItem(kind + sessionId);
            } catch {
            }
            if (last || state.recent[0]) open(last || state.recent[0]);
          }
          if (listeners.size === 1) {
            poll();
            timer = setInterval(() => {
              if (!document.hidden) poll();
            }, 1100);
          }
          return () => {
            listeners.delete(fn);
            if (!listeners.size) clearInterval(timer);
          };
        }
      };
    }
    function useDesk(sessionId) {
      if (!sessions.has(sessionId)) sessions.set(sessionId, createModel(sessionId));
      const m = sessions.get(sessionId);
      return [m, useSyncExternalStore(m.subscribe, m.get)];
    }
    function Chooser({ m, s }) {
      const [path, setPath] = useState("");
      const paths = [.../* @__PURE__ */ new Set([...s.recent, ...s.paths])];
      return /* @__PURE__ */ React.createElement("div", { className: "wd-scroll wd-choose" }, /* @__PURE__ */ React.createElement("h3", null, t("打开工作区", "Open workspace")), /* @__PURE__ */ React.createElement("p", null, t(
        "选择可信的 .code-workspace 文件。启动命令会以本机用户身份运行。",
        "Choose a trusted .code-workspace. Commands run as your local user."
      )), s.pick && /* @__PURE__ */ React.createElement(
        "button",
        {
          className: "wd-primary",
          disabled: s.busy,
          onClick: async () => {
            try {
              const { file } = await api("pick", {});
              if (file) m.open(file);
            } catch (e) {
              m.fail(e);
            }
          }
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "folder" }),
        t("选择文件…", "Choose file…")
      ), /* @__PURE__ */ React.createElement(
        "form",
        {
          onSubmit: (e) => {
            e.preventDefault();
            m.open(path.trim());
          }
        },
        /* @__PURE__ */ React.createElement(
          "input",
          {
            "aria-label": t("工作区路径", "Workspace path"),
            placeholder: "~/Projects/app.code-workspace",
            value: path,
            onChange: (e) => setPath(e.target.value)
          }
        ),
        /* @__PURE__ */ React.createElement("button", { disabled: !path.trim() || s.busy }, t("打开", "Open"))
      ), !!paths.length && /* @__PURE__ */ React.createElement("h4", null, t("最近及附近的工作区", "Recent and nearby")), paths.map((f) => /* @__PURE__ */ React.createElement("button", { className: "wd-path", title: f, key: f, disabled: s.busy, onClick: () => m.open(f) }, /* @__PURE__ */ React.createElement(Icon, null), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, f.split("/").pop().replace(/\.code-workspace$/, "")), /* @__PURE__ */ React.createElement("small", null, f)))));
    }
    const statusText = (status) => ({
      running: t("运行中", "Running"),
      preparing: t("准备中", "Preparing"),
      stopping: t("停止中", "Stopping"),
      failed: t("失败", "Failed"),
      exited: t("已结束", "Exited"),
      stopped: t("已停止", "Stopped")
    })[status] || "";
    function RunIcon({ name, size = 15 }) {
      const paths = {
        search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z M16 16l5 5",
        group: "M12 3l10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5",
        signal: "M5 9v6 M12 4v16 M19 7v10",
        play: "M6 4l14 8-14 8z",
        expand: "M4 10V4h6M14 4h6v6 M4 14v6h6 M14 20h6v-6",
        shrink: "M4 10h6V4M14 4v6h6 M4 14h6v6 M14 20v-6h6",
        send: "M20 5v8H4 M10 7l-6 6 6 6"
      };
      return /* @__PURE__ */ React.createElement(
        "svg",
        {
          "aria-hidden": "true",
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: name === "signal" ? 2.5 : 1.7,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        },
        /* @__PURE__ */ React.createElement("path", { d: paths[name] })
      );
    }
    function Runs({ m, s }) {
      const [query, setQuery] = useState("");
      const [folded, setFolded] = useState({});
      const [filterId, setFilterId] = useState("");
      const configs = new Map(s.items.map((item) => [item.id, item]));
      const history = new Map(s.runs.map((run) => [run.id, run]));
      const live = s.runs.filter(active);
      const orphans = live.filter((r) => !configs.has(r.id)).map((r) => ({ ...r, kind: "launch" }));
      const filter = configs.get(filterId);
      const search = query.trim().toLowerCase();
      const items = [...s.items, ...orphans].filter(
        (i) => i.name.toLowerCase().includes(search) && (!filter || i.kind === "compound" || filter.members?.includes(i.id))
      );
      const sections = {
        compound: t("组合启动", "Groups"),
        launch: t("启动配置", "Launch"),
        task: t("任务", "Tasks")
      };
      function filterBy(item) {
        setFilterId(filter === item ? "" : item.id);
        setQuery("");
        setFolded((prev) => ({ ...prev, launch: false }));
      }
      function renderItem(item) {
        const group = item.kind === "compound";
        const members = group ? s.runs.filter((r) => r.groupId === item.id) : [];
        const liveCount = members.filter(active).length;
        const row = group ? members.find(active) || members[0] : history.get(item.id);
        const running = active(row);
        const selected = !group && s.selected === item.id;
        const status = group ? `${liveCount}/${item.members?.length || 0}` : statusText(row?.status);
        const detail = group ? item.members?.map((id) => configs.get(id)?.name).join("\n") : item.cwd;
        const title = [item.name, status, item.reason || detail].filter(Boolean).join("\n");
        const prefix = !group && item.name.match(/^[^:：]+[:：]\s*/)?.[0];
        const label = group ? item.name.replace(/^启动(?=.+)/, "") : item.name.slice(prefix?.length || 0);
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: item.id,
            className: `wd-run-entry${group ? " wd-group" : ""}${selected ? " wd-current" : ""}${running ? " wd-live" : ""}`
          },
          group ? /* @__PURE__ */ React.createElement(
            Button,
            {
              label: t("筛选组合成员", "Filter by group") + " " + item.name,
              className: "wd-group-filter",
              "aria-pressed": filter === item,
              onClick: () => filterBy(item),
              disabled: !item.members?.length
            },
            /* @__PURE__ */ React.createElement(RunIcon, { name: "group" })
          ) : null,
          /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "wd-run-label",
              title,
              "aria-label": item.name,
              "aria-current": selected || void 0,
              disabled: !row && (!group || !item.members?.length),
              onClick: () => row ? m.select(row.id) : filterBy(item)
            },
            !group && /* @__PURE__ */ React.createElement("span", { className: "wd-run-indicator" }, selected && running ? /* @__PURE__ */ React.createElement(RunIcon, { name: "signal", size: 14 }) : /* @__PURE__ */ React.createElement("i", { className: "wd-indicator", "data-status": row?.status })),
            /* @__PURE__ */ React.createElement("span", { className: "wd-run-copy" }, /* @__PURE__ */ React.createElement("span", { className: "wd-run-title" }, prefix && /* @__PURE__ */ React.createElement("span", { className: "wd-run-prefix" }, prefix), label), item.reason && /* @__PURE__ */ React.createElement("span", { className: "wd-run-reason" }, item.reason)),
            group ? /* @__PURE__ */ React.createElement("span", { className: "wd-run-count" }, status) : row && row.status !== "running" && /* @__PURE__ */ React.createElement("span", { className: "wd-run-state", "data-status": row.status }, status)
          ),
          /* @__PURE__ */ React.createElement("div", { className: "wd-run-actions" }, running && /* @__PURE__ */ React.createElement(
            Button,
            {
              className: "wd-run-restart",
              label: t("重启", "Restart") + " " + item.name,
              icon: "refresh",
              disabled: !item.runnable || s.busy,
              onClick: () => m.run("restart", item.id)
            }
          ), /* @__PURE__ */ React.createElement(
            Button,
            {
              className: running ? "wd-run-stop" : "wd-run-start",
              label: (running ? t("停止", "Stop") : t("启动", "Run")) + " " + item.name,
              disabled: s.busy || !running && !item.runnable,
              onClick: () => m.run(running ? "stop" : "start", item.id)
            },
            running ? /* @__PURE__ */ React.createElement(Icon, { name: "stop", size: 12 }) : /* @__PURE__ */ React.createElement(RunIcon, { name: "play", size: 14 })
          ))
        );
      }
      return /* @__PURE__ */ React.createElement("div", { className: "wd-runs" }, /* @__PURE__ */ React.createElement("div", { className: "wd-run-tools" }, /* @__PURE__ */ React.createElement("label", { className: "wd-run-search" }, /* @__PURE__ */ React.createElement(RunIcon, { name: "search" }), /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "search",
          "aria-label": t("筛选配置", "Filter configurations"),
          placeholder: t("筛选启动配置", "Filter configurations"),
          value: query,
          onChange: (e) => {
            setQuery(e.target.value);
            setFolded({});
          }
        }
      )), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "wd-run-stop-all",
          disabled: s.busy || !live.length,
          onClick: () => {
            if (confirm(t("停止这个工作区内的全部运行？", "Stop everything in this workspace?")))
              m.run("stopAll");
          }
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "stop", size: 12 }),
        t("全部停止", "Stop all")
      )), filter && /* @__PURE__ */ React.createElement(
        Button,
        {
          className: "wd-run-filter",
          label: t("清除分组筛选", "Clear group filter"),
          onClick: () => setFilterId("")
        },
        /* @__PURE__ */ React.createElement("span", null, filter.name),
        /* @__PURE__ */ React.createElement(Icon, { name: "close", size: 13 })
      ), /* @__PURE__ */ React.createElement("div", { className: "wd-run-list" }, s.warnings.map((msg, i) => /* @__PURE__ */ React.createElement("p", { key: i }, msg)), !items.length && /* @__PURE__ */ React.createElement("p", null, search || filter ? t("没有匹配项", "No matches") : t("未找到启动配置或任务。", "No launch configurations or tasks.")), Object.entries(sections).map(([kind2, label]) => {
        const list = items.filter((i) => i.kind === kind2);
        if (!list.length) return null;
        const closed = folded[kind2];
        return /* @__PURE__ */ React.createElement("section", { key: kind2 }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "wd-run-section",
            "aria-expanded": !closed,
            onClick: () => setFolded((prev) => ({ ...prev, [kind2]: !closed }))
          },
          /* @__PURE__ */ React.createElement(Icon, { name: closed ? "right" : "down", size: 13 }),
          label,
          /* @__PURE__ */ React.createElement("span", null, list.length)
        ), !closed && list.map(renderItem));
      })));
    }
    function RunLog({ text }) {
      const [expanded, setExpanded] = useState(false);
      const chunks = React.useMemo(() => {
        const parts = [];
        let offset = 0;
        const network = /^(?:[ \t]*(?:[➜→][ \t]*)?Network:[ \t]+https?:\/\/\S+[ \t]*\r?(?:\n|$)){2,}/gm;
        for (const match of text.matchAll(network)) {
          parts.push(text.slice(offset, match.index), {
            text: match[0],
            count: match[0].split("Network:").length - 1
          });
          offset = match.index + match[0].length;
        }
        parts.push(text.slice(offset));
        return parts;
      }, [text]);
      if (!text) return /* @__PURE__ */ React.createElement("span", { className: "wd-log-muted" }, t("等待进程输出…", "Waiting for output…"));
      return chunks.map(
        (chunk, i) => typeof chunk === "string" ? chunk : /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, /* @__PURE__ */ React.createElement(
          "button",
          {
            className: "wd-log-fold",
            type: "button",
            "aria-expanded": expanded,
            onClick: () => setExpanded((prev) => !prev)
          },
          /* @__PURE__ */ React.createElement(Icon, { name: expanded ? "down" : "right", size: 12 }),
          expanded ? t("收起", "Collapse") : t("展开", "Show"),
          " ",
          chunk.count,
          " ",
          t("个网络地址", "network addresses")
        ), "\n", expanded && chunk.text)
      );
    }
    function RunInput({ m, s, row }) {
      const [line, setLine] = useState("");
      return /* @__PURE__ */ React.createElement(
        "form",
        {
          className: "wd-log-input",
          onSubmit: async (e) => {
            e.preventDefault();
            if (!s.busy && await m.run("input", row.id, line + "\n")) setLine("");
          }
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "right", size: 14 }),
        /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "text",
            autoComplete: "off",
            spellCheck: false,
            maxLength: 16383,
            "aria-label": t("标准输入", "Standard input"),
            placeholder: t("发送一行到进程", "Send a line to the process"),
            disabled: s.busy,
            value: line,
            onChange: (e) => setLine(e.target.value)
          }
        ),
        /* @__PURE__ */ React.createElement("button", { type: "submit", disabled: s.busy, "aria-label": t("发送", "Send"), title: t("发送", "Send") }, /* @__PURE__ */ React.createElement(RunIcon, { name: "send" }))
      );
    }
    function Console({ m, s, inline = false }) {
      const [maximized, setMaximized] = useState(false);
      const pre = useRef(null), follow = useRef(true);
      const row = s.runs.find((r) => r.id === s.selected) || s.runs[0];
      const processKey = `${s.ws?.file || ""}:${row?.id || ""}`;
      useEffect(() => {
        follow.current = true;
        if (row && row.id !== s.selected) m.patch({ selected: row.id, log: "" });
      }, [processKey, s.selected]);
      useEffect(() => {
        if (pre.current && follow.current) pre.current.scrollTop = pre.current.scrollHeight;
      }, [s.log, processKey, maximized]);
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "wd-console" + (inline ? " wd-inline" : "") + (inline && maximized ? " wd-maximized" : "")
        },
        /* @__PURE__ */ React.createElement("div", { className: "wd-log-toolbar" }, /* @__PURE__ */ React.createElement(Icon, { name: "term", size: 15 }), row ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "wd-log-picker" }, /* @__PURE__ */ React.createElement(
          "select",
          {
            title: row.name,
            "aria-label": t("进程日志", "Process output"),
            value: row.id,
            onChange: (e) => m.patch({ selected: e.target.value, log: "" })
          },
          s.runs.map((r) => /* @__PURE__ */ React.createElement("option", { key: r.id, value: r.id }, r.name))
        ), /* @__PURE__ */ React.createElement(Icon, { name: "down", size: 13 })), /* @__PURE__ */ React.createElement("span", { className: "wd-log-status", "data-status": row.status, title: statusText(row.status) }, /* @__PURE__ */ React.createElement("i", { className: "wd-indicator", "data-status": row.status }), /* @__PURE__ */ React.createElement("span", null, statusText(row.status), " ", row.exitCode ?? "")), active(row) && /* @__PURE__ */ React.createElement(
          Button,
          {
            className: "wd-run-stop",
            label: t("停止进程", "Stop process"),
            disabled: s.busy,
            onClick: () => m.run("stop", row.id)
          },
          /* @__PURE__ */ React.createElement(Icon, { name: "stop", size: 12 })
        )) : /* @__PURE__ */ React.createElement("span", { className: "wd-log-empty" }, t("暂无进程", "No processes")), inline && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
          Button,
          {
            label: maximized ? t("还原日志", "Restore output") : t("放大日志", "Expand output"),
            "aria-pressed": maximized,
            onClick: () => setMaximized((prev) => !prev)
          },
          /* @__PURE__ */ React.createElement(RunIcon, { name: maximized ? "shrink" : "expand" })
        ), dock && /* @__PURE__ */ React.createElement(Button, { label: t("移到底部", "Dock below"), icon: "dock", onClick: m.showBottom }), /* @__PURE__ */ React.createElement(
          Button,
          {
            label: t("收起输出", "Hide output"),
            icon: "close",
            onClick: () => m.patch({ console: false })
          }
        ))),
        /* @__PURE__ */ React.createElement(
          "pre",
          {
            ref: pre,
            className: "wd-log-body",
            tabIndex: 0,
            "aria-label": t("运行输出", "Run output"),
            onScroll: (e) => {
              const el = e.currentTarget;
              follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
            }
          },
          /* @__PURE__ */ React.createElement(RunLog, { key: processKey, text: s.log || "" })
        ),
        row?.canInput && /* @__PURE__ */ React.createElement(RunInput, { key: processKey, m, s, row })
      );
    }
    const libraries = /* @__PURE__ */ new Map();
    const nodeKey = (node) => `${node.root}:${node.path}`;
    const encodeSegment = (s) => encodeURIComponent(s).replace(/%3A/gi, ":");
    function fileAddress(sessionId, path) {
      return `dsh-resource://file/session/${encodeSegment(sessionId)}/${path.split("/").map(encodeSegment).join("/")}`;
    }
    function useNativeFiles(sessionId, ws) {
      const tabs = sidebar.openTabs;
      const records = useSyncExternalStore(tabs.subscribe, tabs.getSnapshot);
      return React.useMemo(() => {
        const prefixes = ws.folders.map((f) => fileAddress(sessionId, f.path.replace(/\/$/, "") + "/"));
        const files = /* @__PURE__ */ new Map();
        for (const tab of records) {
          if (tab.sessionId === sessionId && prefixes.some((prefix) => tab.contentId.startsWith(prefix)))
            files.set(tab.contentId, tab.tabId);
        }
        return files;
      }, [records, ws, sessionId]);
    }
    function workspaceFor(sessionId, ws) {
      const key = JSON.stringify([sessionId, ws.file, ws.revision]);
      if (!libraries.has(key)) libraries.set(key, makeLibrary(ws, sessionId));
      return libraries.get(key);
    }
    function makeLibrary(ws, sessionId) {
      const listeners = /* @__PURE__ */ new Set(), expanded = /* @__PURE__ */ new Map();
      let state = { ws, visible: false, pinned: false, query: "", results: null, problem: "", change: 0 };
      function patch(fields = {}) {
        state = { ...state, ...fields, change: state.change + 1 };
        listeners.forEach((fn) => fn());
      }
      function call(op, data) {
        return api(op, { file: state.ws.file, key: state.ws.key, ...data });
      }
      const fail = (e) => patch({ problem: e.message || String(e) });
      const scroll = { tree: 0, search: 0 };
      function resetTree() {
        expanded.clear();
        scroll.tree = 0;
        scroll.search = 0;
        patch({ query: "", results: null, problem: "" });
      }
      function toggle(node) {
        const id = nodeKey(node);
        if (expanded.has(id)) {
          expanded.delete(id);
          patch();
          return;
        }
        const pending = {};
        expanded.set(id, pending);
        patch();
        call("list", { root: node.root, path: node.path }).then(
          (data) => {
            if (expanded.get(id) === pending) {
              expanded.set(id, data);
              patch();
            }
          },
          (e) => {
            if (expanded.get(id) === pending) {
              expanded.delete(id);
              fail(e);
            }
          }
        );
      }
      function open(tab, address, foreground) {
        try {
          if (tab.signal.aborted || sidebar.mounted.getSnapshot() !== sessionId) return;
          const found = sidebar.openTabs.getSnapshot().find((f) => f.sessionId === sessionId && f.contentId === address);
          if (found) {
            if (foreground) sidebar.focus(found.tabId);
          } else {
            tab.actions.openResource(address);
            if (!foreground && !tab.signal.aborted && sidebar.mounted.getSnapshot() === sessionId)
              sidebar.focus(tab.id);
          }
          patch({ last: address, problem: "" });
        } catch (e) {
          fail(e);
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
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        refresh(ws2) {
          patch({ ws: ws2 });
          resetTree();
        }
      };
    }
    function mention(inputActions, path, lib) {
      const text = (/[\s"]/u.test(path) ? '@"' + path.replaceAll('"', '\\"') + '"' : "@" + path) + " ";
      if (!inputActions?.insertText(text, inputActions.captureInsertion()))
        lib.fail(Error(t("无法插入引用", "Could not insert reference")));
    }
    function NodeRow({ lib, node, tab, files, level = 0, search = false, inputActions }) {
      const { ws } = lib.get(), id = nodeKey(node), children = lib.expanded.get(id);
      const path = ws.folders[node.root].path.replace(/\/$/, "") + "/" + node.path;
      const address = node.dir ? null : fileAddress(lib.sessionId, path);
      const opened = files.has(address);
      const props = { lib, tab, files, inputActions };
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "wd-node wd-row" + (opened && lib.get().last === address ? " wd-highlight" : "") + (!level ? " wd-first" : ""),
          style: { paddingLeft: Math.min(level, 9) * 14 }
        },
        /* @__PURE__ */ React.createElement(
          "button",
          {
            className: "wd-grow",
            disabled: node.exists === false,
            "aria-expanded": node.dir ? !!children : void 0,
            title: node.dir ? path : path + "\n" + t("单击后台打开，双击查看", "Click to open in background, double-click to view"),
            "aria-label": node.name,
            onClick: (e) => node.dir ? lib.toggle(node) : lib.open(tab, address, e.detail === 2 || e.shiftKey)
          },
          node.dir ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon, { name: children ? "down" : "right", size: 13 }), /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 15 })) : /* @__PURE__ */ React.createElement(
            "span",
            {
              className: "wd-suffix ext-" + node.name.split(".").pop().replace(/\W/g, "").slice(0, 8).toLowerCase()
            },
            fileGlyph(node.name)
          ),
          /* @__PURE__ */ React.createElement("span", { className: "wd-name" }, node.name, node.exists === false ? " · " + t("目录不存在", "Missing") : "", search && /* @__PURE__ */ React.createElement("small", null, ws.folders[node.root].name, "/", node.path)),
          opened && /* @__PURE__ */ React.createElement("span", { className: "wd-accent", title: t("已打开", "Open") }, "•")
        ),
        !node.dir && /* @__PURE__ */ React.createElement(
          Button,
          {
            className: "wd-ref",
            label: t("引用到对话 ", "Mention ") + node.name,
            onClick: () => mention(inputActions, path, lib)
          },
          "@"
        )
      ), children && (!children.entries ? /* @__PURE__ */ React.createElement("small", null, "…") : /* @__PURE__ */ React.createElement(React.Fragment, null, children.entries.map((child) => /* @__PURE__ */ React.createElement(NodeRow, { key: nodeKey(child), ...props, node: child, level: level + 1 })), !children.entries.length && /* @__PURE__ */ React.createElement("small", null, t("空目录", "Empty directory")), children.truncated && /* @__PURE__ */ React.createElement("small", null, t("仅显示前 1000 项", "Showing first 1,000 items")))));
    }
    function fileGlyph(name) {
      return {
        js: "JS",
        jsx: "JS",
        ts: "TS",
        tsx: "TS",
        vue: "V",
        json: "{}",
        py: "Py",
        md: "M",
        css: "#",
        html: "<>"
      }[name.split(".").pop().toLowerCase()] || /* @__PURE__ */ React.createElement(Icon, { name: "file", size: 14 });
    }
    function Explorer({ lib, tab, inputActions, hide, visible }) {
      const files = useNativeFiles(lib.sessionId, lib.get().ws);
      const { query, results, pinned, ws } = lib.get(), list = useRef(null), field = useRef(null);
      const searching = !!query.trim(), mode = searching ? "search" : "tree";
      useEffect(() => {
        if (!searching || results) return;
        let alive = true;
        const timer = setTimeout(
          () => lib.call("search", { query }).then(
            (data) => {
              if (alive) lib.patch({ results: data });
            },
            (e) => {
              if (alive) {
                lib.patch({ results: { entries: [] } });
                lib.fail(e);
              }
            }
          ),
          200
        );
        return () => {
          alive = false;
          clearTimeout(timer);
        };
      }, [lib, query, results, searching]);
      React.useLayoutEffect(() => {
        if (visible && list.current) list.current.scrollTop = lib.scroll[mode];
      }, [visible, mode, results, lib]);
      React.useLayoutEffect(() => {
        if (visible && !pinned) field.current?.focus({ preventScroll: true });
      }, [visible, pinned]);
      const nodes = searching ? results?.entries : ws.folders.map((f, root) => ({ ...f, dir: true, path: "", root }));
      return /* @__PURE__ */ React.createElement("aside", { className: "wd-explorer", "aria-label": t("目录树", "Explorer") }, /* @__PURE__ */ React.createElement("div", { className: "wd-row" }, /* @__PURE__ */ React.createElement("strong", { className: "wd-name" }, t("目录树", "Explorer"), " ", /* @__PURE__ */ React.createElement("span", { className: "wd-muted" }, ws.folders.length)), /* @__PURE__ */ React.createElement(Button, { label: t("刷新目录并折叠", "Refresh and collapse"), icon: "fold", onClick: lib.resetTree }), /* @__PURE__ */ React.createElement(
        Button,
        {
          icon: "pin",
          label: pinned ? t("取消固定", "Unpin") : t("固定目录", "Pin explorer"),
          "aria-pressed": pinned,
          onClick: () => lib.patch({ pinned: !pinned })
        }
      ), /* @__PURE__ */ React.createElement(Button, { label: t("关闭目录", "Close explorer"), icon: "close", onClick: hide })), /* @__PURE__ */ React.createElement("label", { className: "wd-query" }, /* @__PURE__ */ React.createElement(Icon, { name: "search", size: 14 }), /* @__PURE__ */ React.createElement(
        "input",
        {
          ref: field,
          type: "search",
          "aria-label": t("搜索文件", "Search files"),
          placeholder: t("搜索文件", "Search files"),
          value: query,
          onChange: (e) => {
            lib.scroll.search = 0;
            lib.patch({ query: e.target.value, results: null });
          }
        }
      )), /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "wd-scroll wd-tree",
          ref: list,
          onScroll: (e) => {
            lib.scroll[mode] = e.currentTarget.scrollTop;
          }
        },
        nodes?.map((node) => /* @__PURE__ */ React.createElement(NodeRow, { key: nodeKey(node), ...{ lib, tab, files, node, inputActions, search: searching } })),
        !nodes?.length && /* @__PURE__ */ React.createElement("p", null, nodes ? t("没有匹配的文件", "No matches") : t("搜索中…", "Searching…")),
        searching && results?.truncated && /* @__PURE__ */ React.createElement("p", null, t("仅显示部分结果，请缩小搜索范围", "Partial results. Refine the search."))
      ), /* @__PURE__ */ React.createElement("footer", null, /* @__PURE__ */ React.createElement("span", null, t("已打开 ", "Open "), files.size), /* @__PURE__ */ React.createElement("button", { "aria-label": t("收起目录", "Hide explorer"), onClick: hide }, t("收起目录", "Hide explorer"), " ", /* @__PURE__ */ React.createElement("kbd", null, "Esc"))));
    }
    function Desk({ sessionId, inputActions, useTabInfo }) {
      const [m, s] = useDesk(sessionId), { tab } = useTabInfo();
      if (s.chooser || !s.ws)
        return /* @__PURE__ */ React.createElement("div", { className: "wd-root" }, /* @__PURE__ */ React.createElement("style", null, css), s.ws && /* @__PURE__ */ React.createElement(
          Button,
          {
            label: t("返回工作台", "Back to desk"),
            icon: "back",
            onClick: () => m.patch({ chooser: false })
          },
          s.ws.name
        ), /* @__PURE__ */ React.createElement(Notice, { m, s }), /* @__PURE__ */ React.createElement(Chooser, { m, s }));
      return /* @__PURE__ */ React.createElement(Panel, { lib: workspaceFor(sessionId, s.ws), ...{ m, s, inputActions, tab } });
    }
    function Panel({ lib, inputActions, tab, m, s }) {
      const { ws, visible, pinned, problem } = useSyncExternalStore(lib.subscribe, lib.get);
      const trigger = useRef(null), root = useRef(null);
      function hide() {
        lib.patch({ visible: false });
        trigger.current?.focus();
      }
      React.useLayoutEffect(() => {
        const el = root.current;
        if (tab.visible && !visible && el && !el.contains(el.ownerDocument.activeElement))
          el.focus({ preventScroll: true });
      }, [tab.visible, tab.navigation.revision]);
      const tree = /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "wd-trigger",
          "aria-label": t("目录", "Explorer"),
          ref: trigger,
          "aria-expanded": visible,
          onClick: () => visible ? hide() : lib.patch({ visible: true })
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "tree" }),
        /* @__PURE__ */ React.createElement("span", null, t("目录", "Files"))
      );
      const err = problem;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "wd-root wd-body",
          ref: root,
          tabIndex: -1,
          onKeyDownCapture: (e) => {
            if (e.isComposing) return;
            if (e.key === "Escape" && visible) {
              e.preventDefault();
              e.stopPropagation();
              hide();
            }
          }
        },
        /* @__PURE__ */ React.createElement("style", null, css),
        /* @__PURE__ */ React.createElement("div", { className: "wd-top wd-row" }, /* @__PURE__ */ React.createElement(
          Button,
          {
            className: "wd-grow",
            label: t("切换工作区", "Switch workspace") + " · " + ws.file,
            onClick: () => {
              lib.patch({ visible: false });
              m.patch({ chooser: true, error: "" });
              m.discover();
            },
            icon: "desk"
          },
          /* @__PURE__ */ React.createElement("strong", { className: "wd-name" }, ws.name),
          /* @__PURE__ */ React.createElement(Icon, { name: "down", size: 13 })
        ), s.runs.some(active) && /* @__PURE__ */ React.createElement("span", { className: "wd-active" }, /* @__PURE__ */ React.createElement("i", { className: "wd-dot running" }), t("运行", "Running")), /* @__PURE__ */ React.createElement(
          Button,
          {
            label: t("刷新工作区", "Refresh workspace"),
            disabled: s.busy,
            icon: "refresh",
            onClick: () => m.open(ws.file)
          }
        ), tree),
        err && /* @__PURE__ */ React.createElement("div", { className: "wd-alert", role: "alert" }, err, /* @__PURE__ */ React.createElement(Button, { label: t("关闭提示", "Dismiss"), icon: "close", onClick: () => lib.patch({ problem: "" }) })),
        /* @__PURE__ */ React.createElement(Notice, { m, s }),
        /* @__PURE__ */ React.createElement("div", { className: "wd-space" + (visible && pinned ? " wd-pinned" : "") }, visible && /* @__PURE__ */ React.createElement(React.Fragment, null, !pinned && /* @__PURE__ */ React.createElement("button", { "aria-label": t("收起浮层", "Dismiss explorer"), className: "wd-shade", onClick: hide }), /* @__PURE__ */ React.createElement(Explorer, { ...{ lib, tab, inputActions, hide, visible: tab.visible } })), /* @__PURE__ */ React.createElement("div", { className: "wd-main", key: "content" }, /* @__PURE__ */ React.createElement(Runs, { m, s }), s.console && /* @__PURE__ */ React.createElement(Console, { m, s, inline: true })))
      );
    }
    function Notice({ m, s }) {
      return s.error || s.connectionError ? /* @__PURE__ */ React.createElement("div", { className: "wd-alert", role: "alert" }, /* @__PURE__ */ React.createElement("span", null, s.error || s.connectionError), /* @__PURE__ */ React.createElement(
        Button,
        {
          icon: "close",
          label: t("关闭", "Close"),
          onClick: () => m.patch({ error: "", connectionError: "" })
        }
      )) : null;
    }
    function Output({ scope }) {
      const [m, s] = useDesk(scope.sessionId);
      return /* @__PURE__ */ React.createElement("div", { className: "wd-root" }, /* @__PURE__ */ React.createElement("style", null, css), /* @__PURE__ */ React.createElement(Notice, { m, s }), /* @__PURE__ */ React.createElement(Console, { m, s }));
    }
    return {
      inject: ["slots", "locale", "connection", "sidebarRightTabs", "sidebarRight"],
      apply(ctx) {
        sidebar = ctx.sidebarRight;
        api = async (op, payload) => {
          const result = await ctx.connection.rpc.call(
            "/tulancn-vscode-workspace",
            "tulancn-vscode-workspace/" + op,
            payload
          );
          if (!result.ok) throw Error(result.error.message);
          return result.value;
        };
        t = (zh, en) => ctx.locale.resolveText({ zh, en });
        const title = () => t("项目工作台", "DSH VS Code Workspace");
        ctx.effect(
          () => ctx.sidebarRightTabs.register({
            id: tabId,
            kind,
            priority: "extension",
            title,
            guide: [
              {
                id: kind,
                order: 25,
                title,
                description: () => t("打开工作区并运行项目", "Open a workspace and run projects"),
                icon: Icon
              }
            ]
          }),
          "desk: tab"
        );
        const slot = (name, info, component) => ctx.effect(
          () => ctx.slots.inject(name, () => ctx.slots.register({ name, ...info }, component)),
          "desk: " + name
        );
        slot("sidebar.right.pane.tab", { key: tabId }, Desk);
        slot("conversation.session.header.actions", { id: kind, order: -5, label: title }, () => /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            style: {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              cursor: "pointer",
              background: "transparent",
              color: "inherit",
              border: "none",
              WebkitAppRegion: "no-drag"
            },
            title: title(),
            "aria-label": title(),
            onClick: () => ctx.sidebarRight.openTab(kind)
          },
          /* @__PURE__ */ React.createElement(Icon, { size: 18 })
        ));
        ctx.inject(
          ["betterSidebar"],
          (child) => child.effect(() => {
            const service = child.betterSidebar;
            const release = service.registerTab({
              id: bottom,
              bottomOnly: true,
              single: true,
              title: () => t("运行输出", "Run output"),
              icon: (size) => /* @__PURE__ */ React.createElement(Icon, { name: "term", size }),
              component: Output
            });
            dock = service;
            return () => {
              dock = null;
              release?.();
            };
          }, "desk: output")
        );
      }
    };
  }
});
