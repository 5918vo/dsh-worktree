/** Flight Deck: Unified 44px Telemetry Bar, Git Worktree SVG Topology Canvas, Operations Matrix, and Command Palette. */
export const WORKBENCH_COMMAND_DECK_CSS = `
/* Full-height Flight Deck shell */
.dshw-board.dshwd-deck { display: flex; flex-direction: column; }
.dshw-board.dshwd-deck > .dshwd-app { flex: 1; min-height: 0; height: auto; }

/* Unified 44px Telemetry Top Bar (Zero Duplicate Chrome) */
.dshw-board .dshwd-tbar { flex: none; height: 44px; padding: 0 12px; border-bottom: 1px solid var(--line); background: var(--bg-rail); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; z-index: 30; }
.dshw-board .dshwd-tbar-left { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; }
.dshw-board .dshwd-tbar-center { display: flex; align-items: center; justify-content: center; }
.dshw-board .dshwd-tbar-right { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex: none; }

.dshw-board .dshwd-brand { display: inline-flex; align-items: center; gap: 7px; padding-right: 10px; border-right: 1px solid var(--line); font-size: 12px; font-weight: 650; color: var(--text-1); flex: none; }
.dshw-board .dshwd-brand-led { width: 8px; height: 8px; border-radius: 2px; background: var(--accent); box-shadow: 0 0 10px var(--accent-line); }

.dshw-board .dshwd-proj-pills { display: flex; align-items: center; gap: 2px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
.dshw-board .dshwd-proj-pills::-webkit-scrollbar { display: none; }
.dshw-board .dshwd-proj-pill { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 8px; border-radius: 5px; border: 1px solid transparent; background: transparent; color: var(--text-3); font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: background-color .11s, border-color .11s, color .11s; }
.dshw-board .dshwd-proj-pill:hover { background: var(--bg-hover); color: var(--text-1); }
.dshw-board .dshwd-proj-pill.dshwd-on { background: var(--bg-elevated); border-color: var(--line-strong); color: var(--text-1); font-weight: 600; }
.dshw-board .dshwd-proj-pill-name { max-width: 105px; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-proj-pill-n { font-size: 11px; color: var(--text-3); }

.dshw-board .dshwd-fleet-pulse { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 8px; border-radius: 5px; border: 1px solid var(--line-strong); background: var(--bg-elevated); color: var(--text-2); font-size: 11px; font-weight: 600; white-space: nowrap; flex: none; }
.dshw-board .dshwd-pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ok); animation: dshwd-pulse 1.8s infinite; }

/* 3 Domain-Native Lenses: Topology / Focus / Matrix */
.dshw-board .dshwd-lens-group { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg-canvas); }
.dshw-board .dshwd-lens-btn { height: 28px; padding: 0 11px; border-radius: 5px; border: 1px solid transparent; background: transparent; color: var(--text-3); font-size: 12px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; transition: background-color .11s, border-color .11s, color .11s; }
.dshw-board .dshwd-lens-btn:hover { color: var(--text-1); }
.dshw-board .dshwd-lens-btn.dshwd-on { background: var(--bg-elevated); border-color: var(--line-strong); color: var(--text-1); font-weight: 600; }
.dshw-board .dshwd-lens-k { font-size: 11px; padding: 0 4px; border-radius: 3px; border: 1px solid var(--line); color: var(--text-3); }
.dshw-board .dshwd-lens-btn.dshwd-on .dshwd-lens-k { color: var(--text-1); border-color: var(--line-strong); }

.dshw-board .dshwd-cmd-pill { height: 30px; padding: 0 9px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-canvas); color: var(--text-3); font-size: 11.5px; display: inline-flex; align-items: center; gap: 7px; cursor: pointer; }
.dshw-board .dshwd-cmd-pill:hover { border-color: var(--line-strong); color: var(--text-1); }
.dshw-board .dshwd-cmd-kbd { font-size: 11px; padding: 1px 4px; border-radius: 3px; border: 1px solid var(--line-strong); color: var(--text-3); }
.dshw-board .dshwd-cmd-icon-btn { width: 30px; height: 30px; padding: 0; font-size: 13.5px; border-radius: 5px; }
.dshw-board .dshwd-icon-btn svg { width: 15px; height: 15px; display: block; }
.dshw-board .dshwd-tbar .dshwd-icon-btn { display: inline-flex; align-items: center; justify-content: center; }

/* Unified stroke icons (inline SVG, aria-hidden) */
.dshw-board .dshwd-ico { display: block; width: 14px; height: 14px; flex: none; stroke: currentColor; fill: none; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.dshw-board .dshwd-ico-lg { width: 16px; height: 16px; }

/* Command Palette Modal */
.dshw-board .dshwd-palette-backdrop { align-items: flex-start; padding-top: 10vh; }
.dshw-board .dshwd-palette { width: 100%; max-width: 560px; max-height: 70vh; background: var(--bg-modal); border: 1px solid var(--line-strong); border-radius: 6px; box-shadow: var(--modal-shadow); display: flex; flex-direction: column; overflow: hidden; }
.dshw-board .dshwd-palette-head { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-palette-head:has(.dshwd-palette-input:focus-visible) { box-shadow: inset 0 -2px 0 var(--accent); }
.dshw-board .dshwd-palette-ico { font-size: 15px; color: var(--text-2); }
.dshw-board .dshwd-palette-input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--text-1); font-size: 14px; outline: none; }
.dshw-board .dshwd-palette-input::placeholder { color: var(--text-3); }
.dshw-board .dshwd-palette-list { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
.dshw-board .dshwd-palette-group { padding: 8px 10px 4px; font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--text-2); }
.dshw-board .dshwd-palette-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 8px 10px; border: 0; border-radius: 4px; background: transparent; color: var(--text-1); text-align: left; cursor: pointer; }
.dshw-board .dshwd-palette-item.dshwd-on { background: var(--accent-soft); }
.dshw-board .dshwd-palette-item-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.dshw-board .dshwd-palette-item-title { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-palette-item-sub { font-size: 11px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-palette-empty { padding: 28px; text-align: center; color: var(--text-3); font-size: 12.5px; }
.dshw-board .dshwd-palette-foot { display: flex; gap: 16px; padding: 8px 14px; border-top: 1px solid var(--line); background: var(--bg-rail); font-family: var(--font-mono); font-size: 11px; color: var(--text-3); }

/* LENS 1: Git Worktree SVG Topology Canvas — flat, no nested cards */
.dshw-board .dshwd-topo-wrap { flex: 1; min-height: 0; overflow: auto; padding: 20px 26px 32px; background: var(--bg-canvas); }
.dshw-board .dshwd-topo-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-topo-title { font-size: 20px; font-weight: 700; letter-spacing: -.03em; margin: 0; color: var(--text-1); }
.dshw-board .dshwd-topo-legend { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-topo-leg { display: inline-flex; align-items: center; gap: 6px; }
.dshw-board .dshwd-topo-repo { margin-bottom: 18px; }
.dshw-board .dshwd-topo-repo-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 2px 8px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-topo-repo-id { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dshw-board .dshwd-topo-repo-btn { border: 0; background: transparent; padding: 0; font-size: 13.5px; font-weight: 700; color: var(--text-1); cursor: pointer; }
.dshw-board .dshwd-topo-repo-btn:hover { color: var(--accent); }
.dshw-board .dshwd-topo-trunk { font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-elevated); color: var(--text-2); }
.dshw-board .dshwd-topo-canvas { padding: 10px 2px 12px; display: flex; flex-direction: column; }
.dshw-board .dshwd-topo-row { display: grid; grid-template-columns: 140px minmax(0, 1fr); align-items: center; min-height: 72px; }
.dshw-board .dshwd-topo-svg { height: 72px; position: relative; }
.dshw-board .dshwd-topo-svg svg { width: 100%; height: 100%; display: block; overflow: visible; }
.dshw-board .dshwd-topo-svg text { font-family: var(--font-mono); font-size: 11px; fill: var(--text-3); }
.dshw-board .dshwd-topo-card-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 10px 14px; margin: 4px 0; border: 1px solid var(--line); border-radius: 5px; background: var(--bg-elevated); transition: border-color .12s, background-color .12s, transform .12s; }
.dshw-board .dshwd-topo-card-wrap:hover { border-color: var(--accent-line); transform: translateX(3px); }
.dshw-board .dshwd-topo-card-wrap.dshwd-topo-card--run { border-color: var(--accent-line); }
.dshw-board .dshwd-topo-card-wrap.dshwd-topo-card--review { border-color: var(--warn-line); }
.dshw-board .dshwd-topo-card-wrap.dshwd-topo-card--merged { border-color: var(--ok-line); }
.dshw-board .dshwd-topo-card-wrap.dshwd-topo-card--err { border-color: var(--err-line); }
.dshw-board .dshwd-topo-card { flex: 1; min-width: 0; display: grid; grid-template-columns: minmax(0, 1.5fr) auto auto auto; align-items: center; gap: 14px; padding: 0; border: 0; background: transparent; cursor: pointer; text-align: left; }
.dshw-board .dshwd-topo-card-title { font-size: 13px; font-weight: 600; color: var(--text-1); display: flex; align-items: center; gap: 7px; }
.dshw-board .dshwd-topo-card-sub { font-size: 11px; color: var(--text-3); margin-top: 3px; display: flex; align-items: center; flex-wrap: nowrap; gap: 8px; white-space: nowrap; }
.dshw-board .dshwd-topo-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }

/* LENS 3: High-Speed Keyboard Operations Matrix */
.dshw-board .dshwd-matrix-wrap { flex: 1; min-height: 0; overflow: auto; padding: 18px 24px 32px; background: var(--bg-canvas); }
.dshw-board .dshwd-matrix-table { width: 100%; border-collapse: collapse; border: 1px solid var(--line); background: var(--bg-card); }
.dshw-board .dshwd-matrix-table th { text-align: left; padding: 8px 12px; font-size: 11px; font-weight: 600; color: var(--text-2); border-bottom: 1px solid var(--line); background: var(--bg-rail); white-space: nowrap; }
.dshw-board .dshwd-matrix-sort { display: inline-flex; align-items: center; gap: 4px; border: 0; background: transparent; color: inherit; font: inherit; padding: 0; cursor: pointer; }
.dshw-board .dshwd-matrix-sort:hover { color: var(--text-1); }
.dshw-board .dshwd-matrix-sort.dshwd-on { color: var(--accent); }
.dshw-board .dshwd-matrix-check { width: 26px; }
.dshw-board .dshwd-matrix-check input { width: 14px; height: 14px; accent-color: var(--accent); cursor: pointer; }
.dshw-board .dshwd-matrix-bulk { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; padding: 8px 10px; border: 1px solid var(--accent-line); border-radius: 5px; background: var(--accent-soft); color: var(--text-1); font-size: 12px; }
.dshw-board .dshwd-matrix-bulk strong { font-weight: 650; }
.dshw-board .dshwd-matrix-bulk .dshwd-spacer { flex: 1; }
.dshw-board .dshwd-matrix-table td { padding: 9px 12px; border-bottom: 1px solid var(--line); font-size: 12.5px; vertical-align: middle; }
.dshw-board .dshwd-matrix-row { cursor: pointer; transition: background-color .1s; }
.dshw-board .dshwd-matrix-row:hover { background: var(--bg-hover); }
.dshw-board .dshwd-matrix-row.dshwd-sel { background: var(--bg-active); box-shadow: inset 3px 0 0 var(--accent); }

/* Diff File Navigator */
.dshw-board .dshwd-diff-layout { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 14px; align-items: start; max-width: 1200px; }
.dshw-board .dshwd-diff-nav { position: sticky; top: 0; display: flex; flex-direction: column; gap: 2px; padding: 8px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-card); max-height: 68vh; overflow-y: auto; }
.dshw-board .dshwd-diff-nav-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 6px 8px; border: 0; border-radius: 3px; background: transparent; color: var(--text-2); font-size: 11.5px; text-align: left; cursor: pointer; }
.dshw-board .dshwd-diff-nav-item:hover { background: var(--bg-hover); color: var(--text-1); }
.dshw-board .dshwd-diff-nav-item.dshwd-on { background: var(--accent-soft); color: var(--text-1); font-weight: 600; }
.dshw-board .dshwd-diff-nav-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1; }
.dshw-board .dshwd-diff-nav-stat { font-size: 11px; flex: none; }
.dshw-board .dshwd-diff-main { min-width: 0; }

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
}
`
