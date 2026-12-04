/** Modals, inputs, notices, inspector panel, and toast overlays. */
export const WORKBENCH_MODALS_CSS = `
.dshw-board .dshwd-modal-backdrop { position: absolute; inset: 0; background: var(--backdrop); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 100; }
.dshw-board .dshwd-modal { width: 100%; max-width: 580px; max-height: 90%; background: var(--bg-modal); border-radius: 6px; border: 1px solid var(--line-strong); box-shadow: var(--modal-shadow); display: flex; flex-direction: column; overflow: hidden; }
.dshw-board .dshwd-modal.dshwd-modal-sm { max-width: 460px; }
.dshw-board .dshwd-modal-head { padding: 14px 18px; border-bottom: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dshw-board .dshwd-modal-title-group { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dshw-board .dshwd-modal-title { font-size: 14.5px; font-weight: 700; letter-spacing: -.02em; }
.dshw-board .dshwd-modal-badge { font-size: 11px; color: var(--accent); padding: 2px 7px; border-radius: 3px; border: 1px solid var(--accent-line); background: var(--accent-soft); white-space: nowrap; font-weight: 700; }
.dshw-board .dshwd-modal-body { padding: 18px; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 14px; }
.dshw-board .dshwd-field-row-2 { display: grid; grid-template-columns: 1.3fr 1fr; gap: 12px; }
.dshw-board .dshwd-field { display: flex; flex-direction: column; gap: 6px; }
.dshw-board .dshwd-label { font-size: 11.5px; font-weight: 500; color: var(--text-2); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dshw-board .dshwd-label-hint { font-weight: 400; font-size: 11px; color: var(--text-3); }
.dshw-board .dshwd-label-text { display: inline-flex; align-items: baseline; gap: 2px; }
.dshw-board .dshwd-required { color: var(--err); font-weight: 600; }
.dshw-board .dshwd-input, .dshw-board .dshwd-select, .dshw-board .dshwd-textarea { width: 100%; border-radius: 7px; border: 1px solid var(--line); background: var(--bg-stage); color: var(--text-1); font-family: inherit; font-size: 12.5px; outline: none; transition: border-color .14s, background .14s; }
.dshw-board .dshwd-input, .dshw-board .dshwd-select { height: 34px; padding: 0 10px; }
.dshw-board .dshwd-textarea { padding: 9px 11px; min-height: 92px; resize: vertical; line-height: 1.6; }
.dshw-board .dshwd-input::placeholder, .dshw-board .dshwd-textarea::placeholder { color: var(--text-3); }
.dshw-board .dshwd-input:focus, .dshw-board .dshwd-select:focus, .dshw-board .dshwd-textarea:focus { border-color: var(--accent-line); background: var(--bg-elevated); }
.dshw-board .dshwd-input:focus-visible, .dshw-board .dshwd-select:focus-visible, .dshw-board .dshwd-textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-criteria-box { border: 1px solid var(--line); border-radius: 7px; background: var(--bg-stage); overflow: hidden; }
.dshw-board .dshwd-criteria-items { display: flex; flex-direction: column; }
.dshw-board .dshwd-criteria-chip { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; border-bottom: 1px solid var(--line); font-size: 12px; color: var(--text-1); }
.dshw-board .dshwd-criteria-chip span { overflow-wrap: anywhere; }
.dshw-board .dshwd-criteria-remove { border: none; background: transparent; color: var(--text-3); cursor: pointer; font-size: 13px; padding: 0 4px; border-radius: 4px; }
.dshw-board .dshwd-criteria-remove:hover { color: var(--err); background: var(--err-soft); }
.dshw-board .dshwd-criteria-add-row { display: flex; align-items: center; gap: 6px; padding: 4px 6px; }
.dshw-board .dshwd-criteria-input { flex: 1; min-width: 0; height: 28px; border: none; background: transparent; color: var(--text-1); font-size: 12px; padding: 0 4px; outline: none; }
.dshw-board .dshwd-criteria-input::placeholder { color: var(--text-3); }
.dshw-board .dshwd-adv-toggle { display: inline-flex; align-items: center; gap: 6px; border: none; background: transparent; color: var(--text-3); font-size: 11.5px; font-weight: 500; cursor: pointer; align-self: flex-start; padding: 0; }
.dshw-board .dshwd-adv-toggle:hover { color: var(--text-2); }
.dshw-board .dshwd-adv-panel { display: none; padding: 12px; border-radius: 7px; border: 1px solid var(--line); background: var(--bg-rail); flex-direction: column; gap: 12px; }
.dshw-board .dshwd-adv-panel.dshwd-open { display: flex; }
.dshw-board .dshwd-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dshw-board .dshwd-switch-title { font-size: 12px; font-weight: 500; }
.dshw-board .dshwd-switch-desc { font-size: 11px; color: var(--text-3); margin-top: 2px; }
.dshw-board .dshwd-switch { position: relative; width: 34px; height: 20px; flex-shrink: 0; }
.dshw-board .dshwd-switch input { opacity: 0; width: 0; height: 0; }
.dshw-board .dshwd-slider { position: absolute; inset: 0; border-radius: 999px; background: var(--bg-active); border: 1px solid var(--line-strong); cursor: pointer; transition: .15s; }
.dshw-board .dshwd-slider::before { content: ""; position: absolute; width: 14px; height: 14px; left: 2px; top: 2px; border-radius: 50%; background: var(--text-2); transition: .15s; }
.dshw-board .dshwd-switch input:checked + .dshwd-slider { background: var(--cta-bg); border-color: var(--cta-bg); }
.dshw-board .dshwd-switch input:checked + .dshwd-slider::before { transform: translateX(14px); background: var(--cta-text); }
.dshw-board .dshwd-modal-foot { padding: 13px 20px; border-top: 1px solid var(--line); background: var(--bg-rail); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dshw-board .dshwd-modal-foot-meta { font-size: 11px; color: var(--text-3); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshw-board .dshwd-modal-foot-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.dshw-board .dshwd-alert { padding: 9px 11px; border-radius: 7px; border: 1px solid var(--err-line); background: var(--err-soft); color: var(--err); font-size: 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dshw-board .dshwd-alert-info { border-color: var(--accent-line); background: var(--accent-soft); color: var(--accent); }
.dshw-board .dshwd-alert-warn { border-color: var(--warn-line); background: var(--warn-soft); color: var(--warn); }
.dshw-board .dshwd-hint { color: var(--text-3); font-size: 11px; line-height: 1.5; }
/* Persistent inline notice: same text as the error toast, but it stays put. */
.dshw-board .dshwd-notice { align-items: flex-start; margin-bottom: 14px; }
.dshw-board .dshwd-notice-text { min-width: 0; overflow-wrap: anywhere; line-height: 1.5; }
.dshw-board .dshwd-notice-title { font-weight: 600; margin-bottom: 2px; }
.dshw-board .dshwd-notice-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; flex-wrap: wrap; }
.dshw-board .dshwd-btn-copy { flex-shrink: 0; padding: 0 6px; min-height: 22px; height: 22px; line-height: 22px; }
.dshw-board .dshwd-blocker-box { margin-top: 8px; padding: 8px 10px; border-radius: 7px; border: 1px solid var(--warn-line); background: var(--warn-soft); }
.dshw-board .dshwd-blocker-title { font-size: 11px; font-weight: 600; color: var(--warn); margin-bottom: 4px; }
.dshw-board .dshwd-blocker-list { margin: 0; padding-left: 16px; font-size: 11.5px; line-height: 1.55; color: var(--text-2); overflow-wrap: anywhere; }
.dshw-board .dshwd-confirm-details { margin-top: 10px; padding: 8px 10px; border-radius: 5px; background: var(--bg-rail); border: 1px solid var(--line); }
.dshw-board .dshwd-confirm-details .dshwd-kv { gap: 10px; }
.dshw-board .dshwd-confirm-section + .dshwd-confirm-section { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); }
.dshw-board .dshwd-confirm-section-label { font-size: 11px; font-weight: 600; color: var(--text-2); margin-bottom: 2px; }
.dshw-board .dshwd-insp-verdict { display: flex; align-items: flex-start; gap: 7px; margin-bottom: 8px; font-size: 12.5px; font-weight: 600; line-height: 1.45; }
.dshw-board .dshwd-verdict-dot { font-size: 10px; line-height: 1.6; flex-shrink: 0; }
.dshw-board .dshwd-verdict-text { color: var(--text-1); overflow-wrap: anywhere; }
.dshw-board .dshwd-verdict-ok .dshwd-verdict-text { color: var(--ok); }
.dshw-board .dshwd-verdict-warn .dshwd-verdict-text { color: var(--warn); }
.dshw-board .dshwd-verdict-err .dshwd-verdict-text { color: var(--err); }
.dshw-board .dshwd-verdict-muted .dshwd-verdict-text { color: var(--text-2); }
.dshw-board .dshwd-kv-path { gap: 8px; }
.dshw-board .dshwd-kv-path-copy { display: flex; align-items: flex-start; justify-content: flex-end; gap: 4px; min-width: 0; flex: 1 1 auto; }
.dshw-board .dshwd-path-wrap { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; direction: rtl; text-align: left; }
.dshw-board button:focus-visible, .dshw-board a[href]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dshw-board .dshwd-insp-narrow-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--line); background: var(--bg-rail); position: sticky; top: 0; z-index: 1; }
.dshw-board .dshwd-insp-narrow-title { font-size: 12px; font-weight: 600; color: var(--text-2); }
/* Hidden outside the narrow container; the 720px rule turns it into a sheet scrim. */
.dshw-board .dshwd-scrim { display: none; }
/* Danger zone: archive stays a normal outline action; cleanup and record
   deletion are grouped apart and must not read as equal-weight twins. */
.dshw-board .dshwd-insp-danger { margin-top: 2px; padding-top: 14px; border-top: 1px solid var(--err-line); }
.dshw-board .dshwd-insp-danger .dshwd-insp-title { color: var(--err); }
.dshw-board .dshwd-danger-stack { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
.dshw-board .dshwd-danger-stack .dshwd-btn { justify-content: flex-start; }
.dshw-board .dshwd-btn-danger-ghost { color: var(--err); background: transparent; border-color: var(--err-line); }
.dshw-board .dshwd-btn-danger-ghost:hover { background: var(--err-soft); border-color: var(--err); }
.dshw-board .dshwd-toast { position: absolute; left: 50%; bottom: 32px; transform: translateX(-50%) translateY(8px); padding: 7px 14px; border-radius: 4px; border: 1px solid transparent; background: var(--cta-bg); color: var(--cta-text); font-size: 12px; font-weight: 700; box-shadow: var(--modal-shadow); opacity: 0; pointer-events: none; transition: opacity .15s, transform .15s; z-index: 200; max-width: 80%; text-align: center; }
.dshw-board .dshwd-toast.dshwd-show { opacity: 1; transform: translateX(-50%) translateY(0); }
.dshw-board .dshwd-toast.dshwd-error { background: var(--toast-err-bg); color: var(--toast-err-text); border-color: var(--toast-err-line); }
.dshw-board .dshwd-management { height: 100%; min-height: 0; overflow: hidden; background: var(--bg-stage); }
.dshw-board .dshwd-management > .dshw-scope { height: 100%; min-height: 0; }
.dshw-board .dshwd-management .dshw-detail-inner.dshw-stage-grid { height: 100%; max-width: none; align-items: stretch; overflow: auto; }
.dshw-board .dshwd-management .dshw-stage { min-height: 100%; }
.dshw-board .dshwd-management .dshw-stage-body { flex: 1; min-height: 0; }
.dshw-board .dshwd-management .dshw-measure { max-width: none; }
.dshw-board .dshwd-management .dshw-inspector { position: static; align-self: stretch; overflow: auto; }
/* Project detail reuses the board's inspector toggle. Without these two rules
   the toggle flipped the state but left the panel (and its column) mounted, so
   the only "close" affordance on the project overview did nothing. The panel
   never overlays the stage: it is a column when wide and a stacked block when
   narrow, and it is closed by the same toggle that closes the task inspector. */
.dshw-board .dshwd-management .dshw-detail-inner.dshw-stage-grid.dshw-inspector-hidden { grid-template-columns: minmax(0, 1fr); }
.dshw-board .dshwd-management .dshw-detail-inner.dshw-stage-grid.dshw-inspector-hidden .dshw-inspector { display: none; }
/* Stacked project layout: a 100%-min-height on the stage makes the row claim
   the pane height, so a taller stage body spills out of its own box and the
   inspector row — placed right after that box — paints over the report card and
   swallows its buttons. Let the row size to its content instead; with a single
   row the grid still stretches it to the pane. */
.dshw-board .dshwd-management .dshw-detail-inner.dshw-stage-grid .dshw-stage { min-height: auto; }
.dshw-board .dshwd-criteria-box:focus-within { border-color: var(--accent-line); background: var(--bg-elevated); }
.dshw-board .dshwd-criteria-box:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 1px; }
.dshw-board .dshwd-criteria-box .dshwd-textarea { border: 0; border-radius: 0; background: transparent; min-height: 60px; box-shadow: none; }
.dshw-board .dshwd-criteria-box .dshwd-textarea:focus,
.dshw-board .dshwd-criteria-box .dshwd-textarea:focus-visible { outline: none; border: 0; background: transparent; }
.dshw-board select.dshwd-select,
.dshw-board select.dshwd-tag-filter,
.dshw-board select.dshwd-view-select,
.dshw-board .dshw-scope select.dshw-input {
  appearance: none; -webkit-appearance: none; padding-right: 28px; border-radius: 6px;
  border: 1px solid var(--line); background-color: var(--bg-stage);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b877f' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 9px center; background-size: 12px 12px;
  cursor: pointer;
}
.dshw-board select option { background-color: var(--bg-modal); color: var(--text-1); }
.dshw-board input[type='checkbox']:not(.dshwd-switch input) {
  appearance: none; -webkit-appearance: none; position: relative; width: 15px; height: 15px; flex-shrink: 0;
  border-radius: 4px; border: 1px solid var(--line-strong); background: var(--bg-stage); cursor: pointer;
}
.dshw-board input[type='checkbox']:not(.dshwd-switch input):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dshw-board input[type='checkbox']:not(.dshwd-switch input):checked { background: var(--accent); border-color: var(--accent); }
.dshw-board input[type='checkbox']:not(.dshwd-switch input):checked::after {
  content: ""; position: absolute; left: 4px; top: 1px; width: 4px; height: 8px;
  border: solid var(--cta-text); border-width: 0 1.8px 1.8px 0; transform: rotate(42deg);
}
.dshw-board .dshwd-field-err { margin-top: -10px; font-size: 11.5px; line-height: 1.4; color: var(--err); }
`
