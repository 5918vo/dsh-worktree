/** Container queries, narrow-screen drawer overlays, reduced motion, and touch targets. */
export const WORKBENCH_RESPONSIVE_CSS = `
@container dshwboard (max-width: 980px) {
  .dshw-board .dshwd-app { grid-template-columns: 248px minmax(0,1fr) 0; }
  .dshw-board .dshwd-app.dshwd-hide-left { grid-template-columns: 0 minmax(0,1fr) 0; }
  .dshw-board .dshwd-app.dshwd-hide-right { grid-template-columns: 248px minmax(0,1fr) 0; }
  .dshw-board .dshwd-app.dshwd-hide-left.dshwd-hide-right { grid-template-columns: 0 minmax(0,1fr) 0; }
  .dshw-board .dshwd-inspector { display: none; }
  .dshw-board .dshwd-app:not(.dshwd-hide-right) .dshwd-inspector { display: flex; position: absolute; right: 0; top: 46px; bottom: 0; width: 300px; z-index: 20; background: var(--bg-rail); box-shadow: var(--shadow-drawer); }
  .dshw-board .dshwd-stage-head { padding: 18px 20px 0; }
  .dshw-board .dshwd-stage-body { padding: 20px 20px 36px; }
  .dshw-board .dshwd-stage-title-row { flex-direction: column; }
}
@container dshwboard (max-width: 620px) {
  /* Only the paddings and metadata stacking still apply at this width: the
     single-column layout is owned by the 720px rule below. */
  .dshw-board .dshwd-stage-head { padding: 14px 14px 0; }
  .dshw-board .dshwd-stage-body { padding: 16px 14px 28px; }
  .dshw-board .dshwd-topbar { padding: 0 14px; }
  /* Metadata rows stack label over value once the stage is narrow. */
  .dshw-board .dshwd-meta-row { grid-template-columns: minmax(0, 1fr); gap: 4px; }
}
/* Below ~720px the board is one column: rail and inspector become overlay
   sheets, stage/task view keeps the full width, and nothing may overflow. */
@container dshwboard (max-width: 720px) {
  .dshw-board .dshwd-app,
  .dshw-board .dshwd-app.dshwd-hide-left,
  .dshw-board .dshwd-app.dshwd-hide-right,
  .dshw-board .dshwd-app.dshwd-hide-left.dshwd-hide-right { grid-template-columns: minmax(0,1fr); position: relative; }
  .dshw-board .dshwd-rail { display: none; }
  .dshw-board .dshwd-app:not(.dshwd-hide-left) .dshwd-rail { display: flex; position: absolute; left: 0; top: 0; bottom: 0; width: min(300px, 88%); z-index: 40; background: var(--bg-rail); box-shadow: var(--shadow-drawer); overscroll-behavior: contain; }
  .dshw-board .dshwd-stage, .dshw-board .dshwd-inspector { min-width: 0; }
  .dshw-board .dshwd-app:not(.dshwd-hide-right) .dshwd-inspector { display: flex; position: absolute; left: 0; right: 0; top: 0; bottom: 0; width: 100%; z-index: 45; overscroll-behavior: contain; scroll-padding-block-start: 48px; }
  .dshw-board .dshwd-stage-title-row { flex-direction: column; gap: 10px; }
  .dshw-board .dshwd-stage-title-row > div { min-width: 0; max-width: 100%; }
  .dshw-board .dshwd-stage-title-row > div:last-child { flex-wrap: wrap; flex-shrink: 1; }
  .dshw-board .dshwd-btn { white-space: normal; height: auto; max-width: 100%; }
  .dshw-board .dshwd-kv { flex-wrap: wrap; gap: 6px 10px; }
  .dshw-board .dshwd-kv-v { white-space: normal; overflow-wrap: anywhere; min-width: 0; }
  .dshw-board .dshwd-tabs { overflow-x: auto; }
  .dshw-board .dshwd-breadcrumb { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dshw-board .dshwd-attbar { flex-wrap: wrap; padding: 7px 10px; }
  .dshw-board .dshwd-attbar-text { white-space: normal; flex-basis: 100%; }
  .dshw-board .dshwd-attbar-links { margin-left: 0; }
  .dshw-board .dshwd-management .dshw-app,
  .dshw-board .dshwd-management .dshw-app.dshw-rail-hidden { grid-template-columns: minmax(0,1fr); }
  .dshw-board .dshwd-live-grid { grid-template-columns: minmax(0,1fr); }
  .dshw-board .dshwd-live-side { border-left: none; border-top: 1px solid var(--line); }
  .dshw-board .dshwd-live-log { max-height: none; }
  /* One scrim behind whichever sheet is open; both sheets sit above it. */
  .dshw-board .dshwd-scrim { display: block; position: absolute; inset: 0; z-index: 35; width: 100%; height: 100%; padding: 0; border: 0; background: var(--backdrop); cursor: pointer; }
  .dshw-board .dshwd-rail:focus-visible, .dshw-board .dshwd-inspector:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
}
@container dshwboard (max-width: 480px) {
  .dshw-board .dshwd-topbar { padding: 0 10px; gap: 6px; }
  /* Header buttons keep their glyph only: a wrapped label reads as broken
     layout at phone width. The full text stays in title/aria-label. */
  .dshw-board .dshwd-topbar .dshwd-btn { white-space: nowrap; flex: none; height: 30px; }
  .dshw-board .dshwd-topbar .dshwd-btn-label { display: none; }
  .dshw-board .dshwd-topbar-left { flex: 1 1 auto; }
  .dshw-board .dshwd-topbar-right { flex: none; }
  .dshw-board .dshwd-topbar-count { white-space: nowrap; flex: none; }
  .dshw-board .dshwd-breadcrumb { flex: 1 1 auto; }
  .dshw-board .dshwd-stage-head { padding: 10px 12px 0; }
  .dshw-board .dshwd-stage-title { font-size: 16px; }
  .dshw-board .dshwd-stage-sub { flex-wrap: wrap; gap: 6px; min-width: 0; }
  .dshw-board .dshwd-stage-sub > .dshwd-mono { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dshw-board .dshwd-stage-sub > .dshwd-btn,
  .dshw-board .dshwd-stage-sub > button { flex: none; }
}

/* Motion and touch are preferences, not decoration. */
@media (prefers-reduced-motion: reduce) {
  .dshw-board .dshwd-app { transition: none; }
  .dshw-board .dshwd-dot.dshwd-developing { animation: none; }
  .dshw-board .dshwd-toast { transition: opacity .001ms, transform .001ms; }
  .dshw-board .dshwd-item, .dshw-board .dshwd-item-action, .dshw-board .dshwd-btn,
  .dshw-board .dshwd-tab, .dshw-board .dshwd-input, .dshw-board .dshwd-select,
  .dshw-board .dshwd-textarea, .dshw-board .dshwd-prompt-chip { transition-duration: .001ms; }
}
@media (pointer: coarse) {
  /* Touch rows keep inline actions visible and every glyph target >=24px,
     while fine pointers keep the denser 20px rhythm. */
  .dshw-board .dshwd-item-actions { opacity: 1; }
  .dshw-board .dshwd-item-action, .dshw-board .dshwd-criteria-remove { width: 24px; height: 24px; min-width: 24px; min-height: 24px; }
  .dshw-board .dshwd-btn-mini { min-height: 24px; }
  .dshw-board .dshwd-tab { padding-top: 10px; padding-bottom: 12px; }
  .dshw-board .dshwd-drawer-close, .dshw-board .dshwd-insp-narrow-head .dshwd-btn { width: 32px; height: 32px; }
  .dshw-board .dshwd-search, .dshw-board .dshwd-input, .dshw-board .dshwd-select,
  .dshw-board .dshwd-textarea, .dshw-board .dshwd-prompt-input, .dshw-board .dshwd-palette-input { font-size: 16px; }
}

/* Shared drawer head: the same close affordance for the rail and inspector. */
.dshw-board .dshwd-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--line); background: var(--bg-rail); position: sticky; top: 0; z-index: 1; }
.dshw-board .dshwd-drawer-title { font-size: 12px; font-weight: 600; color: var(--text-2); }
.dshw-board .dshwd-drawer-close { flex: none; width: 32px; height: 32px; padding: 0; }
`
