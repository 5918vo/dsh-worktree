/** Orbital Studio: Stage topbar, hero header, segmented pill tabs, Bento overview cards, live console, diff, and inspector cards. */
export const WORKBENCH_STAGE_CSS = `
/* Buttons */
.dshw-board .dshwd-btn { height: 30px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg-card); color: var(--text-1); font-size: 12px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-shadow: var(--card-shadow); transition: all .14s ease; white-space: nowrap; }
.dshw-board .dshwd-btn:hover:not(:disabled) { border-color: var(--line-strong); background: var(--bg-elevated); }
.dshw-board .dshwd-btn:active:not(:disabled) { transform: translateY(.5px); }
.dshw-board .dshwd-btn:disabled { opacity: .45; cursor: not-allowed; }
.dshw-board .dshwd-btn-cta { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; font-weight: 600; box-shadow: 0 2px 10px rgba(99,102,241,.28); }
.dshw-board .dshwd-btn-cta:hover:not(:disabled) { background: var(--cta-hover); border-color: transparent; box-shadow: 0 4px 14px rgba(99,102,241,.38); }
.dshw-board .dshwd-btn-ghost { background: transparent; border-color: transparent; box-shadow: none; color: var(--text-2); padding: 0 8px; }
.dshw-board .dshwd-btn-ghost:hover:not(:disabled) { background: var(--bg-hover); color: var(--text-1); border-color: transparent; }
.dshw-board .dshwd-btn-danger { color: var(--err); background: var(--err-soft); border-color: var(--err-line); box-shadow: none; }
.dshw-board .dshwd-btn-mini { height: 22px; padding: 0 8px; font-size: 10.5px; border-radius: 6px; }

/* Main Stage */
.dshw-board .dshwd-stage { background: var(--bg-stage); display: flex; flex-direction: column; min-width: 0; min-height: 0; position: relative; }
.dshw-board .dshwd-topbar { height: 50px; padding: 0 22px; border-bottom: 1px solid var(--line); background: var(--bg-glass); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; }
.dshw-board .dshwd-topbar-left, .dshw-board .dshwd-topbar-right { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dshw-board .dshwd-breadcrumb { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--text-3); padding: 4px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--bg-card); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-breadcrumb strong { color: var(--accent); font-weight: 600; }

/* Stage Hero Header */
.dshw-board .dshwd-stage-head { padding: 22px 32px 16px; border-bottom: 1px solid var(--line); flex-shrink: 0; background: radial-gradient(700px 180px at 15% 0%, var(--accent-soft), transparent 70%); }
.dshw-board .dshwd-stage-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 18px; }
.dshw-board .dshwd-stage-title { font-size: 22px; font-weight: 700; letter-spacing: -.03em; line-height: 1.25; color: var(--text-1); margin: 0; }
.dshw-board .dshwd-stage-sub { margin-top: 8px; display: flex; align-items: center; flex-wrap: wrap; gap: 7px 9px; font-size: 12px; color: var(--text-2); }

/* Chips */
.dshw-board .dshwd-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 500; border: 1px solid var(--line); background: var(--bg-card); color: var(--text-2); white-space: nowrap; }
.dshw-board .dshwd-chip.dshwd-warn { background: var(--warn-soft); border-color: var(--warn-line); color: var(--warn); }
.dshw-board .dshwd-chip.dshwd-accent { background: var(--accent-soft); border-color: var(--accent-line); color: var(--accent); }
.dshw-board .dshwd-chip.dshwd-ok { background: var(--ok-soft); border-color: var(--ok-line); color: var(--ok); }
.dshw-board .dshwd-chip.dshwd-err { background: var(--err-soft); border-color: var(--err-line); color: var(--err); }
.dshw-board .dshwd-chip.dshwd-tag { background: var(--bg-rail); border-color: var(--line); color: var(--text-2); font-family: "JetBrains Mono", ui-monospace, monospace; }
.dshw-board .dshwd-chip.dshwd-weak { opacity: .7; }

/* Segmented Pill Tabs */
.dshw-board .dshwd-tabs { display: inline-flex; align-items: center; gap: 4px; padding: 4px; border-radius: 10px; background: var(--bg-rail); border: 1px solid var(--line); }
.dshw-board .dshwd-tab { position: relative; padding: 6px 14px; border: none; border-radius: 7px; background: transparent; color: var(--text-3); font-size: 12.5px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; transition: color .14s, background .14s, box-shadow .14s; }
.dshw-board .dshwd-tab:hover { color: var(--text-1); }
.dshw-board .dshwd-tab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dshw-board .dshwd-tab.dshwd-active { color: var(--text-1); background: var(--bg-card); font-weight: 600; box-shadow: var(--card-shadow); }
.dshw-board .dshwd-tab.dshwd-active::after { display: none; }

/* Stage Body & Bento Cards */
.dshw-board .dshwd-stage-body { flex: 1; overflow-y: auto; padding: 24px 32px 48px; }
.dshw-board .dshwd-measure { max-width: 780px; }
.dshw-board .dshwd-block { padding: 18px 20px; margin-bottom: 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--bg-card); box-shadow: var(--card-shadow); }
.dshw-board .dshwd-block:last-child { margin-bottom: 0; }
.dshw-board .dshwd-block-label { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-3); margin-bottom: 12px; }
.dshw-board .dshwd-block-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.dshw-board .dshwd-block-head .dshwd-block-label { margin-bottom: 0; min-width: 0; }
.dshw-board .dshwd-block-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.dshw-board .dshwd-prose { font-size: 13.5px; line-height: 1.7; color: var(--text-2); white-space: pre-wrap; }

/* Meta Grid */
.dshw-board .dshwd-meta-grid { display: flex; flex-direction: column; gap: 12px; }
.dshw-board .dshwd-meta-row { display: grid; grid-template-columns: 104px minmax(0, 1fr); align-items: start; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-meta-row:last-child { padding-bottom: 0; border-bottom: none; }
.dshw-board .dshwd-meta-label { font-size: 12px; font-weight: 500; color: var(--text-3); padding-top: 4px; }
.dshw-board .dshwd-meta-value { min-width: 0; }
.dshw-board .dshwd-meta-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.dshw-board .dshwd-meta-chips .dshwd-btn { margin-left: auto; }
.dshw-board .dshwd-meta-editor { display: flex; flex-direction: column; gap: 6px; }
.dshw-board .dshwd-meta-editor-actions { display: flex; gap: 5px; }
.dshw-board .dshwd-meta-select { height: 30px; max-width: 220px; }
.dshw-board .dshwd-notes { font-size: 13px; }
.dshw-board .dshwd-notes-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dshw-board .dshwd-notes-input { width: 100%; }
.dshw-board .dshwd-meta-notes .dshwd-btn { margin-top: 6px; }

/* Lifecycle Timeline */
.dshw-board .dshwd-lifecycle-list { list-style: none; margin: 0; padding: 0; }
.dshw-board .dshwd-lifecycle-item { position: relative; display: flex; align-items: baseline; gap: 8px; padding: 5px 0 5px 20px; border-left: 2px solid var(--line); font-size: 12px; color: var(--text-2); }
.dshw-board .dshwd-lifecycle-dot { position: absolute; left: -5px; top: 10px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px var(--bg-card); }
.dshw-board .dshwd-lifecycle-label { color: var(--text-1); font-weight: 500; }
.dshw-board .dshwd-lifecycle-sha { color: var(--text-3); font-size: 10.5px; }
.dshw-board .dshwd-lifecycle-time { margin-left: auto; color: var(--text-3); font-size: 11px; font-variant-numeric: tabular-nums; }

/* Acceptance Criteria */
.dshw-board .dshwd-check-list { display: flex; flex-direction: column; gap: 8px; }
.dshw-board .dshwd-check-toggle { background: var(--bg-rail); border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; font: inherit; color: inherit; text-align: left; cursor: pointer; transition: border-color .14s; }
.dshw-board .dshwd-check-toggle:hover { border-color: var(--accent-line); }
.dshw-board .dshwd-check-toggle input[type='checkbox'] { width: 15px; height: 15px; margin: 0; flex-shrink: 0; accent-color: var(--accent); }
.dshw-board .dshwd-check-readonly { color: var(--text-2); padding: 6px 8px; border-radius: 8px; background: var(--bg-rail); }
.dshw-board .dshwd-check-readonly .dshwd-check-box { opacity: .65; }
.dshw-board .dshwd-check-item { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--text-1); }
.dshw-board .dshwd-check-box { width: 16px; height: 16px; border-radius: 5px; border: 1px solid var(--ok-line); display: grid; place-items: center; font-size: 10px; color: var(--ok); background: var(--ok-soft); flex-shrink: 0; }
.dshw-board .dshwd-check-box.dshwd-todo { background: transparent; border-color: var(--line-strong); color: transparent; }
.dshw-board .dshwd-check-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dshw-board .dshwd-check-toggle:disabled { cursor: default; opacity: .6; }
.dshw-board .dshwd-check-row { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: var(--text-2); cursor: pointer; }
.dshw-board .dshwd-check-row input { margin: 2px 0 0; flex: none; accent-color: var(--accent); }
.dshw-board .dshwd-check-label { color: var(--text-1); line-height: 1.45; }
.dshw-board .dshwd-check-hint { display: block; margin-top: 1px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-criteria-library { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; border-bottom: 1px solid var(--line); max-height: 160px; overflow-y: auto; }
.dshw-board .dshwd-stash-card { border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; background: var(--bg-rail); display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; }
.dshw-board .dshwd-stash-actions { display: flex; flex-wrap: wrap; gap: 4px; }
.dshw-board .dshwd-input.dshwd-invalid, .dshw-board .dshwd-textarea.dshwd-invalid { border-color: var(--err); box-shadow: 0 0 0 3px var(--err-soft); }
.dshw-board .dshwd-diff-pre { font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, monospace; font-size: 11.5px; line-height: 1.55; white-space: pre-wrap; word-break: break-all; color: var(--text-2); background: var(--code-bg); border: 1px solid var(--line); border-radius: 9px; padding: 12px; }

/* Live Session Panel */
.dshw-board .dshwd-stream { border: 1px solid var(--line); border-radius: 12px; background: var(--code-bg); overflow: hidden; box-shadow: var(--card-shadow); }
.dshw-board .dshwd-stream-head { padding: 10px 14px; border-bottom: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 11.5px; color: var(--text-3); }
.dshw-board .dshwd-stream-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 13px; font-size: 12px; }
.dshw-board .dshwd-log-row { display: grid; grid-template-columns: 58px minmax(0,1fr); gap: 12px; }
.dshw-board .dshwd-log-tag { font-size: 9px; letter-spacing: .1em; color: var(--text-3); padding-top: 1px; }
.dshw-board .dshwd-log-main { color: var(--text-2); overflow-wrap: anywhere; }
.dshw-board .dshwd-log-main strong { display: block; color: var(--text-1); font-weight: 500; }
.dshw-board .dshwd-log-main p { margin: 3px 0 0; color: var(--text-3); white-space: pre-wrap; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.dshw-board .dshwd-live-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; padding: 10px 14px; border: 1px solid var(--line); border-bottom: none; border-radius: 12px 12px 0 0; background: var(--bg-card); font-size: 11.5px; color: var(--text-2); }
.dshw-board .dshwd-live-stat { display: inline-flex; align-items: baseline; gap: 6px; min-width: 0; }
.dshw-board .dshwd-live-bar-k { font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--text-3); }
.dshw-board .dshwd-live-bar-grow { flex: 1 1 auto; }
.dshw-board .dshwd-live-grid { display: grid; grid-template-columns: minmax(0,1fr) 224px; border: 1px solid var(--line); border-radius: 0 0 12px 12px; background: var(--code-bg); overflow: hidden; box-shadow: var(--card-shadow); }
.dshw-board .dshwd-live-log { padding: 10px; display: flex; flex-direction: column; gap: 3px; max-height: 56vh; overflow-y: auto; font-size: 12px; }
.dshw-board .dshwd-live-side { border-left: 1px solid var(--line); padding: 14px; display: flex; flex-direction: column; gap: 16px; background: var(--bg-card); min-width: 0; }

/* Quick Prompts */
.dshw-board .dshwd-prompt { margin-top: 14px; display: flex; flex-direction: column; gap: 8px; }
.dshw-board .dshwd-prompt-chips { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.dshw-board .dshwd-prompt-title { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--text-3); margin-right: 2px; }
.dshw-board .dshwd-prompt-chip { border: 1px solid var(--line); background: var(--bg-card); color: var(--text-2); border-radius: 999px; padding: 3px 11px; font-size: 11.5px; font-weight: 500; cursor: pointer; transition: all .14s; }
.dshw-board .dshwd-prompt-chip:hover:not(:disabled) { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
.dshw-board .dshwd-prompt-chip:disabled { opacity: .5; cursor: not-allowed; }
.dshw-board .dshwd-prompt-box { border: 1px solid var(--line); border-radius: 12px; background: var(--bg-card); overflow: hidden; box-shadow: var(--card-shadow); transition: border-color .14s, box-shadow .14s; }
.dshw-board .dshwd-prompt-input { display: block; width: 100%; box-sizing: border-box; border: 0; background: transparent; color: var(--text-1); font: inherit; font-size: 12.5px; line-height: 1.55; padding: 10px 12px; resize: vertical; min-height: 62px; }
.dshw-board .dshwd-prompt-box:focus-within { border-color: var(--accent-line); box-shadow: 0 0 0 3px var(--accent-soft); }
.dshw-board .dshwd-prompt-input:focus { outline: none; }
.dshw-board .dshwd-prompt-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-top: 1px solid var(--line); background: var(--bg-rail); }
.dshw-board .dshwd-live-side-block { display: flex; flex-direction: column; gap: 6px; }
.dshw-board .dshwd-live-side-title { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--text-3); }
.dshw-board .dshwd-step { border-radius: 7px; }
.dshw-board .dshwd-step[open] { background: var(--bg-hover); }
.dshw-board .dshwd-step-head { display: flex; align-items: center; gap: 8px; padding: 5px 8px; cursor: pointer; list-style: none; min-width: 0; }
.dshw-board .dshwd-step-head::-webkit-details-marker { display: none; }
.dshw-board .dshwd-step-gutter { color: var(--text-3); font-size: 10.5px; flex: none; width: 18px; }
.dshw-board .dshwd-step-tag { flex: none; font-size: 9.5px; font-weight: 600; letter-spacing: .06em; color: var(--text-3); border: 1px solid var(--line); border-radius: 4px; padding: 1px 5px; }
.dshw-board .dshwd-step--think .dshwd-step-tag { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
.dshw-board .dshwd-step--tool .dshwd-step-tag { color: var(--text-2); }
.dshw-board .dshwd-step-title { min-width: 0; flex: 1 1 auto; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--text-1); }
.dshw-board .dshwd-step-meta { flex: none; font-size: 10.5px; color: var(--text-3); }
.dshw-board .dshwd-step-status { flex: none; font-size: 10.5px; font-weight: 500; }
.dshw-board .dshwd-step-body { padding: 3px 8px 10px 34px; color: var(--text-2); font-size: 11.5px; white-space: pre-wrap; overflow-wrap: anywhere; }
.dshw-board .dshwd-todo-mini { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--text-2); }
.dshw-board .dshwd-todo-mini li { display: flex; gap: 7px; align-items: flex-start; overflow-wrap: anywhere; }
.dshw-board .dshwd-todo-mini li.dshwd-done { color: var(--text-3); text-decoration: line-through; }
.dshw-board .dshwd-todo-mark { flex: none; width: 13px; height: 13px; margin-top: 2px; border: 1px solid var(--line-strong); border-radius: 4px; display: grid; place-items: center; font-size: 9px; color: var(--ok); }
.dshw-board .dshwd-todo-mini li.dshwd-done .dshwd-todo-mark { border-color: var(--ok-line); background: var(--ok-soft); }
.dshw-board .dshwd-meter-row { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--text-2); }
.dshw-board .dshwd-meter { height: 6px; border-radius: 999px; background: var(--bg-active); overflow: hidden; margin-top: 5px; }
.dshw-board .dshwd-meter i { display: block; height: 100%; background: linear-gradient(90deg, var(--accent) 0%, var(--ok) 100%); border-radius: inherit; transition: width .25s ease; }
.dshw-board .dshwd-kv-live { gap: 8px; }
.dshw-board .dshwd-kv-live-value { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 4px 6px; min-width: 0; }

/* Diff Viewer */
.dshw-board .dshwd-diff-box { border: 1px solid var(--line); border-radius: 12px; background: var(--code-bg); overflow-x: auto; overflow-y: hidden; margin-bottom: 16px; box-shadow: var(--card-shadow); }
.dshw-board .dshwd-diff-head { padding: 10px 14px; border-bottom: 1px solid var(--line); background: var(--bg-card); display: flex; justify-content: space-between; gap: 12px; font-size: 12px; font-weight: 500; color: var(--text-1); }
.dshw-board .dshwd-diff-line { margin: 0; padding: 2px 14px; font-size: 12px; line-height: 1.65; white-space: pre; width: max-content; min-width: 100%; box-sizing: border-box; }
.dshw-board .dshwd-diff-line.dshwd-hunk { color: var(--accent); background: var(--accent-soft); }
.dshw-board .dshwd-diff-line.dshwd-add { background: var(--diff-add-bg); color: var(--ok); }
.dshw-board .dshwd-diff-line.dshwd-del { background: var(--diff-del-bg); color: var(--err); }
.dshw-board .dshwd-diff-line.dshwd-muted { color: var(--text-3); }

/* Right Inspector — Elevated Mini-Cards */
.dshw-board .dshwd-inspector { background: var(--bg-rail); border-left: 1px solid var(--line); display: flex; flex-direction: column; min-height: 0; overflow-y: auto; padding: 14px; gap: 12px; }
.dshw-board .dshwd-insp-sec { padding: 14px; border: 1px solid var(--line); border-radius: 11px; background: var(--bg-card); box-shadow: var(--card-shadow); }
.dshw-board .dshwd-insp-sec:last-child { padding-bottom: 14px; }
.dshw-board .dshwd-insp-title { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--text-3); margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.dshw-board .dshwd-kv { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 5px 0; font-size: 12px; }
.dshw-board .dshwd-kv-k { color: var(--text-3); flex-shrink: 0; }
.dshw-board .dshwd-kv-v { color: var(--text-1); text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dshw-board .dshwd-path-box { margin-top: 6px; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg-rail); font-size: 11px; color: var(--text-2); word-break: break-all; cursor: pointer; transition: border-color .14s, color .14s; }
.dshw-board .dshwd-path-box:hover { border-color: var(--accent-line); color: var(--text-1); }
.dshw-board .dshwd-text-muted { color: var(--text-3); }
.dshw-board .dshwd-text-ok { color: var(--ok); }
.dshw-board .dshwd-text-warn { color: var(--warn); }
.dshw-board .dshwd-text-err { color: var(--err); }
.dshw-board .dshwd-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 260px; color: var(--text-3); text-align: center; padding: 32px; }
.dshw-board .dshwd-empty-title { color: var(--text-1); font-size: 15px; font-weight: 600; letter-spacing: -.015em; }
`
