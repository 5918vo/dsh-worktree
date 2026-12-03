/** Command Deck: global topbar, Command Palette (Cmd+K), Kanban board, Lifecycle Stepper, Bento overview grid, and Diff file navigator. */
export const WORKBENCH_COMMAND_DECK_CSS = `
/* Full-height vertical deck shell */
.dshw-board.dshwd-deck { display: flex; flex-direction: column; }
.dshw-board.dshwd-deck > .dshwd-app { flex: 1; min-height: 0; height: auto; }

/* Global Command Bar */
.dshw-board .dshwd-cmdbar { flex: none; height: 52px; padding: 0 16px; border-bottom: 1px solid var(--line); background: var(--bg-glass); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); display: flex; align-items: center; justify-content: space-between; gap: 14px; z-index: 30; }
.dshw-board .dshwd-cmdbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 auto; overflow: hidden; }
.dshw-board .dshwd-cmdbar-center { flex: 0 1 320px; min-width: 160px; display: flex; justify-content: center; }
.dshw-board .dshwd-cmdbar-right { display: flex; align-items: center; gap: 7px; flex: none; }
.dshw-board .dshwd-cmd-brand { display: inline-flex; align-items: center; gap: 8px; flex: none; }
.dshw-board .dshwd-cmd-brand-name { font-size: 13.5px; font-weight: 700; letter-spacing: -.025em; color: var(--text-1); }
.dshw-board .dshwd-cmd-ver { font-size: 10px; padding: 1px 6px; border-radius: 999px; background: var(--accent-soft); color: var(--accent); border: 1px solid var(--accent-line); font-weight: 600; }
.dshw-board .dshwd-cmd-icon-btn { width: 30px; height: 30px; padding: 0; font-size: 14px; border-radius: 8px; }
.dshw-board .dshwd-cmd-publish { height: 30px; padding: 0 12px; font-size: 12px; border-radius: 8px; }

/* Project Switcher Pills */
.dshw-board .dshwd-proj-pills { display: flex; align-items: center; gap: 4px; overflow-x: auto; scrollbar-width: none; padding-left: 6px; border-left: 1px solid var(--line); min-width: 0; }
.dshw-board .dshwd-proj-pills::-webkit-scrollbar { display: none; }
.dshw-board .dshwd-proj-pill { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 999px; border: 1px solid transparent; background: transparent; color: var(--text-2); font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: all .14s; }
.dshw-board .dshwd-proj-pill:hover { background: var(--bg-hover); color: var(--text-1); }
.dshw-board .dshwd-proj-pill.dshwd-on { background: var(--accent-soft); border-color: var(--accent-line); color: var(--accent); font-weight: 600; }
.dshw-board .dshwd-proj-pill-name { max-width: 110px; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-proj-pill-n { font-size: 10.5px; opacity: .75; }

/* Command Palette Trigger */
.dshw-board .dshwd-cmd-trigger { width: 100%; height: 32px; padding: 0 10px 0 12px; border-radius: 9px; border: 1px solid var(--line); background: var(--bg-card); color: var(--text-3); font-size: 12px; display: flex; align-items: center; gap: 8px; cursor: pointer; box-shadow: var(--card-shadow); transition: border-color .14s, color .14s; }
.dshw-board .dshwd-cmd-trigger:hover { border-color: var(--accent-line); color: var(--text-1); }
.dshw-board .dshwd-cmd-trigger-ico { font-size: 13px; opacity: .8; }
.dshw-board .dshwd-cmd-trigger-text { flex: 1; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-cmd-kbd { font-size: 10px; padding: 1px 6px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-rail); color: var(--text-3); }

/* Split / Kanban Mode Switch */
.dshw-board .dshwd-mode-switch { display: inline-flex; padding: 3px; border-radius: 9px; background: var(--bg-rail); border: 1px solid var(--line); gap: 2px; }
.dshw-board .dshwd-mode-btn { height: 24px; padding: 0 10px; border-radius: 6px; border: 0; background: transparent; color: var(--text-3); font-size: 11.5px; font-weight: 500; cursor: pointer; transition: all .14s; }
.dshw-board .dshwd-mode-btn:hover { color: var(--text-1); }
.dshw-board .dshwd-mode-btn.dshwd-on { background: var(--bg-card); color: var(--text-1); font-weight: 600; box-shadow: var(--card-shadow); }

/* Command Palette Modal */
.dshw-board .dshwd-palette-backdrop { align-items: flex-start; padding-top: 10vh; }
.dshw-board .dshwd-palette { width: 100%; max-width: 560px; max-height: 70vh; background: var(--bg-modal); border: 1px solid var(--line-strong); border-radius: 14px; box-shadow: var(--modal-shadow); display: flex; flex-direction: column; overflow: hidden; }
.dshw-board .dshwd-palette-head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-palette-ico { font-size: 16px; color: var(--accent); }
.dshw-board .dshwd-palette-input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--text-1); font-size: 14px; outline: none; }
.dshw-board .dshwd-palette-input::placeholder { color: var(--text-3); }
.dshw-board .dshwd-palette-list { flex: 1; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 2px; }
.dshw-board .dshwd-palette-group { padding: 8px 10px 4px; font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--text-3); }
.dshw-board .dshwd-palette-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 9px 12px; border: 0; border-radius: 9px; background: transparent; color: var(--text-1); text-align: left; cursor: pointer; transition: background .1s; }
.dshw-board .dshwd-palette-item.dshwd-on { background: var(--accent-soft); }
.dshw-board .dshwd-palette-item-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.dshw-board .dshwd-palette-item-title { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-palette-item-sub { font-size: 11px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-palette-empty { padding: 28px; text-align: center; color: var(--text-3); font-size: 13px; }
.dshw-board .dshwd-palette-foot { display: flex; gap: 16px; padding: 9px 16px; border-top: 1px solid var(--line); background: var(--bg-rail); font-size: 11px; color: var(--text-3); }

/* 4-Column Kanban Mission Board */
.dshw-board .dshwd-kanban-wrap { flex: 1; min-height: 0; overflow: auto; padding: 20px 22px 28px; background: var(--bg-canvas); }
.dshw-board .dshwd-kanban-grid { display: grid; grid-template-columns: repeat(4, minmax(260px, 1fr)); gap: 16px; min-height: 100%; align-items: start; }
.dshw-board .dshwd-kanban-col { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 14px; background: var(--bg-rail); border: 1px solid var(--line); min-height: 360px; }
.dshw-board .dshwd-kanban-col-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 4px 6px; }
.dshw-board .dshwd-kanban-col-title { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; color: var(--text-1); }
.dshw-board .dshwd-kanban-count { font-size: 11px; padding: 1px 7px; border-radius: 999px; background: var(--bg-card); border: 1px solid var(--line); color: var(--text-3); }
.dshw-board .dshwd-kanban-cards { display: flex; flex-direction: column; gap: 10px; }
.dshw-board .dshwd-kanban-empty { padding: 24px 12px; text-align: center; font-size: 12px; color: var(--text-3); border: 1px dashed var(--line); border-radius: 10px; }
.dshw-board .dshwd-kcard { display: flex; flex-direction: column; gap: 8px; padding: 12px 13px; border-radius: 11px; border: 1px solid var(--line); background: var(--bg-card); box-shadow: var(--card-shadow); transition: border-color .14s, transform .14s, box-shadow .14s; }
.dshw-board .dshwd-kcard:hover { border-color: var(--accent-line); transform: translateY(-1px); }
.dshw-board .dshwd-kcard--err { border-color: var(--err-line); }
.dshw-board .dshwd-kcard--warn { border-color: var(--warn-line); }
.dshw-board .dshwd-kcard-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dshw-board .dshwd-kcard-proj { border: 0; background: transparent; padding: 0; font-size: 11px; font-weight: 600; color: var(--accent); cursor: pointer; }
.dshw-board .dshwd-kcard-proj:hover { text-decoration: underline; }
.dshw-board .dshwd-kcard-body { display: flex; flex-direction: column; gap: 6px; padding: 0; border: 0; background: transparent; text-align: left; cursor: pointer; color: inherit; }
.dshw-board .dshwd-kcard-title { font-size: 13.5px; font-weight: 600; color: var(--text-1); line-height: 1.35; }
.dshw-board .dshwd-kcard-desc { font-size: 12px; color: var(--text-3); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dshw-board .dshwd-kcard-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.dshw-board .dshwd-kcard-foot { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-top: 8px; border-top: 1px solid var(--line); font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-kcard-branch { max-width: 115px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Visual Lifecycle Stepper */
.dshw-board .dshwd-stepper { list-style: none; margin: 0 0 14px; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--line); background: var(--bg-card); display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none; }
.dshw-board .dshwd-stepper::-webkit-scrollbar { display: none; }
.dshw-board .dshwd-step-node { display: inline-flex; align-items: center; gap: 7px; flex: 1 0 auto; font-size: 11.5px; color: var(--text-3); position: relative; }
.dshw-board .dshwd-step-node:not(:last-child)::after { content: ""; flex: 1; min-width: 14px; height: 2px; margin: 0 4px; background: var(--line); border-radius: 999px; }
.dshw-board .dshwd-step-node--done:not(:last-child)::after { background: var(--ok); }
.dshw-board .dshwd-step-pip { width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; font-size: 10.5px; font-weight: 700; border: 1px solid var(--line-strong); background: var(--bg-rail); color: var(--text-3); flex: none; }
.dshw-board .dshwd-step-node--done { color: var(--text-2); }
.dshw-board .dshwd-step-node--done .dshwd-step-pip { background: var(--ok-soft); border-color: var(--ok-line); color: var(--ok); }
.dshw-board .dshwd-step-node--active { color: var(--text-1); font-weight: 600; }
.dshw-board .dshwd-step-node--active .dshwd-step-pip { background: var(--cta-bg); border-color: transparent; color: var(--cta-text); box-shadow: 0 0 0 3px var(--accent-soft); }
.dshw-board .dshwd-step-node--err { color: var(--err); font-weight: 600; }
.dshw-board .dshwd-step-node--err .dshwd-step-pip { background: var(--err-soft); border-color: var(--err-line); color: var(--err); }

/* 2-Column Bento Overview Grid */
.dshw-board .dshwd-bento-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.9fr); gap: 16px; max-width: 1120px; align-items: start; }
.dshw-board .dshwd-bento-main, .dshw-board .dshwd-bento-side { display: flex; flex-direction: column; min-width: 0; }
.dshw-board .dshwd-criteria-progress { height: 6px; border-radius: 999px; background: var(--bg-rail); border: 1px solid var(--line); overflow: hidden; margin-bottom: 12px; }
.dshw-board .dshwd-criteria-progress i { display: block; height: 100%; background: linear-gradient(90deg, var(--accent) 0%, var(--ok) 100%); border-radius: inherit; transition: width .22s ease; }
.dshw-board .dshwd-check-done { opacity: .75; }

/* Diff File Navigator */
.dshw-board .dshwd-diff-layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 16px; align-items: start; max-width: 1180px; }
.dshw-board .dshwd-diff-nav { position: sticky; top: 0; display: flex; flex-direction: column; gap: 3px; padding: 10px; border-radius: 12px; border: 1px solid var(--line); background: var(--bg-card); box-shadow: var(--card-shadow); max-height: 68vh; overflow-y: auto; }
.dshw-board .dshwd-diff-nav-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 6px 8px; border: 0; border-radius: 7px; background: transparent; color: var(--text-2); font-size: 11.5px; text-align: left; cursor: pointer; transition: background .12s, color .12s; }
.dshw-board .dshwd-diff-nav-item:hover { background: var(--bg-hover); color: var(--text-1); }
.dshw-board .dshwd-diff-nav-item.dshwd-on { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.dshw-board .dshwd-diff-nav-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1; }
.dshw-board .dshwd-diff-nav-stat { font-size: 10.5px; flex: none; }
.dshw-board .dshwd-diff-main { min-width: 0; }

/* Responsive adjustments for Command Deck & Bento */
@container dshwboard (max-width: 1020px) {
  .dshw-board .dshwd-bento-grid { grid-template-columns: minmax(0, 1fr); }
  .dshw-board .dshwd-diff-layout { grid-template-columns: minmax(0, 1fr); }
  .dshw-board .dshwd-diff-nav { position: static; max-height: 180px; }
  .dshw-board .dshwd-proj-pills { display: none; }
}
@container dshwboard (max-width: 680px) {
  .dshw-board .dshwd-cmdbar-center { display: none; }
  .dshw-board .dshwd-cmd-brand-name { display: none; }
}
`
