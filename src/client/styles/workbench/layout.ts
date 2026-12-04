/** Editorial Monolith: Three-zone Focus grid, slim zero-redundancy rail, collapsible filter popover, and crisp task items. */
export const WORKBENCH_LAYOUT_CSS = `
.dshw-board .dshwd-mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.dshw-board .dshwd-app { display: grid; grid-template-columns: 268px minmax(0,1fr) 292px; height: 100%; min-height: 0; transition: grid-template-columns .18s cubic-bezier(.2,.8,.2,1); }
.dshw-board .dshwd-app.dshwd-hide-left { grid-template-columns: 0 minmax(0,1fr) 292px; }
.dshw-board .dshwd-app.dshwd-hide-right { grid-template-columns: 268px minmax(0,1fr) 0; }
.dshw-board .dshwd-app.dshwd-hide-left.dshwd-hide-right { grid-template-columns: 0 minmax(0,1fr) 0; }

/* Slim Left Rail — Zero Redundant Header */
.dshw-board .dshwd-rail { background: var(--bg-rail); border-right: 1px solid var(--line); display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
.dshw-board .dshwd-rail-controls { padding: 10px 10px 9px; display: flex; flex-direction: column; gap: 7px; border-bottom: 1px solid var(--line); position: relative; }
.dshw-board .dshwd-rail-search-row { display: flex; align-items: center; gap: 6px; }

/* Command Search */
.dshw-board .dshwd-search-wrap { position: relative; flex: 1; min-width: 0; }
.dshw-board .dshwd-search { width: 100%; height: 29px; padding: 0 26px 0 9px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-canvas); color: var(--text-1); font-size: 12px; outline: none; transition: border-color .14s; }
.dshw-board .dshwd-search::placeholder { color: var(--text-3); }
.dshw-board .dshwd-search:focus { border-color: var(--accent); }
.dshw-board .dshwd-search:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-search-kbd { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); font-size: 11px; color: var(--text-3); padding: 0 4px; border: 1px solid var(--line); border-radius: 4px; background: var(--bg-rail); }
.dshw-board .dshwd-search-hint { font-size: 11px; line-height: 1.4; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 2px; }

/* Collapsible Advanced Filter Drawer inside Rail */
.dshw-board .dshwd-rail-filter-trigger { flex: none; height: 29px; padding: 0 9px; font-size: 11px; border-radius: 4px; }
.dshw-board .dshwd-rail-filter-trigger.dshwd-on { border-color: var(--accent-line); background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.dshw-board .dshwd-rail-filter-drawer { display: flex; flex-direction: column; gap: 7px; padding-top: 7px; border-top: 1px solid var(--line); }

.dshw-board .dshwd-view-row { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dshw-board .dshwd-view-pick { position: relative; flex: 1 1 auto; min-width: 0; }
.dshw-board .dshwd-view-select { width: 100%; height: 27px; padding: 0 8px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-canvas); color: var(--text-2); font-size: 11.5px; outline: none; text-overflow: ellipsis; }
.dshw-board .dshwd-view-select:focus { border-color: var(--accent-line); background: var(--bg-elevated); }
.dshw-board .dshwd-view-select:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-view-btn { flex: none; height: 27px; padding: 0 8px; font-size: 11px; border-radius: 4px; }
.dshw-board .dshwd-view-delete { flex: none; width: 27px; height: 27px; padding: 0; color: var(--text-3); border-radius: 4px; }
.dshw-board .dshwd-view-delete:hover:not(:disabled) { color: var(--err); background: var(--err-soft); }
.dshw-board .dshwd-view-delete .dshwd-ico { width: 13px; height: 13px; }
.dshw-board .dshwd-tag-filter-wrap { position: relative; }
.dshw-board .dshwd-tag-filter { width: 100%; height: 27px; padding: 0 8px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-canvas); color: var(--text-2); font-size: 11.5px; outline: none; }
.dshw-board .dshwd-tag-filter:focus { border-color: var(--accent-line); }
.dshw-board .dshwd-tag-filter:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-rail-tools { display: flex; align-items: center; gap: 6px; }
.dshw-board .dshwd-archive-toggle { margin-left: auto; height: 27px; padding: 0 8px; font-size: 11px; flex: none; border-radius: 4px; }
.dshw-board .dshwd-filter { position: relative; flex: 1; min-width: 0; }
.dshw-board .dshwd-filter-btn { display: flex; align-items: center; gap: 5px; width: 100%; height: 27px; padding: 0 8px; border: 1px solid var(--line); border-radius: 4px; background: var(--bg-canvas); color: var(--text-2); font-size: 11.5px; font-weight: 500; cursor: pointer; transition: border-color .12s; }
.dshw-board .dshwd-filter-btn:hover { border-color: var(--line-strong); color: var(--text-1); }
.dshw-board .dshwd-filter-btn-on { border-color: var(--accent-line); background: var(--accent-soft); color: var(--accent); }
.dshw-board .dshwd-filter-btn svg { width: 13px; height: 13px; flex: none; }
.dshw-board .dshwd-filter-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
.dshw-board .dshwd-filter-count { min-width: 16px; height: 16px; padding: 0 4px; border-radius: 3px; background: var(--err-soft); color: var(--err); font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.dshw-board .dshwd-filter-chev { width: 12px; height: 12px; color: var(--text-3); flex: none; }
.dshw-board .dshwd-filter-panel { position: absolute; top: calc(100% + 5px); left: 0; z-index: 50; min-width: 196px; margin: 0; padding: 5px; list-style: none; border: 1px solid var(--line-strong); border-radius: 6px; background: var(--bg-modal); box-shadow: var(--modal-shadow); }
.dshw-board .dshwd-filter-option { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 4px; font-size: 12px; color: var(--text-1); cursor: pointer; }
.dshw-board .dshwd-filter-ico { width: 13px; height: 13px; color: var(--text-3); flex: none; }
.dshw-board .dshwd-filter-option-active { background: var(--bg-hover); }
.dshw-board .dshwd-filter-option-on { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.dshw-board .dshwd-filter-option-danger .dshwd-filter-ico { color: var(--err); }
.dshw-board .dshwd-filter-option-label { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-filter-option-count { min-width: 16px; text-align: right; color: var(--text-3); font-size: 11px; }
.dshw-board .dshwd-filter-check { width: 13px; height: 13px; color: var(--accent); flex: none; }

/* Attention Summary Bar */
.dshw-board .dshwd-attbar { flex: none; display: flex; align-items: center; flex-wrap: nowrap; gap: 6px; padding: 6px 10px; border-bottom: 1px solid var(--line); font-size: 11px; overflow: hidden; }
.dshw-board .dshwd-attbar-warn { background: var(--warn-soft); border-bottom-color: var(--warn-line); }
.dshw-board .dshwd-attbar-error { background: var(--err-soft); border-bottom-color: var(--err-line); }
.dshw-board .dshwd-attbar-neutral { background: var(--bg-elevated); color: var(--text-2); }
.dshw-board .dshwd-attbar-icon { display: inline-flex; flex: none; }
.dshw-board .dshwd-attbar-icon svg { width: 13px; height: 13px; }
.dshw-board .dshwd-attbar-warn .dshwd-attbar-icon { color: var(--warn); }
.dshw-board .dshwd-attbar-error .dshwd-attbar-icon { color: var(--err); }
.dshw-board .dshwd-attbar-neutral .dshwd-attbar-icon { color: var(--text-3); }
.dshw-board .dshwd-attbar-text { color: var(--text-1); min-width: 0; flex: 1 1 auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }
.dshw-board .dshwd-attbar-links { display: flex; flex-wrap: nowrap; flex: none; gap: 8px; margin-left: auto; }
.dshw-board .dshwd-attbar-link { border: 0; background: transparent; padding: 0; color: var(--accent); font-size: 11px; font-weight: 700; cursor: pointer; }
.dshw-board .dshwd-attbar-link:hover { text-decoration: underline; }
.dshw-board .dshwd-attbar-collapse { flex: none; border: 0; background: transparent; color: var(--text-3); font-size: 11px; cursor: pointer; padding: 2px 4px; border-radius: 3px; }
.dshw-board .dshwd-attbar-collapse:hover { color: var(--text-1); background: var(--bg-hover); }
.dshw-board .dshwd-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

/* Project Groups & Crisp Monolith Task Rows */
.dshw-board .dshwd-rail-list { flex: 1; overflow-y: auto; overscroll-behavior: contain; scroll-padding-block-start: 48px; padding: 6px 8px 16px; }
.dshw-board .dshwd-group-head { width: 100%; border: none; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: space-between; padding: 9px 6px 4px; font-size: 11px; font-weight: 600; color: var(--text-2); text-align: left; }
.dshw-board .dshwd-group-head:hover { color: var(--text-1); }
.dshw-board .dshwd-item { position: relative; display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: start; gap: 3px; padding: 8px 10px; border-radius: 4px; border: 1px solid transparent; background: transparent; margin-bottom: 2px; transition: background .11s, border-color .11s; }
.dshw-board .dshwd-item:hover { background: var(--bg-hover); }
.dshw-board .dshwd-item.dshwd-active { background: var(--bg-card); border-color: var(--line-strong); box-shadow: inset 2.5px 0 0 var(--accent); }
.dshw-board .dshwd-item-main { display: block; width: 100%; min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.dshw-board .dshwd-item-main:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
.dshw-board .dshwd-item-actions { display: flex; align-items: center; gap: 2px; flex: none; opacity: 0; transition: opacity .12s; }
.dshw-board .dshwd-item:hover .dshwd-item-actions,
.dshw-board .dshwd-item.dshwd-active .dshwd-item-actions,
.dshw-board .dshwd-item:focus-within .dshwd-item-actions,
.dshw-board .dshwd-item.dshwd-item-more-open .dshwd-item-actions { opacity: 1; }
.dshw-board .dshwd-item-action { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 1px solid transparent; border-radius: 3px; background: transparent; color: var(--text-3); cursor: pointer; }
.dshw-board .dshwd-item-action:hover { color: var(--text-1); background: var(--bg-active); }
.dshw-board .dshwd-item-action svg { width: 12.5px; height: 12.5px; }
.dshw-board .dshwd-item-action-cta { color: var(--warn); border-color: var(--warn-line); background: var(--warn-soft); }
.dshw-board .dshwd-item-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.dshw-board .dshwd-chip-sm { padding: 1px 5px; font-size: 11px; gap: 3px; }
.dshw-board .dshwd-more { grid-column: 1 / -1; margin-top: 7px; padding: 7px 8px; border: 1px solid var(--line); border-radius: 4px; background: var(--bg-canvas); display: flex; flex-direction: column; gap: 3px; }
.dshw-board .dshwd-more-head { font-size: 11px; color: var(--text-3); font-weight: 600; }
.dshw-board .dshwd-more-item { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11px; color: var(--text-2); }
.dshw-board .dshwd-more-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-more-item svg { width: 12px; height: 12px; flex: none; color: var(--warn); }
.dshw-board .dshwd-more-item-err svg { color: var(--err); }
.dshw-board .dshwd-item-row1 { display: flex; align-items: center; gap: 7px; }
.dshw-board .dshwd-pin-mark { display: inline-flex; flex: none; color: var(--accent); }
.dshw-board .dshwd-pin-mark svg { width: 11px; height: 11px; }
.dshw-board .dshwd-item-action-on { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
.dshw-board .dshwd-item-title { flex: 1; font-size: 12.5px; font-weight: 600; color: var(--text-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-item-stat { font-size: 11px; color: var(--text-3); white-space: nowrap; flex-shrink: 0; }
.dshw-board .dshwd-item-row2 { margin-top: 3px; padding-left: 14px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-item-row2 span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dshw-board .dshwd-dot.dshwd-review { background: var(--warn); }
.dshw-board .dshwd-dot.dshwd-ready { background: var(--text-3); }
.dshw-board .dshwd-dot.dshwd-developing { background: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); animation: dshwd-pulse 1.8s infinite; }
.dshw-board .dshwd-dot.dshwd-merged { background: var(--ok); }
.dshw-board .dshwd-dot.dshwd-broken { background: var(--err); }
@keyframes dshwd-pulse { 0%,100% { box-shadow: 0 0 0 2px var(--accent-soft); } 50% { box-shadow: 0 0 0 6px transparent; } }
.dshw-board .dshwd-rail-foot { padding: 8px 10px; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; background: var(--bg-rail); }
`
