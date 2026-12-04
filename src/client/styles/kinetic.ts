/**
 * Kinetic Atelier — Telemetry-grade motion, ambient state lighting,
 * specular surfaces, and tactile micro-interactions for the workbench.
 *
 * All colours derive from the workbench semantic tokens via `color-mix`,
 * so both dark and warm-light themes stay harmonious and WCAG-safe.
 */

export const KINETIC_CSS = `
/* ---------- motion tokens & keyframes --------------------------------------- */
.dshw-board {
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --aura-color: var(--accent);
}
.dshw-board[data-stage-status="developing"] { --aura-color: var(--accent); }
.dshw-board[data-stage-status="review"],
.dshw-board[data-stage-status="reviewing"] { --aura-color: var(--warn); }
.dshw-board[data-stage-status="merged"] { --aura-color: var(--ok); }
.dshw-board[data-stage-status="broken"] { --aura-color: var(--err); }
.dshw-board[data-stage-status="ready"],
.dshw-board[data-stage-status="cleaned"],
.dshw-board[data-stage-status="project"] { --aura-color: var(--text-3); }

@keyframes dshwk-stage-in {
  0% { opacity: 0; transform: translateY(10px) scale(0.994); filter: blur(2px); }
  100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
}
@keyframes dshwk-modal-in {
  0% { opacity: 0; transform: translateY(14px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes dshwk-backdrop-in {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes dshwk-bar-scan {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@keyframes dshwk-shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(220%); }
}
@keyframes dshwk-radar {
  0% { transform: scale(1); opacity: 0.75; }
  100% { transform: scale(2.8); opacity: 0; }
}
@keyframes dshwk-check-pop {
  0% { transform: scale(0.75); }
  55% { transform: scale(1.16); }
  100% { transform: scale(1); }
}
@keyframes dshwk-rail-indicator {
  0% { transform: scaleY(0.2); opacity: 0; }
  100% { transform: scaleY(1); opacity: 1; }
}
@keyframes dshwk-float-in {
  0% { opacity: 0; transform: translateY(6px); }
  100% { opacity: 1; transform: translateY(0); }
}

/* ---------- architectural dot-grid & state-aware ambient aura --------------- */
.dshw-board .dshwd-stage {
  position: relative;
  background-color: var(--bg-stage);
  background-image:
    radial-gradient(620px 260px at 50% -40px, color-mix(in srgb, var(--aura-color) 13%, transparent), transparent 72%),
    radial-gradient(color-mix(in srgb, var(--line-strong) 42%, transparent) 1px, transparent 1px);
  background-size: 100% 100%, 22px 22px;
  background-position: 0 0, -1px -1px;
  transition: background-image .45s var(--ease-spring);
}
.dshw-board[data-theme="light"] .dshwd-stage {
  background-image:
    radial-gradient(640px 240px at 50% -40px, color-mix(in srgb, var(--aura-color) 10%, transparent), transparent 72%),
    radial-gradient(color-mix(in srgb, var(--line-strong) 55%, transparent) 1px, transparent 1px);
}

/* 2px luminous telemetry strip along the top edge of the stage */
.dshw-board .dshwd-stage::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 6;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--aura-color) 85%, transparent) 50%,
    transparent 100%
  );
  opacity: .75;
  transition: opacity .3s ease;
}
.dshw-board[data-stage-status="developing"] .dshwd-stage::before {
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--accent) 25%, transparent) 25%,
    var(--accent) 50%,
    color-mix(in srgb, var(--accent) 25%, transparent) 75%,
    transparent 100%
  );
  background-size: 200% 100%;
  animation: dshwk-bar-scan 2.8s linear infinite;
  opacity: 1;
}

/* ---------- telemetry topbar & frosted surface ------------------------------ */
.dshw-board .dshwd-topbar {
  background: color-mix(in srgb, var(--bg-stage) 82%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  position: relative;
  z-index: 5;
}
.dshw-board .dshwd-logo-mark {
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 10px color-mix(in srgb, var(--cta-bg) 35%, transparent);
  transition: transform .25s var(--ease-bounce), box-shadow .25s ease;
}
.dshw-board .dshwd-logo:hover .dshwd-logo-mark {
  transform: rotate(-6deg) scale(1.08);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--accent) 45%, transparent);
}
.dshw-board .dshwd-live-pulse {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-elevated) 85%, transparent);
  font-size: 10.5px;
  color: var(--text-3);
  letter-spacing: .04em;
  user-select: none;
}
.dshw-board .dshwd-live-pulse-dot {
  position: relative;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ok);
}
.dshw-board .dshwd-live-pulse-dot::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--ok);
  animation: dshwk-radar 2.4s var(--ease-spring) infinite;
}
.dshw-board .dshwd-kbd-trigger {
  width: 26px;
  height: 26px;
  padding: 0;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

/* ---------- rail kinetic interactions --------------------------------------- */
.dshw-board .dshwd-item {
  transition:
    background .18s var(--ease-spring),
    border-color .18s var(--ease-spring),
    transform .22s var(--ease-spring),
    box-shadow .22s var(--ease-spring);
}
.dshw-board .dshwd-item:hover {
  transform: translateX(2px);
}
.dshw-board .dshwd-item.dshwd-active {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--accent) 11%, var(--bg-elevated)) 0%,
    var(--bg-elevated) 42%
  );
  border-color: color-mix(in srgb, var(--accent) 34%, var(--line));
  box-shadow:
    inset 2.5px 0 0 var(--accent),
    0 4px 16px -6px color-mix(in srgb, var(--accent) 28%, transparent),
    var(--specular);
  transform: translateX(0);
}
.dshw-board .dshwd-item.dshwd-active::before {
  content: "";
  position: absolute;
  left: -1px;
  top: 7px;
  bottom: 7px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--accent);
  box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 65%, transparent);
  transform-origin: center;
  animation: dshwk-rail-indicator .26s var(--ease-bounce) both;
}
.dshw-board .dshwd-item-actions {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  background: color-mix(in srgb, var(--bg-elevated) 88%, transparent);
  transform: translateX(4px) scale(0.94);
  transition: opacity .16s ease, transform .22s var(--ease-spring);
}
.dshw-board .dshwd-item:hover .dshwd-item-actions,
.dshw-board .dshwd-item:focus-within .dshwd-item-actions,
.dshw-board .dshwd-item.dshwd-item-more-open .dshwd-item-actions {
  transform: translateX(0) scale(1);
}
.dshw-board .dshwd-item-action {
  transition: color .14s ease, background .14s ease, transform .18s var(--ease-bounce);
}
.dshw-board .dshwd-item-action:hover {
  transform: scale(1.12);
}

/* Radar ping on developing dots */
.dshw-board .dshwd-dot.dshwd-developing {
  position: relative;
}
.dshw-board .dshwd-dot.dshwd-developing::after {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: 50%;
  border: 1.5px solid var(--accent);
  animation: dshwk-radar 1.9s var(--ease-spring) infinite;
}

/* ---------- stage entrance, tabs & spotlight cards -------------------------- */
.dshw-board .dshwd-stage-enter {
  animation: dshwk-stage-in .32s var(--ease-spring) both;
}
.dshw-board .dshwd-stage-head {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg-stage) 65%, transparent) 0%,
    color-mix(in srgb, var(--bg-stage) 92%, transparent) 100%
  );
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.dshw-board .dshwd-stage-title {
  font-size: 21px;
  letter-spacing: -.03em;
}
.dshw-board .dshwd-tab {
  transition: color .18s ease, transform .18s var(--ease-spring);
}
.dshw-board .dshwd-tab:active {
  transform: translateY(1px);
}
.dshw-board .dshwd-tab.dshwd-active::after {
  height: 2px;
  background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--text-1) 80%, var(--accent)));
  box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 55%, transparent);
  border-radius: 2px 2px 0 0;
}

/* Tactile buttons with sheen sweep on CTA */
.dshw-board .dshwd-btn {
  transition:
    background .16s var(--ease-spring),
    border-color .16s var(--ease-spring),
    color .16s ease,
    transform .18s var(--ease-bounce),
    box-shadow .2s ease;
}
.dshw-board .dshwd-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px -4px rgba(0,0,0,.28), var(--specular);
}
.dshw-board .dshwd-btn:active:not(:disabled) {
  transform: translateY(0.5px) scale(0.98);
}
.dshw-board .dshwd-btn-cta {
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 12px -2px color-mix(in srgb, var(--cta-bg) 42%, transparent);
}
.dshw-board .dshwd-btn-cta::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 45%;
  height: 100%;
  background: linear-gradient(110deg, transparent 0%, rgba(255,255,255,.28) 50%, transparent 100%);
  transform: translateX(-140%);
  pointer-events: none;
}
.dshw-board .dshwd-btn-cta:hover:not(:disabled)::after {
  animation: dshwk-shimmer .75s var(--ease-spring);
}

/* Acceptance progress bar shimmer & elastic checkboxes */
.dshw-board .dshwd-check-segment {
  position: relative;
  overflow: hidden;
  height: 4px;
  transition: background .3s var(--ease-spring);
}
.dshw-board .dshwd-check-segment-on {
  background: linear-gradient(90deg, color-mix(in srgb, var(--ok) 85%, var(--accent)), var(--ok));
  box-shadow: 0 0 8px color-mix(in srgb, var(--ok) 45%, transparent);
}
.dshw-board .dshwd-check-toggle input[type='checkbox']:checked {
  animation: dshwk-check-pop .28s var(--ease-bounce);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
}
.dshw-board .dshwd-check-item {
  padding: 5px 8px;
  margin: 0 -8px;
  border-radius: 7px;
  transition: background .16s ease, transform .18s var(--ease-spring);
}
.dshw-board .dshwd-check-item:hover {
  background: color-mix(in srgb, var(--bg-hover) 70%, transparent);
  transform: translateX(2px);
}

/* Unified select dropdowns matching the left rail attention-filter pill style */
.dshw-board select.dshwd-select,
.dshw-board select.dshwd-tag-filter,
.dshw-board select.dshwd-view-select,
.dshw-board .dshw-scope select.dshw-input {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 28px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background-color: var(--bg-stage);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b877f' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 9px center;
  background-size: 12px 12px;
  color: var(--text-1);
  cursor: pointer;
  transition: border-color .14s ease, background-color .14s ease, box-shadow .16s ease;
}
.dshw-board select.dshwd-tag-filter,
.dshw-board select.dshwd-view-select {
  height: 27px;
  padding-left: 9px;
  font-size: 12px;
  color: var(--text-2);
}
.dshw-board select.dshwd-select:hover:not(:disabled),
.dshw-board select.dshwd-tag-filter:hover:not(:disabled),
.dshw-board select.dshwd-view-select:hover:not(:disabled),
.dshw-board .dshw-scope select.dshw-input:hover:not(:disabled) {
  border-color: var(--line-strong);
  background-color: var(--bg-elevated);
  color: var(--text-1);
}
.dshw-board select.dshwd-select:focus,
.dshw-board select.dshwd-tag-filter:focus,
.dshw-board select.dshwd-view-select:focus,
.dshw-board .dshw-scope select.dshw-input:focus {
  border-color: var(--accent-line);
  background-color: var(--bg-elevated);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 18%, transparent);
}
.dshw-board select option {
  background-color: var(--bg-modal);
  color: var(--text-1);
}

/* Unified custom checkbox across board overview, modals and project dialogs (excludes .dshwd-switch). */
.dshw-board input[type='checkbox']:not(.dshwd-switch input) {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  background: var(--bg-stage);
  cursor: pointer;
  transition: background .14s ease, border-color .14s ease, box-shadow .16s ease;
}
.dshw-board input[type='checkbox']:not(.dshwd-switch input):hover:not(:disabled) {
  border-color: var(--accent-line);
}
.dshw-board input[type='checkbox']:not(.dshwd-switch input):checked {
  background: var(--accent);
  border-color: var(--accent);
  animation: dshwk-check-pop .26s var(--ease-bounce);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
}
.dshw-board input[type='checkbox']:not(.dshwd-switch input):checked::after {
  content: "";
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid var(--cta-text);
  border-width: 0 1.8px 1.8px 0;
  transform: rotate(42deg);
}
.dshw-board input[type='checkbox']:not(.dshwd-switch input):disabled {
  opacity: .42;
  cursor: not-allowed;
}

/* Modal polish: clean close button, borderless inner criteria textarea, inline field error */
.dshw-board .dshwd-modal-close,
.dshw-board .dshwd-modal-head > .dshwd-btn-ghost {
  width: 28px;
  height: 28px;
  padding: 0;
  font-size: 16px;
  line-height: 1;
  border-radius: 6px;
  color: var(--text-3);
}
.dshw-board .dshwd-modal-close:hover:not(:disabled),
.dshw-board .dshwd-modal-head > .dshwd-btn-ghost:hover:not(:disabled) {
  color: var(--text-1);
  background: var(--bg-hover);
}
.dshw-board .dshwd-criteria-box {
  transition: border-color .15s ease, background .15s ease;
}
.dshw-board .dshwd-criteria-box:focus-within {
  border-color: var(--accent-line);
  background: var(--bg-elevated);
}
.dshw-board .dshwd-criteria-box .dshwd-textarea {
  border: 0;
  border-radius: 0;
  background: transparent;
  min-height: 60px;
  box-shadow: none;
}
.dshw-board .dshwd-criteria-box .dshwd-textarea:focus,
.dshw-board .dshwd-criteria-box .dshwd-textarea:focus-visible {
  outline: none;
  border: 0;
  background: transparent;
}
.dshw-board .dshwd-field-err {
  margin-top: -10px;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--err);
}
.dshw-board .dshwd-management .dshw-stage-body {
  padding-bottom: 56px;
}

/* Spotlight hover cards (command output, notices, diff boxes, live panel) */
.dshw-board .dshwd-cmd-row,
.dshw-board .dshwd-diff-box,
.dshw-board .dshwd-live-bar,
.dshw-board .dshwd-live-grid {
  transition: border-color .2s ease, box-shadow .22s ease, transform .22s var(--ease-spring);
}
.dshw-board .dshwd-cmd-row:hover,
.dshw-board .dshwd-diff-box:hover {
  border-color: color-mix(in srgb, var(--aura-color) 35%, var(--line-strong));
  box-shadow: 0 6px 20px -10px color-mix(in srgb, var(--aura-color) 25%, transparent);
}

/* ---------- modals & toast spring physics ----------------------------------- */
.dshw-board .dshwd-modal-backdrop {
  animation: dshwk-backdrop-in .2s ease both;
  backdrop-filter: blur(10px) saturate(1.15);
  -webkit-backdrop-filter: blur(10px) saturate(1.15);
}
.dshw-board .dshwd-modal {
  border: 1px solid color-mix(in srgb, var(--line-strong) 85%, var(--accent));
  animation: dshwk-modal-in .28s var(--ease-spring) both;
}
.dshw-board .dshwd-toast {
  transition: opacity .22s var(--ease-spring), transform .28s var(--ease-bounce);
  box-shadow: 0 10px 28px -6px rgba(0,0,0,.45);
}

/* ---------- project overview editorial polish ------------------------------- */
.dshw-board .dshwd-management .dshw-stats {
  gap: 10px;
  border-top: 0;
  margin-bottom: 22px;
}
.dshw-board .dshwd-management .dshw-stat {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid var(--dshw-border);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg-elevated) 92%, transparent) 0%,
    color-mix(in srgb, var(--bg-stage) 96%, transparent) 100%
  );
  box-shadow: var(--specular);
  transition: transform .22s var(--ease-spring), border-color .2s ease, box-shadow .22s ease;
  animation: dshwk-float-in .35s var(--ease-spring) both;
}
.dshw-board .dshwd-management .dshw-stat:nth-child(2) { animation-delay: 45ms; }
.dshw-board .dshwd-management .dshw-stat:nth-child(3) { animation-delay: 90ms; }
.dshw-board .dshwd-management .dshw-stat:nth-child(4) { animation-delay: 135ms; }
.dshw-board .dshwd-management .dshw-stat + .dshw-stat {
  border-left: 1px solid var(--dshw-border);
  padding-left: 16px;
}
.dshw-board .dshwd-management .dshw-stat:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--accent) 45%, var(--dshw-border-strong));
  box-shadow: 0 8px 22px -10px color-mix(in srgb, var(--accent) 30%, transparent), var(--specular);
}
.dshw-board .dshwd-management .dshw-stat-num {
  font-size: 28px;
  font-weight: 500;
}
.dshw-board .dshwd-management .dshw-act-row {
  transition: background .16s ease, transform .18s var(--ease-spring);
}
.dshw-board .dshwd-management .dshw-act-row:hover {
  transform: translateX(3px);
}

/* ---------- keyboard shortcut matrix modal ---------------------------------- */
.dshw-board .dshwd-kbd-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
}
.dshw-board .dshwd-kbd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 10px;
  border-radius: 7px;
  border: 1px solid var(--line);
  background: var(--bg-stage);
  font-size: 12px;
  color: var(--text-2);
}
.dshw-board .dshwd-kbd-keys {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
}
.dshw-board .dshwd-kbd-cap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 5px;
  border: 1px solid var(--line-strong);
  border-bottom-width: 2px;
  background: var(--bg-elevated);
  color: var(--text-1);
  font-size: 11px;
  font-weight: 600;
}
@container dshwboard (max-width: 560px) {
  .dshw-board .dshwd-kbd-grid { grid-template-columns: minmax(0, 1fr); }
}

/* ---------- reduced-motion respect ------------------------------------------ */
@media (prefers-reduced-motion: reduce) {
  .dshw-board .dshwd-stage::before,
  .dshw-board .dshwd-live-pulse-dot::after,
  .dshw-board .dshwd-dot.dshwd-developing::after,
  .dshw-board .dshwd-item.dshwd-active::before,
  .dshw-board .dshwd-stage-enter,
  .dshw-board .dshwd-btn-cta::after,
  .dshw-board .dshwd-check-toggle input[type='checkbox']:checked,
  .dshw-board .dshwd-modal-backdrop,
  .dshw-board .dshwd-modal,
  .dshw-board .dshwd-management .dshw-stat {
    animation: none !important;
  }
  .dshw-board .dshwd-item:hover,
  .dshw-board .dshwd-btn:hover:not(:disabled),
  .dshw-board .dshwd-check-item:hover,
  .dshw-board .dshwd-management .dshw-stat:hover,
  .dshw-board .dshwd-management .dshw-act-row:hover {
    transform: none !important;
  }
}
`
