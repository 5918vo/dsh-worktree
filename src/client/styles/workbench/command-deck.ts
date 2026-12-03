/** Flight Deck: Unified 44px Telemetry Bar, Git Worktree SVG Topology Canvas, Operations Matrix, Command Palette, Diff Nav, and Status Footer. */
export const WORKBENCH_COMMAND_DECK_CSS = `
/* Full-height Flight Deck shell */
.dshw-board.dshwd-deck { display: flex; flex-direction: column; }
.dshw-board.dshwd-deck > .dshwd-app { flex: 1; min-height: 0; height: auto; }

/* Unified 44px Telemetry Top Bar (Zero Duplicate Chrome) */
.dshw-board .dshwd-tbar { flex: none; height: 44px; padding: 0 12px; border-bottom: 1px solid var(--line); background: var(--bg-rail); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; z-index: 30; }
.dshw-board .dshwd-tbar-left { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; }
.dshw-board .dshwd-tbar-center { display: flex; align-items: center; justify-content: center; }
.dshw-board .dshwd-tbar-right { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex: none; }

.dshw-board .dshwd-brand { display: inline-flex; align-items: center; gap: 7px; padding-right: 10px; border-right: 1px solid var(--line); font-size: 11.5px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--text-1); flex: none; }
.dshw-board .dshwd-brand-led { width: 8px; height: 8px; border-radius: 2px; background: var(--accent); box-shadow: 0 0 10px var(--accent-line); }

.dshw-board .dshwd-proj-pills { display: flex; align-items: center; gap: 2px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
.dshw-board .dshwd-proj-pills::-webkit-scrollbar { display: none; }
.dshw-board .dshwd-proj-pill { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 8px; border-radius: 4px; border: 1px solid transparent; background: transparent; color: var(--text-3); font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: all .11s; }
.dshw-board .dshwd-proj-pill:hover { background: var(--bg-hover); color: var(--text-1); }
.dshw-board .dshwd-proj-pill.dshwd-on { background: var(--bg-elevated); border-color: var(--line-strong); color: var(--text-1); font-weight: 600; }
.dshw-board .dshwd-proj-pill-name { max-width: 105px; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-proj-pill-n { font-size: 10px; color: var(--text-3); }

.dshw-board .dshwd-fleet-pulse { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 8px; border-radius: 3px; border: 1px solid var(--accent-line); background: var(--accent-soft); color: var(--accent); font-size: 10.5px; font-weight: 700; white-space: nowrap; flex: none; }
.dshw-board .dshwd-pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: dshwd-pulse 1.8s infinite; }

/* 3 Domain-Native Lenses: Topology / Focus / Matrix */
.dshw-board .dshwd-lens-group { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-canvas); }
.dshw-board .dshwd-lens-btn { height: 26px; padding: 0 11px; border-radius: 3px; border: 1px solid transparent; background: transparent; color: var(--text-3); font-size: 12px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; transition: all .11s; }
.dshw-board .dshwd-lens-btn:hover { color: var(--text-1); }
.dshw-board .dshwd-lens-btn.dshwd-on { background: var(--bg-elevated); border-color: var(--line-strong); color: var(--text-1); font-weight: 600; }
.dshw-board .dshwd-lens-k { font-size: 9.5px; padding: 0 4px; border-radius: 2px; border: 1px solid var(--line); color: var(--text-3); }
.dshw-board .dshwd-lens-btn.dshwd-on .dshwd-lens-k { color: var(--accent); border-color: var(--accent-line); }

.dshw-board .dshwd-cmd-pill { height: 28px; padding: 0 9px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-canvas); color: var(--text-3); font-size: 11.5px; display: inline-flex; align-items: center; gap: 7px; cursor: pointer; }
.dshw-board .dshwd-cmd-pill:hover { border-color: var(--line-strong); color: var(--text-1); }
.dshw-board .dshwd-cmd-kbd { font-size: 9.5px; padding: 1px 4px; border-radius: 3px; border: 1px solid var(--line-strong); color: var(--text-3); }
.dshw-board .dshwd-cmd-icon-btn { width: 28px; height: 28px; padding: 0; font-size: 13.5px; border-radius: 4px; }

/* Command Palette Modal */
.dshw-board .dshwd-palette-backdrop { align-items: flex-start; padding-top: 10vh; }
.dshw-board .dshwd-palette { width: 100%; max-width: 560px; max-height: 70vh; background: var(--bg-modal); border: 1px solid var(--line-strong); border-radius: 6px; box-shadow: var(--modal-shadow); display: flex; flex-direction: column; overflow: hidden; }
.dshw-board .dshwd-palette-head { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-palette-ico { font-size: 15px; color: var(--accent); }
.dshw-board .dshwd-palette-input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--text-1); font-size: 14px; outline: none; }
.dshw-board .dshwd-palette-input::placeholder { color: var(--text-3); }
.dshw-board .dshwd-palette-list { flex: 1; overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
.dshw-board .dshwd-palette-group { padding: 8px 10px 4px; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--text-3); }
.dshw-board .dshwd-palette-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 8px 10px; border: 0; border-radius: 4px; background: transparent; color: var(--text-1); text-align: left; cursor: pointer; }
.dshw-board .dshwd-palette-item.dshwd-on { background: var(--accent-soft); }
.dshw-board .dshwd-palette-item-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.dshw-board .dshwd-palette-item-title { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-palette-item-sub { font-size: 11px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-palette-empty { padding: 28px; text-align: center; color: var(--text-3); font-size: 12.5px; }
.dshw-board .dshwd-palette-foot { display: flex; gap: 16px; padding: 8px 14px; border-top: 1px solid var(--line); background: var(--bg-rail); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 10.5px; color: var(--text-3); }

/* LENS 1: Git Worktree SVG Topology Canvas */
.dshw-board .dshwd-topo-wrap { flex: 1; min-height: 0; overflow: auto; padding: 24px 30px 44px; background-color: var(--bg-canvas); background-image: radial-gradient(var(--dot-grid) 1px, transparent 1px); background-size: 20px 20px; }
.dshw-board .dshwd-topo-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-topo-eyebrow { font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--accent); margin-bottom: 4px; }
.dshw-board .dshwd-topo-title { font-size: 20px; font-weight: 700; letter-spacing: -.03em; margin: 0; color: var(--text-1); }
.dshw-board .dshwd-topo-legend { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-topo-leg { display: inline-flex; align-items: center; gap: 6px; }
.dshw-board .dshwd-topo-repo { margin-bottom: 24px; border: 1px solid var(--line); border-radius: 5px; background: var(--bg-card); overflow: hidden; }
.dshw-board .dshwd-topo-repo-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 14px; border-bottom: 1px solid var(--line); background: var(--bg-rail); }
.dshw-board .dshwd-topo-repo-id { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dshw-board .dshwd-topo-repo-btn { border: 0; background: transparent; padding: 0; font-size: 13.5px; font-weight: 700; color: var(--text-1); cursor: pointer; }
.dshw-board .dshwd-topo-repo-btn:hover { color: var(--accent); }
.dshw-board .dshwd-topo-trunk { font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 3px; border: 1px solid var(--line-strong); background: var(--bg-elevated); color: var(--text-1); }
.dshw-board .dshwd-topo-canvas { padding: 14px 18px 16px; display: flex; flex-direction: column; }
.dshw-board .dshwd-topo-row { display: grid; grid-template-columns: 140px minmax(0, 1fr); align-items: center; min-height: 72px; }
.dshw-board .dshwd-topo-svg { height: 72px; position: relative; }
.dshw-board .dshwd-topo-svg svg { width: 100%; height: 100%; display: block; overflow: visible; }
.dshw-board .dshwd-topo-card { display: grid; grid-template-columns: minmax(0, 1.5fr) auto auto auto; align-items: center; gap: 14px; padding: 10px 14px; margin: 4px 0; border: 1px solid var(--line); border-radius: 4px; background: var(--bg-canvas); transition: border-color .12s, background .12s, transform .12s; cursor: pointer; text-align: left; }
.dshw-board .dshwd-topo-card:hover { border-color: var(--accent-line); background: var(--bg-elevated); transform: translateX(3px); }
.dshw-board .dshwd-topo-card--run { border-left: 3px solid var(--accent); }
.dshw-board .dshwd-topo-card--review { border-left: 3px solid var(--warn); }
.dshw-board .dshwd-topo-card--merged { border-left: 3px solid var(--ok); }
.dshw-board .dshwd-topo-card--err { border-left: 3px solid var(--err); }
.dshw-board .dshwd-topo-card-title { font-size: 13px; font-weight: 600; color: var(--text-1); display: flex; align-items: center; gap: 7px; }
.dshw-board .dshwd-topo-card-sub { font-size: 11px; color: var(--text-3); margin-top: 3px; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }

/* LENS 3: High-Speed Keyboard Operations Matrix */
.dshw-board .dshwd-matrix-wrap { flex: 1; min-height: 0; overflow: auto; padding: 20px 26px 40px; background: var(--bg-canvas); }
.dshw-board .dshwd-matrix-table { width: 100%; border-collapse: collapse; border: 1px solid var(--line); background: var(--bg-card); }
.dshw-board .dshwd-matrix-table th { text-align: left; padding: 8px 12px; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: var(--text-3); border-bottom: 1px solid var(--line); background: var(--bg-rail); }
.dshw-board .dshwd-matrix-table td { padding: 9px 12px; border-bottom: 1px solid var(--line); font-size: 12.5px; vertical-align: middle; }
.dshw-board .dshwd-matrix-row { cursor: pointer; transition: background .1s; }
.dshw-board .dshwd-matrix-row:hover { background: var(--bg-hover); }
.dshw-board .dshwd-matrix-row.dshwd-sel { background: var(--bg-active); box-shadow: inset 3px 0 0 var(--accent); }

/* Diff File Navigator */
.dshw-board .dshwd-diff-layout { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 14px; align-items: start; max-width: 1200px; }
.dshw-board .dshwd-diff-nav { position: sticky; top: 0; display: flex; flex-direction: column; gap: 2px; padding: 8px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-card); max-height: 68vh; overflow-y: auto; }
.dshw-board .dshwd-diff-nav-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 6px 8px; border: 0; border-radius: 3px; background: transparent; color: var(--text-2); font-size: 11.5px; text-align: left; cursor: pointer; }
.dshw-board .dshwd-diff-nav-item:hover { background: var(--bg-hover); color: var(--text-1); }
.dshw-board .dshwd-diff-nav-item.dshwd-on { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.dshw-board .dshwd-diff-nav-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1; }
.dshw-board .dshwd-diff-nav-stat { font-size: 10.5px; flex: none; }
.dshw-board .dshwd-diff-main { min-width: 0; }

/* Bottom Telemetry Shortcut Bar */
.dshw-board .dshwd-sbar { height: 24px; flex: none; padding: 0 12px; border-top: 1px solid var(--line); background: var(--bg-rail); display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: var(--text-3); }
.dshw-board .dshwd-sbar-hints { display: flex; gap: 14px; overflow: hidden; white-space: nowrap; }

/* Responsive Collapse */
@container dshwboard (max-width: 1120px) {
  .dshw-board .dshwd-stage-body.dshwd-cockpit { flex-direction: column; overflow-y: auto; }
  .dshw-board .dshwd-cockpit-left { overflow: visible; flex: none; }
  .dshw-board .dshwd-cockpit-live { max-width: none; min-width: 0; border-left: 0; border-top: 1px solid var(--line); overflow: visible; flex: none; }
  .dshw-board .dshwd-diff-layout { grid-template-columns: minmax(0, 1fr); }
  .dshw-board .dshwd-diff-nav { position: static; max-height: 160px; }
  .dshw-board .dshwd-proj-pills { display: none; }
}
@container dshwboard (max-width: 820px) {
  .dshw-board .dshwd-tbar { grid-template-columns: auto 1fr auto; }
  .dshw-board .dshwd-fleet-pulse { display: none; }
  .dshw-board .dshwd-topo-row { grid-template-columns: 60px minmax(0, 1fr); }
  .dshw-board .dshwd-topo-card { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .dshw-board .dshwd-sbar { display: none; }
}
`
