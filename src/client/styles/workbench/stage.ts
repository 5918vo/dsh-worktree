/** Editorial Monolith: Focus Cockpit Hero, 1px Lifecycle Track, Side-by-Side Split Live panes, Tactile controls, Diff, and 4-LED Flight-Check Inspector. */
export const WORKBENCH_STAGE_CSS = `
/* Buttons */
.dshw-board .dshwd-btn { height: 30px; padding: 0 12px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-card); color: var(--text-1); font-size: 12px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: background-color .12s ease, border-color .12s ease, color .12s ease, transform .12s ease; white-space: nowrap; }
.dshw-board .dshwd-btn:hover:not(:disabled) { border-color: var(--line-strong); background: var(--bg-elevated); }
.dshw-board .dshwd-btn:active:not(:disabled) { transform: translateY(.5px); }
.dshw-board .dshwd-btn:disabled { opacity: .4; cursor: not-allowed; }
.dshw-board .dshwd-btn:focus-visible, .dshw-board .dshwd-seg-btn:focus-visible, .dshw-board .dshwd-split-btn:focus-visible, .dshw-board .dshwd-prompt-chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dshw-board .dshwd-btn svg { width: 14px; height: 14px; display: block; flex: none; }
.dshw-board .dshwd-btn-cta { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; font-weight: 650; }
.dshw-board .dshwd-btn-cta:hover:not(:disabled) { background: var(--cta-hover); border-color: transparent; }
.dshw-board .dshwd-btn-outline { background: var(--bg-canvas); border-color: var(--line-strong); color: var(--text-1); }
.dshw-board .dshwd-btn-outline:hover:not(:disabled) { background: var(--bg-hover); border-color: var(--text-3); }
.dshw-board .dshwd-btn-ghost { background: transparent; border-color: transparent; color: var(--text-2); padding: 0 8px; }
.dshw-board .dshwd-btn-ghost:hover:not(:disabled) { background: var(--bg-hover); color: var(--text-1); border-color: transparent; }
.dshw-board .dshwd-btn-danger { color: var(--err); background: var(--err-soft); border-color: var(--err-line); }
.dshw-board .dshwd-btn-mini { height: 24px; padding: 0 8px; font-size: 11px; border-radius: 4px; }

/* Main Stage */
.dshw-board .dshwd-stage { background: var(--bg-stage); display: flex; flex-direction: column; min-width: 0; min-height: 0; position: relative; }
.dshw-board .dshwd-topbar { height: 42px; padding: 0 20px; border-bottom: 1px solid var(--line); background: var(--bg-rail); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-shrink: 0; }
.dshw-board .dshwd-topbar-left, .dshw-board .dshwd-topbar-right { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dshw-board .dshwd-breadcrumb { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--text-3); padding: 2px 8px; border-radius: 3px; border: 1px solid var(--line); background: var(--bg-canvas); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshw-board .dshwd-breadcrumb strong { color: var(--text-1); font-weight: 600; }

/* Compact Single Stage Hero Header */
.dshw-board .dshwd-stage-head { padding: 9px 24px 0; border-bottom: 1px solid var(--line); flex-shrink: 0; background: var(--bg-rail); }
.dshw-board .dshwd-hero-route { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 6px; }
.dshw-board .dshwd-hero-route-right { display: flex; align-items: center; gap: 6px; flex: none; }
.dshw-board .dshwd-stage-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; margin-bottom: 8px; }
.dshw-board .dshwd-stage-title { font-size: 20px; font-weight: 700; letter-spacing: -.03em; line-height: 1.25; color: var(--text-1); margin: 0; }
.dshw-board .dshwd-stage-sub { margin-top: 6px; display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; font-size: 11.5px; color: var(--text-2); }

/* Ultra-Thin 1px Architectural Lifecycle Track */
.dshw-board .dshwd-life-track { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin: 0 0 7px; padding: 0; list-style: none; }
.dshw-board .dshwd-life-seg { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dshw-board .dshwd-life-bar { height: 2px; background: var(--line); border-radius: 1px; }
.dshw-board .dshwd-life-seg--done .dshwd-life-bar { background: var(--ok); }
.dshw-board .dshwd-life-seg--active .dshwd-life-bar { background: var(--accent); }
.dshw-board .dshwd-life-seg--err .dshwd-life-bar { background: var(--err); }
.dshw-board .dshwd-life-lbl { font-size: 11px; font-weight: 500; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-life-seg--done .dshwd-life-lbl { color: var(--text-2); }
.dshw-board .dshwd-life-seg--active .dshwd-life-lbl { color: var(--accent); }
.dshw-board .dshwd-life-seg--err .dshwd-life-lbl { color: var(--err); }

/* Chips */
.dshw-board .dshwd-chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; border: 1px solid var(--line); background: var(--bg-elevated); color: var(--text-2); white-space: nowrap; }
.dshw-board .dshwd-chip.dshwd-warn { background: var(--warn-soft); border-color: var(--warn-line); color: var(--warn); }
.dshw-board .dshwd-chip.dshwd-accent { background: var(--accent-soft); border-color: var(--accent-line); color: var(--accent); }
.dshw-board .dshwd-chip.dshwd-ok { background: var(--ok-soft); border-color: var(--ok-line); color: var(--ok); }
.dshw-board .dshwd-chip.dshwd-err { background: var(--err-soft); border-color: var(--err-line); color: var(--err); }
.dshw-board .dshwd-chip.dshwd-tag { background: var(--bg-canvas); border-color: var(--line); color: var(--text-2); font-family: var(--font-mono); }
.dshw-board .dshwd-chip.dshwd-weak { opacity: .65; }

/* Stage Tabs Bar + Split Live Toggle */
.dshw-board .dshwd-tabs-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dshw-board .dshwd-tabs { display: flex; gap: 18px; }
.dshw-board .dshwd-tab { position: relative; padding: 7px 0 9px; border: none; background: transparent; color: var(--text-3); font-size: 12.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: color .12s; }
.dshw-board .dshwd-tab:hover { color: var(--text-1); }
.dshw-board .dshwd-tab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 3px; }
.dshw-board .dshwd-tab.dshwd-active { color: var(--text-1); }
.dshw-board .dshwd-tab.dshwd-active::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--accent); }
.dshw-board .dshwd-split-btn { height: 28px; padding: 0 10px; margin-bottom: 4px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-canvas); color: var(--text-2); font-size: 11px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; transition: background-color .12s, border-color .12s, color .12s; }
.dshw-board .dshwd-split-btn:hover { border-color: var(--line-strong); color: var(--text-1); }
.dshw-board .dshwd-split-btn.dshwd-on { border-color: var(--line-strong); background: var(--bg-elevated); color: var(--text-1); box-shadow: inset 0 0 0 1px var(--line-strong); }

/* Stage Body + Side-by-Side Split Live Cockpit */
.dshw-board .dshwd-stage-body { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 24px 32px; }
.dshw-board .dshwd-stage-body.dshwd-cockpit { padding: 0; overflow: hidden; display: flex; }
.dshw-board .dshwd-cockpit-left { flex: 1.15; min-width: 0; overflow-y: auto; padding: 16px 24px 32px; }
.dshw-board .dshwd-cockpit-live { flex: 0.95; min-width: 310px; max-width: 48%; border-left: 1px solid var(--line); background: var(--code-bg); overflow-y: auto; padding: 14px 16px 24px; display: flex; flex-direction: column; }
.dshw-board .dshwd-measure { max-width: 820px; }
.dshw-board .dshwd-block { padding: 16px 0; margin-bottom: 0; border-bottom: 1px solid var(--line); }
.dshw-board .dshwd-block:first-child { padding-top: 0; }
.dshw-board .dshwd-block:last-child { border-bottom: none; }
.dshw-board .dshwd-block-label { font-size: 11px; font-weight: 600; color: var(--text-3); margin-bottom: 8px; }
.dshw-board .dshwd-block-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.dshw-board .dshwd-block-head .dshwd-block-label { margin-bottom: 0; min-width: 0; }
.dshw-board .dshwd-block-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.dshw-board .dshwd-prose { font-size: 13.5px; line-height: 1.7; color: var(--text-2); white-space: pre-wrap; }

/* Tactile One-Click Segmented Pill Groups (Replacing Native Selects) */
.dshw-board .dshwd-seg-group { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 2px; border-radius: 5px; border: 1px solid var(--line); background: var(--bg-rail); }
.dshw-board .dshwd-seg-btn { height: 26px; padding: 0 10px; border: 0; border-radius: 4px; background: transparent; color: var(--text-3); font-size: 11px; font-weight: 500; cursor: pointer; transition: background-color .1s, color .1s, box-shadow .1s; }
.dshw-board .dshwd-seg-btn:hover:not(:disabled) { color: var(--text-1); }
.dshw-board .dshwd-seg-btn.dshwd-on { background: var(--bg-elevated); color: var(--text-1); box-shadow: inset 0 0 0 1px var(--line-strong); }
.dshw-board .dshwd-seg-btn.dshwd-on-warn { background: var(--warn-soft); color: var(--warn); box-shadow: inset 0 0 0 1px var(--warn-line); }
.dshw-board .dshwd-seg-btn.dshwd-on-accent { background: var(--accent-soft); color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent-line); }

/* Meta Grid */
.dshw-board .dshwd-meta-grid { display: flex; flex-direction: column; gap: 11px; }
.dshw-board .dshwd-meta-row { display: grid; grid-template-columns: 92px minmax(0, 1fr); align-items: start; gap: 12px; }
.dshw-board .dshwd-meta-label { font-size: 11.5px; font-weight: 500; color: var(--text-3); padding-top: 4px; }
.dshw-board .dshwd-meta-value { min-width: 0; }
.dshw-board .dshwd-meta-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.dshw-board .dshwd-meta-chips .dshwd-btn { margin-left: auto; }
.dshw-board .dshwd-meta-editor { display: flex; flex-direction: column; gap: 6px; }
.dshw-board .dshwd-meta-editor-actions { display: flex; gap: 4px; }
.dshw-board .dshwd-meta-select { height: 28px; max-width: 220px; }
.dshw-board .dshwd-notes { font-size: 13px; }
.dshw-board .dshwd-notes-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dshw-board .dshwd-notes-input { width: 100%; }
.dshw-board .dshwd-meta-notes .dshwd-btn { margin-top: 5px; }

/* Lifecycle Timeline */
.dshw-board .dshwd-lifecycle-list { list-style: none; margin: 0; padding: 0; }
.dshw-board .dshwd-lifecycle-item { position: relative; display: flex; align-items: baseline; gap: 8px; padding: 4px 0 4px 18px; border-left: 1px solid var(--line); font-size: 12px; color: var(--text-2); }
.dshw-board .dshwd-lifecycle-dot { position: absolute; left: -3.5px; top: 10px; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
.dshw-board .dshwd-lifecycle-label { color: var(--text-1); font-weight: 500; }
.dshw-board .dshwd-lifecycle-sha { color: var(--text-3); font-size: 10.5px; }
.dshw-board .dshwd-lifecycle-time { margin-left: auto; color: var(--text-3); font-size: 11px; font-variant-numeric: tabular-nums; }

/* Acceptance Criteria */
.dshw-board .dshwd-check-progress { display: flex; gap: 4px; margin: 0 0 10px; }
.dshw-board .dshwd-check-segment { flex: 1 1 0; height: 3px; border-radius: 2px; background: var(--line-strong); }
.dshw-board .dshwd-check-segment-on { background: var(--ok); }
.dshw-board .dshwd-acceptance .dshwd-block-label { color: var(--text-1); }
.dshw-board .dshwd-check-list { display: flex; flex-direction: column; gap: 6px; }
.dshw-board .dshwd-check-toggle { background: var(--bg-card); border: 1px solid var(--line); border-radius: 4px; padding: 7px 10px; font: inherit; color: inherit; text-align: left; cursor: pointer; transition: border-color .12s; }
.dshw-board .dshwd-check-toggle:hover { border-color: var(--line-strong); }
.dshw-board .dshwd-check-toggle input[type='checkbox'] { width: 14px; height: 14px; margin: 2px 0 0; flex-shrink: 0; accent-color: var(--ok); }
.dshw-board .dshwd-check-readonly { color: var(--text-2); padding: 6px 8px; border-radius: 4px; background: var(--bg-card); border: 1px solid var(--line); }
.dshw-board .dshwd-check-done { opacity: .65; }
.dshw-board .dshwd-check-item { display: flex; align-items: flex-start; gap: 10px; font-size: 12.5px; line-height: 1.5; color: var(--text-1); overflow-wrap: anywhere; }
.dshw-board .dshwd-check-box { width: 15px; height: 15px; margin-top: 2px; border-radius: 3px; border: 1px solid var(--ok-line); display: grid; place-items: center; font-size: 10px; color: var(--ok); background: var(--ok-soft); flex-shrink: 0; }
.dshw-board .dshwd-check-box.dshwd-todo { background: transparent; border-color: var(--line-strong); color: transparent; }
.dshw-board .dshwd-check-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dshw-board .dshwd-check-toggle:disabled { cursor: default; opacity: .55; }
.dshw-board .dshwd-check-row { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: var(--text-2); cursor: pointer; }
.dshw-board .dshwd-check-row input { margin: 2px 0 0; flex: none; accent-color: var(--accent); }
.dshw-board .dshwd-check-label { color: var(--text-1); line-height: 1.45; }
.dshw-board .dshwd-check-hint { display: block; margin-top: 1px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-criteria-library { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; border-bottom: 1px solid var(--line); max-height: 160px; overflow-y: auto; }
.dshw-board .dshwd-stash-card { border: 1px solid var(--line); border-radius: 4px; padding: 8px 10px; background: var(--bg-canvas); display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; }
.dshw-board .dshwd-stash-actions { display: flex; flex-wrap: wrap; gap: 4px; }
.dshw-board .dshwd-input.dshwd-invalid, .dshw-board .dshwd-textarea.dshwd-invalid { border-color: var(--err); box-shadow: 0 0 0 2px var(--err-soft); }
.dshw-board .dshwd-diff-pre { font-family: var(--font-mono); font-size: 11.5px; line-height: 1.55; white-space: pre-wrap; word-break: break-all; color: var(--text-2); background: var(--code-bg); border: 1px solid var(--line); border-radius: 4px; padding: 10px; }

/* Live Session Panel */
.dshw-board .dshwd-stream { border: 1px solid var(--line); border-radius: 5px; background: var(--code-bg); overflow: hidden; }
.dshw-board .dshwd-stream-head { padding: 8px 12px; border-bottom: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-stream-body { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; font-size: 12px; }
.dshw-board .dshwd-log-row { display: grid; grid-template-columns: 58px minmax(0,1fr); gap: 12px; }
.dshw-board .dshwd-log-tag { font-size: 11px; color: var(--text-3); padding-top: 1px; }
.dshw-board .dshwd-log-main { color: var(--text-2); overflow-wrap: anywhere; }
.dshw-board .dshwd-log-main strong { display: block; color: var(--text-1); font-weight: 500; }
.dshw-board .dshwd-log-main p { margin: 3px 0 0; color: var(--text-3); white-space: pre-wrap; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.dshw-board .dshwd-live-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; padding: 8px 12px; border: 1px solid var(--line); border-bottom: none; border-radius: 5px 5px 0 0; background: var(--bg-rail); font-size: 11px; color: var(--text-2); }
.dshw-board .dshwd-live-stat { display: inline-flex; align-items: baseline; gap: 5px; min-width: 0; }
.dshw-board .dshwd-live-bar-k { font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-live-bar-grow { flex: 1 1 auto; }
.dshw-board .dshwd-live-grid { display: grid; grid-template-columns: minmax(0,1fr) 200px; border: 1px solid var(--line); border-radius: 0 0 5px 5px; background: var(--code-bg); overflow: hidden; }
.dshw-board .dshwd-cockpit-live .dshwd-live-grid { grid-template-columns: minmax(0, 1fr); }
.dshw-board .dshwd-cockpit-live .dshwd-live-side { border-left: 0; border-top: 1px solid var(--line); }
.dshw-board .dshwd-live-log { padding: 8px; display: flex; flex-direction: column; gap: 3px; max-height: 52vh; overflow-y: auto; font-size: 12px; }
.dshw-board .dshwd-live-side { border-left: 1px solid var(--line); padding: 12px; display: flex; flex-direction: column; gap: 14px; background: var(--bg-card); min-width: 0; }

/* Quick Prompts */
.dshw-board .dshwd-prompt { margin-top: 10px; display: flex; flex-direction: column; gap: 7px; }
.dshw-board .dshwd-prompt-chips { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.dshw-board .dshwd-prompt-title { font-size: 11px; font-weight: 600; color: var(--text-3); margin-right: 2px; }
.dshw-board .dshwd-prompt-chip { border: 1px solid var(--line); background: var(--bg-card); color: var(--text-2); border-radius: 3px; padding: 2px 8px; font-size: 11px; font-weight: 500; cursor: pointer; }
.dshw-board .dshwd-prompt-chip:hover:not(:disabled) { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
.dshw-board .dshwd-prompt-chip:disabled { opacity: .45; cursor: not-allowed; }
.dshw-board .dshwd-prompt-box { border: 1px solid var(--line); border-radius: 5px; background: var(--bg-card); overflow: hidden; }
.dshw-board .dshwd-prompt-input { display: block; width: 100%; box-sizing: border-box; border: 0; background: transparent; color: var(--text-1); font: inherit; font-size: 12px; line-height: 1.5; padding: 8px 10px; resize: vertical; min-height: 54px; }
.dshw-board .dshwd-prompt-box:focus-within { border-color: var(--accent); }
.dshw-board .dshwd-prompt-box:has(.dshwd-prompt-input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-prompt-input:focus { outline: none; }
.dshw-board .dshwd-prompt-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; border-top: 1px solid var(--line); background: var(--bg-rail); }
.dshw-board .dshwd-live-side-block { display: flex; flex-direction: column; gap: 5px; }
.dshw-board .dshwd-live-side-title { font-size: 11px; font-weight: 600; color: var(--text-3); }
.dshw-board .dshwd-step { border-radius: 4px; border: 1px solid transparent; }
.dshw-board .dshwd-step[open] { background: var(--bg-card); border-color: var(--line); }
.dshw-board .dshwd-step-head { display: flex; align-items: center; gap: 7px; padding: 5px 7px; cursor: pointer; list-style: none; min-width: 0; }
.dshw-board .dshwd-step-head::-webkit-details-marker { display: none; }
.dshw-board .dshwd-step-gutter { color: var(--text-3); font-size: 11px; flex: none; width: 18px; }
.dshw-board .dshwd-step-tag { flex: none; font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--text-3); border: 1px solid var(--line); border-radius: 4px; padding: 0 5px; }
.dshw-board .dshwd-step--think .dshwd-step-tag { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
.dshw-board .dshwd-step--tool .dshwd-step-tag { color: var(--ok); border-color: var(--ok-line); background: var(--ok-soft); }
.dshw-board .dshwd-step-title { min-width: 0; flex: 1 1 auto; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--text-1); font-size: 12px; }
.dshw-board .dshwd-step-meta { flex: none; font-size: 10px; color: var(--text-3); }
.dshw-board .dshwd-step-status { flex: none; font-size: 10px; font-weight: 600; }
.dshw-board .dshwd-step-body { padding: 3px 8px 9px 32px; color: var(--text-2); font-size: 11.5px; white-space: pre-wrap; overflow-wrap: anywhere; }
.dshw-board .dshwd-todo-mini { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: var(--text-2); }
.dshw-board .dshwd-todo-mini li { display: flex; gap: 7px; align-items: flex-start; overflow-wrap: anywhere; }
.dshw-board .dshwd-todo-mini li.dshwd-done { color: var(--text-3); text-decoration: line-through; }
.dshw-board .dshwd-todo-mark { flex: none; width: 12px; height: 12px; margin-top: 2px; border: 1px solid var(--line-strong); border-radius: 3px; display: grid; place-items: center; font-size: 9px; color: var(--ok); }
.dshw-board .dshwd-todo-mini li.dshwd-done .dshwd-todo-mark { border-color: var(--ok-line); background: var(--ok-soft); }
.dshw-board .dshwd-meter-row { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--text-2); }
.dshw-board .dshwd-meter { height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; margin-top: 4px; }
.dshw-board .dshwd-meter i { display: block; height: 100%; background: var(--accent); transition: width .25s ease; }
.dshw-board .dshwd-kv-live { gap: 8px; }
.dshw-board .dshwd-kv-live-value { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 4px 6px; min-width: 0; }

/* Diff Viewer */
.dshw-board .dshwd-diff-box { border: 1px solid var(--line); border-radius: 5px; background: var(--code-bg); overflow-x: auto; overflow-y: hidden; margin-bottom: 14px; }
.dshw-board .dshwd-diff-head { padding: 8px 12px; border-bottom: 1px solid var(--line); background: var(--bg-rail); display: flex; justify-content: space-between; gap: 12px; font-size: 11.5px; font-weight: 600; color: var(--text-1); }
.dshw-board .dshwd-diff-line { margin: 0; padding: 1.5px 12px; font-size: 11.5px; line-height: 1.65; white-space: pre; width: max-content; min-width: 100%; box-sizing: border-box; }
.dshw-board .dshwd-diff-line.dshwd-hunk { color: var(--accent); background: var(--accent-soft); }
.dshw-board .dshwd-diff-line.dshwd-add { background: var(--diff-add-bg); color: var(--ok); }
.dshw-board .dshwd-diff-line.dshwd-del { background: var(--diff-del-bg); color: var(--err); }
.dshw-board .dshwd-diff-line.dshwd-muted { color: var(--text-3); }

/* Right Flight-Check Inspector */
.dshw-board .dshwd-inspector { background: var(--bg-rail); border-left: 1px solid var(--line); display: flex; flex-direction: column; min-height: 0; overflow-y: auto; padding: 12px; gap: 12px; }
.dshw-board .dshwd-insp-sec { padding: 12px; border: 1px solid var(--line); border-radius: 5px; background: var(--bg-card); }
.dshw-board .dshwd-insp-title { font-size: 11px; font-weight: 600; color: var(--text-3); margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.dshw-board .dshwd-led-matrix { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 10px; }
.dshw-board .dshwd-led-cell { padding: 6px 8px; border-radius: 3px; border: 1px solid var(--line); background: var(--bg-canvas); display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dshw-board .dshwd-led-cell--pass { border-color: var(--ok-line); background: var(--ok-soft); }
.dshw-board .dshwd-led-cell--warn { border-color: var(--warn-line); background: var(--warn-soft); }
.dshw-board .dshwd-led-cell--err { border-color: var(--err-line); background: var(--err-soft); }
.dshw-board .dshwd-led-k { font-size: 11px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-led-v { font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-led-cell--pass .dshwd-led-v { color: var(--ok); }
.dshw-board .dshwd-led-cell--warn .dshwd-led-v { color: var(--warn); }
.dshw-board .dshwd-led-cell--err .dshwd-led-v { color: var(--err); }
.dshw-board .dshwd-kv { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 5px 0; font-size: 11.5px; border-top: 1px solid var(--line); }
.dshw-board .dshwd-kv:first-of-type { border-top: 0; }
.dshw-board .dshwd-kv-k { color: var(--text-3); flex-shrink: 0; }
.dshw-board .dshwd-kv-v { color: var(--text-1); text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dshw-board .dshwd-path-box { margin-top: 6px; padding: 7px 9px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-canvas); font-size: 11px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
.dshw-board .dshwd-path-box:hover { border-color: var(--accent-line); color: var(--text-1); }
.dshw-board .dshwd-text-muted { color: var(--text-3); }
.dshw-board .dshwd-text-ok { color: var(--ok); }
.dshw-board .dshwd-text-warn { color: var(--warn); }
.dshw-board .dshwd-text-err { color: var(--err); }
.dshw-board .dshwd-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 260px; color: var(--text-3); text-align: center; padding: 32px; }
.dshw-board .dshwd-empty-title { color: var(--text-1); font-size: 14.5px; font-weight: 600; letter-spacing: -.015em; }
`
