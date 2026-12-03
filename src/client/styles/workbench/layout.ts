/** Three-zone workbench shell, rail controls, filters, and task list rows. */
export const WORKBENCH_LAYOUT_CSS = `
.dshw-board .dshwd-mono { font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
.dshw-board .dshwd-app { display: grid; grid-template-columns: 272px minmax(0,1fr) 284px; height: 100%; min-height: 0; transition: grid-template-columns .18s cubic-bezier(.2,.8,.2,1); }
.dshw-board .dshwd-app.dshwd-hide-left { grid-template-columns: 0 minmax(0,1fr) 284px; }
.dshw-board .dshwd-app.dshwd-hide-right { grid-template-columns: 272px minmax(0,1fr) 0; }
.dshw-board .dshwd-app.dshwd-hide-left.dshwd-hide-right { grid-template-columns: 0 minmax(0,1fr) 0; }
.dshw-board .dshwd-rail { background: var(--bg-rail); border-right: 1px solid var(--line); display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
.dshw-board .dshwd-rail-top { padding: 14px 14px 10px; display: flex; align-items: center; justify-content: space-between; }
.dshw-board .dshwd-logo { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; letter-spacing: -.02em; }
.dshw-board .dshwd-logo-mark { width: 18px; height: 18px; border-radius: 5px; background: var(--cta-bg); color: var(--cta-text); display: grid; place-items: center; font-size: 11px; font-weight: 700; }
.dshw-board .dshwd-rail-controls { padding: 0 12px 10px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-search-wrap { position: relative; }
.dshw-board .dshwd-search { width: 100%; height: 30px; padding: 0 28px 0 10px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg-stage); color: var(--text-1); font-size: 12px; outline: none; transition: border-color .15s; }
.dshw-board .dshwd-search::placeholder { color: var(--text-3); }
.dshw-board .dshwd-search:focus { border-color: var(--accent-line); }
.dshw-board .dshwd-search:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-search-kbd { position: absolute; right: 7px; top: 50%; transform: translateY(-50%); font-size: 10px; color: var(--text-3); padding: 1px 4px; border: 1px solid var(--line); border-radius: 4px; }
.dshw-board .dshwd-search-hint { font-size: 10.5px; line-height: 1.4; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 2px; }
.dshw-board .dshwd-view-row { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dshw-board .dshwd-view-pick { position: relative; flex: 1 1 auto; min-width: 0; }
.dshw-board .dshwd-view-select { width: 100%; height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg-stage); color: var(--text-2); font-size: 11.5px; outline: none; text-overflow: ellipsis; }
.dshw-board .dshwd-view-select:focus { border-color: var(--accent-line); background: var(--bg-elevated); }
.dshw-board .dshwd-view-select:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-view-btn { flex: none; height: 27px; padding: 0 7px; font-size: 11px; }
.dshw-board .dshwd-view-delete { flex: none; width: 27px; height: 27px; padding: 0; color: var(--text-3); }
.dshw-board .dshwd-view-delete:hover:not(:disabled) { color: var(--err); }
.dshw-board .dshwd-view-delete .dshwd-ico { width: 13px; height: 13px; }
.dshw-board .dshwd-tag-filter-wrap { position: relative; }
.dshw-board .dshwd-tag-filter { width: 100%; height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg-stage); color: var(--text-2); font-size: 11.5px; outline: none; }
.dshw-board .dshwd-tag-filter:focus { border-color: var(--accent-line); }
.dshw-board .dshwd-tag-filter:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-rail-tools { display: flex; align-items: center; gap: 6px; }
.dshw-board .dshwd-archive-toggle { margin-left: auto; height: 27px; padding: 0 7px; font-size: 11px; flex: none; }
.dshw-board .dshwd-filter { position: relative; flex: 1; min-width: 0; }
.dshw-board .dshwd-filter-btn { display: flex; align-items: center; gap: 5px; width: 100%; height: 27px; padding: 0 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-stage); color: var(--text-2); font-size: 12px; cursor: pointer; transition: border-color .12s, background .12s; }
.dshw-board .dshwd-filter-btn:hover { border-color: var(--line-strong); }
.dshw-board .dshwd-filter-btn-on { border-color: var(--accent-line); background: var(--accent-soft); color: var(--accent); }
.dshw-board .dshwd-filter-btn svg { width: 13px; height: 13px; flex: none; }
.dshw-board .dshwd-filter-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
.dshw-board .dshwd-filter-count { min-width: 16px; height: 16px; padding: 0 4px; border-radius: 999px; background: var(--err-soft); color: var(--err); font-size: 10.5px; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.dshw-board .dshwd-filter-chev { width: 12px; height: 12px; color: var(--text-3); flex: none; }
.dshw-board .dshwd-filter-panel { position: absolute; top: calc(100% + 6px); left: 0; z-index: 40; min-width: 190px; margin: 0; padding: 5px; list-style: none; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-elevated); box-shadow: 0 12px 32px rgba(0,0,0,.32); }
.dshw-board .dshwd-filter-option { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: 7px; font-size: 12.5px; color: var(--text-1); cursor: pointer; }
.dshw-board .dshwd-filter-ico { width: 14px; height: 14px; color: var(--text-3); flex: none; }
.dshw-board .dshwd-filter-option-active { background: var(--bg-hover); }
.dshw-board .dshwd-filter-option-on { background: var(--accent-soft); color: var(--accent); }
.dshw-board .dshwd-filter-option-danger .dshwd-filter-ico { color: var(--err); }
.dshw-board .dshwd-filter-option-label { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-filter-option-count { min-width: 16px; text-align: right; color: var(--text-3); font-size: 11px; }
.dshw-board .dshwd-filter-check { width: 13px; height: 13px; color: var(--accent); flex: none; }
.dshw-board .dshwd-attbar { flex: none; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 7px 12px; border-bottom: 1px solid var(--line); font-size: 11.5px; }
.dshw-board .dshwd-attbar-warn { background: var(--warn-soft); border-bottom-color: var(--warn-line); }
.dshw-board .dshwd-attbar-error { background: var(--err-soft); border-bottom-color: var(--err-line); }
.dshw-board .dshwd-attbar-neutral { background: var(--bg-elevated); color: var(--text-2); }
.dshw-board .dshwd-attbar-icon { display: inline-flex; flex: none; }
.dshw-board .dshwd-attbar-icon svg { width: 14px; height: 14px; }
.dshw-board .dshwd-attbar-warn .dshwd-attbar-icon { color: var(--warn); }
.dshw-board .dshwd-attbar-error .dshwd-attbar-icon { color: var(--err); }
.dshw-board .dshwd-attbar-neutral .dshwd-attbar-icon { color: var(--text-3); }
.dshw-board .dshwd-attbar-text { color: var(--text-1); min-width: 0; flex: 1 1 200px; white-space: normal; overflow-wrap: anywhere; line-height: 1.4; }
.dshw-board .dshwd-attbar-links { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }
.dshw-board .dshwd-attbar-link { border: 0; background: transparent; padding: 0; color: var(--accent); font-size: 11.5px; font-weight: 600; cursor: pointer; border-radius: 4px; }
.dshw-board .dshwd-attbar-link:hover { text-decoration: underline; }
.dshw-board .dshwd-attbar-collapse { flex: none; border: 0; background: transparent; color: var(--text-3); font-size: 11px; cursor: pointer; padding: 2px 5px; border-radius: 6px; }
.dshw-board .dshwd-attbar-collapse:hover { color: var(--text-1); background: var(--bg-hover); }
.dshw-board .dshwd-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.dshw-board .dshwd-rail-list { flex: 1; overflow-y: auto; padding: 10px 8px; }
.dshw-board .dshwd-group-head { width: 100%; border: none; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: space-between; padding: 6px 8px 4px; font-size: 11px; font-weight: 500; color: var(--text-3); text-align: left; }
.dshw-board .dshwd-group-head:hover { color: var(--text-2); }
.dshw-board .dshwd-item { position: relative; display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: start; gap: 2px; padding: 9px 10px; border-radius: 7px; border: 1px solid transparent; margin-bottom: 2px; transition: background .12s, border-color .12s; }
.dshw-board .dshwd-item:hover { background: var(--bg-hover); }
.dshw-board .dshwd-item.dshwd-active { background: var(--bg-elevated); border-color: var(--line); box-shadow: var(--specular); }
.dshw-board .dshwd-item-main { display: block; width: 100%; min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.dshw-board .dshwd-item-main:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
.dshw-board .dshwd-item-actions { display: flex; align-items: center; gap: 2px; flex: none; opacity: 0; transition: opacity .12s; }
.dshw-board .dshwd-item:hover .dshwd-item-actions,
.dshw-board .dshwd-item.dshwd-active .dshwd-item-actions,
.dshw-board .dshwd-item:focus-within .dshwd-item-actions,
.dshw-board .dshwd-item.dshwd-item-more-open .dshwd-item-actions { opacity: 1; }
.dshw-board .dshwd-item-action { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--text-3); cursor: pointer; transition: color .12s, background .12s; }
.dshw-board .dshwd-item-action:hover { color: var(--text-1); background: var(--bg-active); }
.dshw-board .dshwd-item-action svg { width: 13px; height: 13px; }
.dshw-board .dshwd-item-action-cta { color: var(--warn); border-color: var(--warn-line); background: var(--warn-soft); }
.dshw-board .dshwd-item-action-cta:hover { color: var(--warn); background: var(--warn-soft); }
.dshw-board .dshwd-item-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.dshw-board .dshwd-chip-sm { padding: 1px 6px; font-size: 10px; gap: 3px; }
.dshw-board .dshwd-more { grid-column: 1 / -1; margin-top: 7px; padding: 6px 8px; border: 1px solid var(--line); border-radius: 7px; background: var(--bg-stage); display: flex; flex-direction: column; gap: 3px; }
.dshw-board .dshwd-more-head { font-size: 10px; letter-spacing: .04em; text-transform: uppercase; color: var(--text-3); }
.dshw-board .dshwd-more-item { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11.5px; color: var(--text-2); }
.dshw-board .dshwd-more-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-more-item svg { width: 12px; height: 12px; flex: none; color: var(--warn); }
.dshw-board .dshwd-more-item-err svg { color: var(--err); }
.dshw-board .dshwd-item-row1 { display: flex; align-items: center; gap: 8px; }
.dshw-board .dshwd-pin-mark { display: inline-flex; flex: none; color: var(--accent); }
.dshw-board .dshwd-pin-mark svg { width: 11px; height: 11px; }
.dshw-board .dshwd-item-action-on { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
.dshw-board .dshwd-item-title { flex: 1; font-size: 12.5px; font-weight: 500; color: var(--text-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-item-stat { font-size: 11px; color: var(--text-3); flex-shrink: 0; }
.dshw-board .dshwd-item-row2 { margin-top: 4px; padding-left: 15px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-item-row2 span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dshw-board .dshwd-dot.dshwd-review { background: var(--warn); }
.dshw-board .dshwd-dot.dshwd-ready { background: var(--text-3); }
.dshw-board .dshwd-dot.dshwd-developing { background: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); animation: dshwd-pulse 2s infinite; }
.dshw-board .dshwd-dot.dshwd-merged { background: var(--ok); }
.dshw-board .dshwd-dot.dshwd-broken { background: var(--err); }
@keyframes dshwd-pulse { 0%,100% { box-shadow: 0 0 0 2px var(--accent-soft); } 50% { box-shadow: 0 0 0 5px transparent; } }
.dshw-board .dshwd-rail-foot { padding: 10px 12px; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; }
`
