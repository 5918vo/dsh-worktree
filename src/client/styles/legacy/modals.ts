/** Modals, diff cards, toasts, optical stage/inspector split, and responsive rules. */
export const LEGACY_MODALS_CSS = `
/* modal ------------------------------------------------------------------ */
.dshw-modal-layer{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--dshw-overlay);animation:dshw-fade-in .14s ease-out}
.dshw-modal{width:min(620px,100%);max-height:min(84vh,760px);display:flex;flex-direction:column;background:var(--dshw-surface);border:1px solid var(--dshw-border-strong);border-radius:12px;box-shadow:var(--dshw-shadow-lg),inset 0 1px 0 rgba(255,255,255,.05);overflow:hidden;animation:dshw-modal-in .16s ease-out}
.dshw-modal--sm{width:min(560px,100%)}
.dshw-modal--lg{width:min(680px,100%)}
@keyframes dshw-fade-in{from{opacity:0}to{opacity:1}}
@keyframes dshw-modal-in{from{opacity:0;transform:translateY(8px) scale(.988)}to{opacity:1;transform:none}}
.dshw-modal-head{display:flex;align-items:flex-start;gap:11px;padding:17px 20px 14px;border-bottom:1px solid var(--dshw-border-soft);flex:none}
.dshw-modal-icon{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;flex:none;background:var(--dshw-brand-soft);color:var(--dshw-brand);border:1px solid var(--dshw-brand-border)}
.dshw-modal-icon .dshw-ico{width:17px;height:17px}
.dshw-modal-icon--danger{background:var(--dshw-danger-soft);color:var(--dshw-danger);border-color:var(--dshw-danger-border)}
.dshw-modal-icon--warn{background:var(--dshw-warn-soft);color:var(--dshw-warn);border-color:var(--dshw-warn-border)}
.dshw-modal-head-copy{min-width:0;flex:1;padding-top:1px}
.dshw-modal-title{font-size:15.5px;font-weight:650;line-height:1.35;letter-spacing:-.005em}
.dshw-modal-sub{font-size:11.5px;color:var(--dshw-text-3);line-height:1.55;margin-top:3px}
.dshw-modal-close{width:30px;height:30px;flex:none;display:grid;place-items:center;border:1px solid transparent;background:transparent;color:var(--dshw-text-3);border-radius:8px;margin:-2px -5px 0 0;padding:0}
.dshw-modal-close:hover{background:var(--dshw-surface-2);color:var(--dshw-text)}
.dshw-modal-close .dshw-ico{width:16px;height:16px}
.dshw-modal-body{padding:17px 20px 18px;overflow:auto;flex:1;min-height:0;overscroll-behavior:contain}
.dshw-modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:13px 20px;border-top:1px solid var(--dshw-border-soft);background:var(--dshw-surface);flex:none}

/* modal internals -------------------------------------------------------- */
.dshw-advanced{border:1px solid var(--dshw-brand-border);border-radius:10px;margin:4px 0 12px;background:color-mix(in srgb,var(--dshw-brand-soft) 62%,var(--dshw-surface));padding:0 12px}
.dshw-advanced>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:7px;padding:10px 0;font-size:12.5px;font-weight:600;color:var(--dshw-text)}
.dshw-advanced>summary::-webkit-details-marker{display:none}
.dshw-advanced>summary .dshw-ico{width:14px;height:14px;color:var(--dshw-text-2);transition:transform .16s}
.dshw-advanced[open]>summary .dshw-ico{transform:rotate(180deg)}
.dshw-advanced-body{padding:2px 0 13px}
.dshw-info-table{border:1px solid var(--dshw-border);background:var(--dshw-surface-2);border-radius:9px;padding:3px 11px;margin-bottom:15px}
.dshw-info-table .dshw-kv-row{grid-template-columns:88px minmax(0,1fr);border-top:1px solid var(--dshw-border-soft)}
.dshw-info-table .dshw-kv-row:first-child{border-top:0}
.dshw-danger-list{background:var(--dshw-warn-soft);border:1px solid var(--dshw-warn-border);border-radius:10px;padding:11px 12px;margin:11px 0 14px}
.dshw-danger-list .dshw-danger-title{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;color:var(--dshw-warn)}
.dshw-danger-list .dshw-danger-title .dshw-ico{width:14px;height:14px}
.dshw-danger-item{display:flex;align-items:flex-start;gap:7px;margin-top:7px;padding:7px 9px;background:var(--dshw-surface);border:1px solid var(--dshw-border);border-radius:7px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.5;color:var(--dshw-text-2);overflow-wrap:anywhere}
.dshw-danger-item .dshw-ico{width:12px;height:12px;margin-top:1px;color:var(--dshw-text-3)}

/* diff card -------------------------------------------------------------- */
.dshw-diff-tools{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.dshw-diff-summary{display:inline-flex;align-items:center;gap:7px;font-size:11px;color:var(--dshw-text-3);font-variant-numeric:tabular-nums}
.dshw-diff-add{color:var(--dshw-success);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}
.dshw-diff-del{color:var(--dshw-danger);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}
.dshw-diff-body{margin-top:10px}
.dshw-diff-status{display:flex;align-items:center;gap:8px;color:var(--dshw-text-2);font-size:12px;padding:5px 2px}
.dshw-diff-status .dshw-ico{width:15px;height:15px;color:var(--dshw-text-3)}
.dshw-diff-status--muted{color:var(--dshw-text-3)}
.dshw-diff-status .dshw-spinner{width:12px;height:12px}
.dshw-diff-trunc{display:flex;align-items:center;gap:7px;margin-bottom:8px;padding:6px 10px;border-radius:7px;background:var(--dshw-warn-soft);border:1px solid var(--dshw-warn-border);color:var(--dshw-warn);font-size:11px}
.dshw-diff-trunc .dshw-ico{width:13px;height:13px}
.dshw-diff-list{display:flex;flex-direction:column;gap:6px}
.dshw-diff-file{border:1px solid var(--dshw-border);border-radius:8px;overflow:hidden;background:var(--dshw-surface)}
.dshw-diff-file-head{display:flex;align-items:center;gap:9px;width:100%;border:0;background:var(--dshw-surface);text-align:left;padding:7px 10px;color:var(--dshw-text)}
.dshw-diff-file-head:hover{background:var(--dshw-surface-2)}
.dshw-diff-badge{min-width:20px;justify-content:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600}
.dshw-diff-path{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--dshw-text)}
.dshw-diff-old{color:var(--dshw-text-3);font-size:11px}
.dshw-diff-stat{flex:none;display:inline-flex;gap:8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-variant-numeric:tabular-nums}
.dshw-diff-binary{color:var(--dshw-text-3);font-size:11px}
.dshw-diff-chevron{width:13px;height:13px;flex:none;color:var(--dshw-text-3);transform:rotate(-90deg);transition:transform .12s}
.dshw-diff-file-head[aria-expanded="true"] .dshw-diff-chevron{transform:rotate(0)}
.dshw-diff-patch{margin:0;padding:8px 0;border-top:1px solid var(--dshw-border-soft);background:var(--dshw-term-bg);color:var(--dshw-term-text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;line-height:1.6;max-height:420px;overflow:auto;tab-size:4}
.dshw-diff-line{display:block;padding:0 12px;white-space:pre;min-height:1.6em}
.dshw-diff-line--meta{color:var(--dshw-term-muted)}
.dshw-diff-line--hunk{color:var(--dshw-term-tool)}
.dshw-diff-line--add{background:color-mix(in srgb,var(--dshw-success) 22%,transparent);color:var(--dshw-term-text)}
.dshw-diff-line--del{background:color-mix(in srgb,var(--dshw-danger) 22%,transparent);color:var(--dshw-term-text)}

/* toast ------------------------------------------------------------------ */
.dshw-toast{position:fixed;left:50%;bottom:26px;z-index:2147483001;display:flex;align-items:center;gap:8px;padding:9px 14px;background:var(--dshw-toast-bg);color:var(--dshw-toast-fg);border-radius:9px;font-size:12.5px;font-weight:500;box-shadow:var(--dshw-shadow-lg);transform:translate(-50%,14px);opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;max-width:min(92vw,560px)}
.dshw-toast--show{opacity:1;transform:translate(-50%,0)}
.dshw-toast .dshw-ico{width:15px;height:15px;flex:none}

/* optical stage / inspector split ---------------------------------------- */
.dshw-detail-scroll:has(.dshw-stage-grid){padding:0}
.dshw-detail-inner.dshw-stage-grid{display:grid;grid-template-columns:minmax(0,1fr) 284px;gap:0;align-items:start;max-width:1280px;margin:0 auto}
.dshw-stage{min-width:0;display:flex;flex-direction:column;background:var(--dshw-surface)}
.dshw-topbar{height:46px;padding:0 20px;border-bottom:1px solid var(--dshw-border);display:flex;align-items:center;justify-content:space-between;gap:12px;flex:none;background:var(--dshw-surface)}
.dshw-topbar-left,.dshw-topbar-right{display:flex;align-items:center;gap:8px;min-width:0}
.dshw-breadcrumb{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dshw-text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dshw-breadcrumb .dshw-ico{width:14px;height:14px;flex:none}
.dshw-breadcrumb strong{color:var(--dshw-text);font-weight:500}
.dshw-stage-head{padding:22px 32px 0;border-bottom:1px solid var(--dshw-border);flex:none}
.dshw-stage-title-row{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:16px}
.dshw-stage-title{font-size:20px;font-weight:600;letter-spacing:-.025em;line-height:1.3;color:var(--dshw-text);overflow-wrap:anywhere}
.dshw-stage-sub{margin-top:6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--dshw-text-2)}
.dshw-tabs{display:flex;gap:22px}
.dshw-tab{position:relative;padding:8px 0 11px;border:none;background:transparent;color:var(--dshw-text-3);font-size:13px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:color .12s}
.dshw-tab:hover{color:var(--dshw-text-2)}
.dshw-tab--on{color:var(--dshw-text)}
.dshw-tab--on::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1.5px;background:var(--dshw-text)}
.dshw-stage-body{padding:26px 32px 48px;min-width:0}
.dshw-measure{max-width:720px}
.dshw-block{padding-bottom:24px;margin-bottom:24px;border-bottom:1px solid var(--dshw-border)}
.dshw-block:last-child{border-bottom:none;padding-bottom:0;margin-bottom:0}
.dshw-block-label{font-size:11.5px;font-weight:500;color:var(--dshw-text-3);margin-bottom:10px}
.dshw-prose{font-size:13.5px;line-height:1.7;color:var(--dshw-text-2);white-space:pre-wrap;overflow-wrap:anywhere}
/* flatten cards living inside the stage into divider-separated blocks */
.dshw-stage .dshw-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:0 0 22px;margin:0 0 22px;border-bottom:1px solid var(--dshw-border)}
.dshw-stage .dshw-card:last-child{border-bottom:0;margin-bottom:0;padding-bottom:0}
.dshw-stage .dshw-card-head{margin-bottom:10px}
.dshw-inspector{min-width:0;display:flex;flex-direction:column;gap:18px;padding:16px;position:sticky;top:0;align-self:start;background:var(--dshw-tree-bg);border-left:1px solid var(--dshw-border)}
.dshw-inspector .dshw-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:0 0 16px;margin:0;border-bottom:1px solid var(--dshw-border)}
.dshw-inspector .dshw-card:last-child{border-bottom:0;padding-bottom:0}
.dshw-inspector .dshw-card-head{margin-bottom:10px;min-height:0}
.dshw-inspector .dshw-card-title{font-size:11px;font-weight:600;color:var(--dshw-text-3);letter-spacing:.02em}
.dshw-inspector .dshw-card-sub{margin:0 0 10px;font-size:11.5px;color:var(--dshw-text-3)}
@container dshw (max-width:1120px){
  .dshw-detail-inner.dshw-stage-grid{grid-template-columns:minmax(0,1fr)}
  .dshw-stage{border-right:0}
  .dshw-inspector{position:static;flex-direction:row;flex-wrap:wrap;gap:16px;border-top:1px solid var(--dshw-border)}
  .dshw-inspector>.dshw-card{flex:1 1 320px;min-width:0}
}

/* responsive ------------------------------------------------------------- */
@container dshw (max-width:860px){
  .dshw-app{grid-template-columns:268px minmax(0,1fr)}
  .dshw-detail-scroll{padding:18px 18px 36px}
}
@container dshw (max-width:1100px){
  .dshw-console-grid{grid-template-columns:1fr}
  .dshw-console-side{border-left:0;border-top:1px solid var(--dshw-term-border);flex-direction:row;flex-wrap:wrap;gap:14px}
  .dshw-console-side>.dshw-side-block{flex:1 1 160px}
}
@container dshw (max-width:700px){
  .dshw-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .dshw-console-grid{grid-template-columns:1fr}
  .dshw-console-side{border-left:0;border-top:1px solid var(--dshw-term-border);flex-direction:row;flex-wrap:wrap;gap:14px}
  .dshw-console-side>.dshw-side-block{flex:1 1 150px}
}
@container dshw (max-width:620px){
  .dshw-app{display:block}
  .dshw-sidebar{width:100%;height:100%;border-right:0}
  .dshw-detail{display:none;height:100%}
  .dshw-app--detail .dshw-sidebar{display:none}
  .dshw-app--detail .dshw-detail{display:flex}
  .dshw-detail-scroll{padding:14px 14px 36px}
  .dshw-mobile-bar{display:flex;align-items:center;gap:8px;margin:-4px 0 10px;padding:4px 0 8px;position:sticky;top:0;z-index:4;background:var(--dshw-bg);border-bottom:1px solid var(--dshw-border)}
  .dshw-hero-top{flex-direction:column;gap:14px}
  .dshw-hero-action{width:100%;align-items:stretch}
  .dshw-hero-action .dshw-btn{width:100%}
  .dshw-hero-action .dshw-hint{max-width:none;text-align:left}
  .dshw-page-head{flex-wrap:wrap}
  .dshw-page-actions{margin-left:0;width:100%;justify-content:flex-end}
  .dshw-action-grid>.dshw-btn{flex:1 1 100%}
}
@container dshw (max-width:420px){
  .dshw-detail-scroll{padding:10px 10px 32px}
  .dshw-kv-row{grid-template-columns:1fr;gap:2px;padding:8px 0}
  .dshw-kv-k{font-size:11px}
  .dshw-kv-v{font-size:12.5px}
  .dshw-form-row{grid-template-columns:1fr;gap:4px}
  .dshw-form-row>label{padding-top:0}
  .dshw-card{padding:13px;border-radius:10px}
  .dshw-hero{padding:14px}
  .dshw-hero h1{font-size:18px}
  .dshw-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .dshw-task{margin-left:12px}
  .dshw-page-head h1{font-size:18px}
  .dshw-project{flex-wrap:wrap;gap:2px}
  .dshw-project-select{flex:1 1 calc(100% - 28px)}
  .dshw-tree-inline-empty .dshw-link-btn{display:none}
  .dshw-project-add{order:4;display:inline-flex;align-items:center;justify-content:center;gap:3px;width:auto;height:22px;padding:0 7px;margin-left:26px;opacity:1;border-radius:6px;color:var(--dshw-text-3)}
  .dshw-project-add .dshw-ico{width:12px;height:12px}
}

@media (max-width:520px){
  .dshw-modal-layer{padding:10px;align-items:flex-end}
  .dshw-modal{max-height:94dvh;border-radius:14px 14px 12px 12px}
  .dshw-modal-head{padding:15px 16px 12px}
  .dshw-modal-body{padding:15px 16px 16px}
  .dshw-modal-foot{padding:12px 16px}
}

@supports not (color: color-mix(in srgb, white, black)){
  .dshw-advanced{background:var(--dshw-brand-soft)}
  .dshw-meter{background:var(--dshw-term-border)}
  .dshw-diff-line--add{background:rgba(20,108,51,.22)}
  .dshw-diff-line--del{background:rgba(185,28,28,.22)}
}


@media (forced-colors:active){
  .dshw-scope :focus-visible{outline:2px solid CanvasText;outline-offset:2px}
  .dshw-search input:focus,.dshw-input:focus{outline:2px solid CanvasText;outline-offset:2px;box-shadow:none}
  .dshw-btn--primary{border:1px solid ButtonText}
}
@media (pointer:coarse){
  .dshw-btn{min-height:40px}
  .dshw-icon-btn{width:40px;height:40px}
  .dshw-project-toggle{width:34px;height:36px}
  .dshw-task-open{width:40px}
  .dshw-copy-btn{width:34px;height:34px}
  .dshw-menu>summary{width:40px;height:40px}
}
@media (prefers-reduced-motion:reduce){
  .dshw-scope *, .dshw-scope *::before, .dshw-scope *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
  .dshw-sk-line{animation:none;background:var(--dshw-surface-3)}
}

/* ---- reference prototype parity: rail group-head + item rows ---------------------- */
.dshw-sidebar .dshw-project{display:flex;align-items:center;gap:4px;margin-top:6px;padding:6px 8px 4px;border-radius:6px;background:transparent;border:0;box-shadow:none;transition:background .12s}
.dshw-sidebar .dshw-project:hover{background:var(--dshw-hover)}
.dshw-sidebar .dshw-project--on{background:transparent;box-shadow:none}
.dshw-sidebar .dshw-project-select{padding:0;gap:8px}
.dshw-sidebar .dshw-project .dshw-folder-tile{display:none}
.dshw-sidebar .dshw-project-name{font-size:11.5px;font-weight:500;color:var(--dshw-text-2);letter-spacing:.01em}
.dshw-sidebar .dshw-project--on .dshw-project-name{color:var(--dshw-text)}
.dshw-sidebar .dshw-project-count{margin-left:auto;min-width:0;height:auto;padding:0;background:transparent;border:0;color:var(--dshw-text-3);font-size:11px}
.dshw-sidebar .dshw-project-toggle{width:16px;height:16px;opacity:0;transition:opacity .12s,transform .16s}
.dshw-sidebar .dshw-project-toggle .dshw-ico{width:13px;height:13px}
.dshw-sidebar .dshw-project-add{width:20px;height:20px;opacity:0;transition:opacity .12s}
.dshw-sidebar .dshw-project-add .dshw-ico{width:13px;height:13px}
.dshw-sidebar .dshw-project:hover .dshw-project-toggle,
.dshw-sidebar .dshw-project:hover .dshw-project-add,
.dshw-sidebar .dshw-project:focus-within .dshw-project-toggle,
.dshw-sidebar .dshw-project:focus-within .dshw-project-add{opacity:.75}

.dshw-item{position:relative;padding:9px 10px;border:1px solid transparent;border-radius:7px;margin-bottom:2px;transition:background .12s,border-color .12s}
.dshw-item:hover{background:var(--dshw-hover)}
.dshw-item--on{background:var(--dshw-elevated);border-color:var(--dshw-border);box-shadow:var(--dshw-specular)}
.dshw-item-hit{display:block;width:100%;border:0;background:transparent;text-align:left;padding:0;color:inherit;cursor:pointer}
.dshw-item-row1{display:flex;align-items:center;gap:8px;min-width:0}
.dshw-item-title{flex:1;min-width:0;font-size:12.5px;font-weight:500;color:var(--dshw-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dshw-item--on .dshw-item-title{font-weight:600}
.dshw-item-stat{flex:none;font-size:11px;color:var(--dshw-text-3)}
.dshw-item-row2{margin-top:4px;padding-left:15px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--dshw-text-3)}
.dshw-item-branch{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshw-item-status{flex:none;color:var(--dshw-text-3)}
.dshw-item-quick{position:absolute;right:8px;top:8px;width:22px;height:22px;display:grid;place-items:center;border:1px solid var(--dshw-border);border-radius:6px;background:var(--dshw-elevated);color:var(--dshw-brand);opacity:0;transition:opacity .12s;padding:0}
.dshw-item-quick .dshw-ico{width:13px;height:13px}
.dshw-item-more{position:absolute;right:8px;bottom:8px;width:18px;height:18px;display:grid;place-items:center;border:0;background:transparent;color:var(--dshw-text-3);opacity:0;padding:0}
.dshw-item-more .dshw-ico{width:13px;height:13px}
.dshw-item:hover .dshw-item-quick,
.dshw-item:hover .dshw-item-more,
.dshw-item:focus-within .dshw-item-quick,
.dshw-item:focus-within .dshw-item-more{opacity:1}
.dshw-item-popover{position:absolute;right:6px;top:calc(100% - 2px);z-index:25;min-width:170px;padding:5px;border:1px solid var(--dshw-border);border-radius:9px;background:var(--dshw-elevated);box-shadow:var(--dshw-shadow);display:flex;flex-direction:column;gap:2px}
.dshw-foot-tools{display:flex;align-items:center;gap:2px}
.dshw-foot-count{font-size:11px;color:var(--dshw-text-3)}
.dshw-rail-hidden{grid-template-columns:0 minmax(0,1fr)!important}
.dshw-rail-hidden .dshw-sidebar{overflow:hidden;border-right:0}
.dshw-inspector-hidden .dshw-inspector{display:none}
.dshw-inspector-hidden .dshw-detail-inner.dshw-stage-grid{grid-template-columns:minmax(0,1fr)!important}

/* ---- reference prototype parity: modal shell ------------------------------------- */
.dshw-modal{width:min(580px,100%);max-height:90vh;border-radius:11px;background:var(--dshw-surface);border:1px solid var(--dshw-border);box-shadow:var(--dshw-modal-shadow),var(--dshw-specular)}
.dshw-modal--lg{width:min(680px,100%)}
.dshw-modal-head{padding:15px 20px;border-bottom:1px solid var(--dshw-border);align-items:center}
.dshw-modal-body{display:flex;flex-direction:column;gap:16px;padding:18px 20px}
.dshw-modal-foot{padding:13px 20px;background:var(--dshw-tree-bg);border-top:1px solid var(--dshw-border)}
.dshw-modal-badge{font-size:10.5px;color:var(--dshw-text-3);padding:1px 6px;border-radius:4px;border:1px solid var(--dshw-border);background:var(--dshw-surface);font-weight:500}
.dshw-modal-title-group{display:flex;align-items:center;gap:10px;min-width:0}
.dshw-field-row-2{display:grid;grid-template-columns:1.3fr 1fr;gap:12px}
@media (max-width:520px){.dshw-field-row-2{grid-template-columns:1fr}}
.dshw-modal .dshw-form-rows{gap:14px}
.dshw-modal .dshw-form-row{grid-template-columns:1fr;gap:6px}
.dshw-modal .dshw-form-row>label,.dshw-modal .dshw-form-row>.dshw-form-label{padding-top:0;font-size:11.5px;font-weight:500;color:var(--dshw-text-2)}
.dshw-foot-meta{margin-right:auto;font-size:11px;color:var(--dshw-text-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:52%}
`
