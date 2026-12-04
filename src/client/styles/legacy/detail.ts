/** Detail view, cards, buttons, chips, banners, live console, timeline, kv, and stats. */
export const LEGACY_DETAIL_CSS = `
/* detail ----------------------------------------------------------------- */
.dshw-detail{min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:var(--dshw-bg)}
.dshw-detail-scroll{flex:1;min-height:0;overflow:auto;padding:26px 32px 48px}
.dshw-detail-inner{width:100%;max-width:960px;margin:0 auto}
.dshw-mobile-bar{display:none;max-width:960px;margin:0 auto 10px}
.dshw-mobile-bar .dshw-btn{display:inline-flex}

/* page head -------------------------------------------------------------- */
.dshw-page-head{display:flex;align-items:flex-start;gap:14px;margin-bottom:16px}
.dshw-page-icon{width:44px;height:44px;border-radius:11px;display:grid;place-items:center;flex:none;background:var(--dshw-brand-soft);color:var(--dshw-brand);border:1px solid var(--dshw-brand-border)}
.dshw-page-icon .dshw-ico{width:21px;height:21px}
.dshw-page-icon--folder{background:var(--dshw-folder-blue-bg);border-color:var(--dshw-brand-border);color:var(--dshw-folder-blue-fg)}
.dshw-page-head-copy{min-width:0;flex:1}
.dshw-page-head h1{font-size:20px;line-height:1.3;font-weight:650;letter-spacing:-.01em;overflow-wrap:anywhere}
.dshw-page-sub{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:5px;font-size:12px;color:var(--dshw-text-3);min-width:0}
.dshw-page-sub .dshw-mono{font-size:11.5px;overflow-wrap:anywhere}
.dshw-page-sub .dshw-sep{color:var(--dshw-border-strong)}
.dshw-page-actions{margin-left:auto;display:flex;align-items:center;gap:8px;flex:none}

/* cards ------------------------------------------------------------------ */
.dshw-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:0 0 22px;margin:0 0 22px;border-bottom:1px solid var(--dshw-border)}
.dshw-card:last-child{border-bottom:0;padding-bottom:0;margin-bottom:0}
.dshw-card-head{display:flex;align-items:center;gap:8px;min-height:24px;margin-bottom:12px}
.dshw-card-head>.dshw-ico{width:16px;height:16px;color:var(--dshw-text-3)}
.dshw-card-title{font-size:13px;font-weight:600;letter-spacing:-.01em}
.dshw-card-head .dshw-right{margin-left:auto;display:flex;align-items:center;gap:8px}
.dshw-card-sub{font-size:12px;color:var(--dshw-text-2);line-height:1.65;margin:-4px 0 12px;max-width:76ch}
.dshw-card--danger{border-bottom-color:color-mix(in srgb,var(--dshw-danger) 30%,var(--dshw-border))}
.dshw-card--danger .dshw-card-head>.dshw-ico{color:var(--dshw-danger)}
.dshw-card--danger .dshw-card-title{color:var(--dshw-danger)}

/* task hero -------------------------------------------------------------- */
.dshw-hero{padding:18px 20px}
.dshw-hero-top{display:flex;gap:22px;align-items:flex-start}
.dshw-hero-copy{min-width:0;flex:1}
.dshw-hero-crumb{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;color:var(--dshw-text-3);margin-bottom:9px}
.dshw-hero-crumb .dshw-ico{width:13px;height:13px}
.dshw-hero-crumb .dshw-mono{font-size:11px;color:var(--dshw-text-2);background:var(--dshw-surface-2);border:1px solid var(--dshw-border);padding:1px 6px;border-radius:5px}
.dshw-hero h1{font-size:20px;line-height:1.35;font-weight:650;letter-spacing:-.022em;margin-bottom:7px;overflow-wrap:anywhere}
.dshw-hero-desc{font-size:13px;line-height:1.7;color:var(--dshw-text-2);max-width:74ch;white-space:pre-wrap;overflow-wrap:anywhere}
.dshw-hero-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:14px}
.dshw-meta-pill{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border:1px solid var(--dshw-border);border-radius:7px;background:var(--dshw-surface-2);font-size:11px;color:var(--dshw-text-2);max-width:100%}
.dshw-meta-pill .dshw-ico{width:13px;height:13px;color:var(--dshw-text-3)}
.dshw-meta-pill .dshw-mono{font-size:11px;color:var(--dshw-text-2);border:0;background:transparent;padding:0}
.dshw-meta-pill--warn{background:var(--dshw-warn-soft);border-color:var(--dshw-warn-border);color:var(--dshw-warn)}
.dshw-meta-pill--warn .dshw-ico{color:var(--dshw-warn)}
.dshw-hero-action{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:8px;padding-top:2px}
.dshw-hero-action .dshw-hint{max-width:220px;text-align:right;margin:0}

/* buttons ---------------------------------------------------------------- */
.dshw-btn{height:32px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--dshw-border-strong);border-radius:8px;background:var(--dshw-surface);color:var(--dshw-text);font-size:12.5px;font-weight:500;line-height:1;transition:background .14s,border-color .14s,color .14s,box-shadow .14s;white-space:nowrap;cursor:pointer}
.dshw-btn .dshw-ico{width:15px;height:15px}
.dshw-btn:hover{background:var(--dshw-surface-2);border-color:var(--dshw-text-3)}
.dshw-btn:active{background:var(--dshw-surface-2)}
.dshw-btn:disabled{opacity:.45;transform:none}
.dshw-btn:disabled:hover{background:var(--dshw-surface);border-color:var(--dshw-border-strong)}
.dshw-btn--primary{background:var(--dshw-brand-solid);border-color:var(--dshw-brand-solid);color:var(--dshw-on-brand);font-weight:600;box-shadow:var(--dshw-brand-shadow)}
.dshw-btn--primary:active{background:var(--dshw-brand-solid-hover)}
.dshw-btn--primary:hover{background:var(--dshw-brand-solid-hover);border-color:var(--dshw-brand-solid-hover)}
.dshw-btn--primary:disabled:hover{background:var(--dshw-brand-solid);border-color:var(--dshw-brand-solid)}
.dshw-btn--danger{color:var(--dshw-danger);border-color:color-mix(in srgb,var(--dshw-danger) 38%,var(--dshw-border));background:var(--dshw-surface)}
.dshw-btn--danger:hover{background:var(--dshw-danger-soft);border-color:var(--dshw-danger);color:var(--dshw-danger)}
.dshw-btn--danger:disabled:hover{background:var(--dshw-surface);border-color:color-mix(in srgb,var(--dshw-danger) 38%,var(--dshw-border))}
.dshw-btn--lg{height:38px;padding:0 16px;font-size:13px;border-radius:8px}
.dshw-btn--lg .dshw-ico{width:16px;height:16px}
.dshw-btn--sm{height:28px;padding:0 9px;font-size:12px;border-radius:7px}
.dshw-btn--sm .dshw-ico{width:13px;height:13px}
/* Danger keeps the board's red outline on top of the shared outline button. */
.dshw-btn-danger{color:var(--dshw-danger);border-color:color-mix(in srgb,var(--dshw-danger) 38%,var(--dshw-border))}
.dshw-btn-danger:hover{background:var(--dshw-danger-soft);border-color:var(--dshw-danger);color:var(--dshw-danger)}
.dshw-btn--ghost{border-color:transparent;background:transparent;color:var(--dshw-text-2)}
.dshw-btn--ghost:hover{background:var(--dshw-surface-2);border-color:var(--dshw-border)}
.dshw-icon-btn{width:32px;height:32px;flex:none;display:grid;place-items:center;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dshw-text-2);transition:background .14s,color .14s,border-color .14s;padding:0}
.dshw-icon-btn .dshw-ico{width:16px;height:16px}
.dshw-icon-btn:hover{background:var(--dshw-surface-2);color:var(--dshw-text);border-color:var(--dshw-border)}
.dshw-icon-btn--sm{width:27px;height:27px;border-radius:7px}
.dshw-icon-btn--sm .dshw-ico{width:14px;height:14px}
.dshw-icon-btn--on{background:var(--dshw-brand-soft);color:var(--dshw-brand-strong);border-color:var(--dshw-brand-border)}
.dshw-spinner{flex:none;display:inline-block}
.dshw-spinner--ring{width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:dshw-spin .7s linear infinite}
@keyframes dshw-spin{to{transform:rotate(360deg)}}

/* chips & dots ----------------------------------------------------------- */
/* Fallback styling only: the shared Tag/StateDot own these when present. */
.dshw-tag--sm{padding:0 6px;font-size:11px}
.dshw-chip{display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px;border-radius:999px;border:1px solid transparent;font-size:11px;font-weight:600;line-height:1;white-space:nowrap}
.dshw-chip--brand{color:var(--dshw-brand-strong);background:var(--dshw-brand-soft);border-color:var(--dshw-brand-border)}
.dshw-chip--warn{color:var(--dshw-warn);background:var(--dshw-warn-soft);border-color:var(--dshw-warn-border)}
.dshw-chip--success{color:var(--dshw-success);background:var(--dshw-success-soft);border-color:var(--dshw-success-border)}
.dshw-chip--error{color:var(--dshw-danger);background:var(--dshw-danger-soft);border-color:var(--dshw-danger-border)}
.dshw-chip--neutral{color:var(--dshw-text-2);background:var(--dshw-surface-2);border-color:var(--dshw-border)}
.dshw-chip--purple{color:var(--dshw-purple);background:var(--dshw-purple-soft);border-color:var(--dshw-purple-border)}
.dshw-chip--sm{height:19px;font-size:11px;padding:0 6px}
.dshw-chip .dshw-dot{width:5px;height:5px;box-shadow:none}
.dshw-dot{width:7px;height:7px;border-radius:50%;background:var(--dshw-text-3);flex:none;display:inline-block}
.dshw-dot--brand{background:var(--dshw-brand);box-shadow:0 0 0 3px var(--dshw-brand-soft)}
.dshw-dot--warn{background:var(--dshw-warn);box-shadow:0 0 0 3px var(--dshw-warn-soft)}
.dshw-dot--success{background:var(--dshw-success);box-shadow:0 0 0 3px var(--dshw-success-soft)}
.dshw-dot--error{background:var(--dshw-danger);box-shadow:0 0 0 3px var(--dshw-danger-soft)}
.dshw-dot--neutral{background:var(--dshw-text-3);box-shadow:0 0 0 3px var(--dshw-surface-3)}
.dshw-dot--pulse{background:var(--dshw-warn);box-shadow:0 0 0 3px var(--dshw-warn-soft)}
@media (prefers-reduced-motion:no-preference){
  .dshw-dot--pulse{animation:dshw-soft-pulse 2.4s ease-in-out infinite}
}
@keyframes dshw-soft-pulse{0%,100%{box-shadow:0 0 0 3px var(--dshw-warn-soft)}50%{box-shadow:0 0 0 5px color-mix(in srgb,var(--dshw-warn) 14%,transparent)}}

/* banners ---------------------------------------------------------------- */
.dshw-banner{display:flex;gap:9px;align-items:flex-start;padding:11px 12px;border-radius:9px;font-size:12px;line-height:1.6;border:1px solid transparent;margin-bottom:14px}
.dshw-banner .dshw-ico{width:15px;height:15px;margin-top:2px}
.dshw-banner strong{display:block;font-weight:650;margin-bottom:1px}
.dshw-banner-copy{min-width:0;flex:1}
.dshw-banner-actions{margin-left:auto;display:flex;gap:6px;flex:none;align-items:center}
.dshw-banner--info{background:var(--dshw-brand-soft);border-color:var(--dshw-brand-border);color:var(--dshw-text-2)}
.dshw-banner--info>.dshw-ico{color:var(--dshw-brand)}
.dshw-banner--warn{background:var(--dshw-warn-soft);border-color:var(--dshw-warn-border);color:var(--dshw-text)}
.dshw-banner--warn>.dshw-ico{color:var(--dshw-warn)}
.dshw-banner--error{background:var(--dshw-danger-soft);border-color:var(--dshw-danger-border);color:var(--dshw-text)}
.dshw-banner--error>.dshw-ico{color:var(--dshw-danger)}

/* live console ----------------------------------------------------------- */
.dshw-live-state{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:var(--dshw-success)}
.dshw-live-state--idle{color:var(--dshw-text-3)}
.dshw-live-state--pending{color:var(--dshw-warn)}
.dshw-live-state .dshw-dot{width:6px;height:6px;box-shadow:none}
.dshw-console{background:var(--dshw-term-bg);border:1px solid var(--dshw-term-border);border-radius:10px;overflow:hidden;color:var(--dshw-term-text)}
.dshw-console-bar{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid var(--dshw-term-border);color:var(--dshw-term-bar);font-size:11px;min-width:0;overflow:hidden}
.dshw-console-bar>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshw-console-bar .dshw-ico{width:14px;height:14px;color:var(--dshw-term-tool)}
.dshw-console-bar .dshw-sep{color:var(--dshw-term-gutter)}
.dshw-console-bar .dshw-grow{flex:1}
.dshw-console-bar .dshw-tok{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:var(--dshw-term-muted)}
.dshw-console-grid{display:grid;grid-template-columns:minmax(0,1fr) 216px}
.dshw-console-log{padding:9px 0;max-height:320px;overflow:auto}
.dshw-term-row{display:flex;gap:9px;padding:3px 12px 3px 0}
.dshw-term-gutter{width:28px;flex:none;text-align:right;color:var(--dshw-term-gutter);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;line-height:1.75;user-select:none}
.dshw-term-text{min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.75;overflow-wrap:anywhere;color:var(--dshw-term-text);white-space:pre-wrap}
.dshw-term-tag{flex:none;width:auto;min-width:30px;max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;font-size:10.5px;line-height:2.15;color:var(--dshw-term-gutter);user-select:none}
.dshw-term-user .dshw-term-text{color:var(--dshw-term-user)}
.dshw-term-user .dshw-term-tag{color:var(--dshw-term-user)}
.dshw-term-think .dshw-term-text{color:var(--dshw-term-muted);font-style:italic}
.dshw-term-think .dshw-term-tag{color:var(--dshw-term-muted)}
.dshw-term-tool .dshw-term-text{color:var(--dshw-term-tool)}
.dshw-term-tool .dshw-term-tag{color:var(--dshw-term-tool)}
.dshw-term-result .dshw-term-text{color:var(--dshw-term-muted)}
.dshw-term-result .dshw-term-tag{color:var(--dshw-term-gutter)}
.dshw-term-agent .dshw-term-tag{color:var(--dshw-term-text)}
.dshw-term-warn .dshw-term-text{color:var(--dshw-term-warn)}
.dshw-term-error .dshw-term-text,.dshw-term-error .dshw-term-tag{color:var(--dshw-term-error)}

/* collapsed session timeline --------------------------------------------- */
.dshw-step{border-top:1px solid color-mix(in srgb,var(--dshw-term-text) 9%,transparent)}
.dshw-step:first-child{border-top:0}
.dshw-step>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;min-width:0;min-height:28px;padding:3px 10px 3px 0;color:var(--dshw-term-text)}
.dshw-step>summary::-webkit-details-marker{display:none}
.dshw-step>summary:hover{background:color-mix(in srgb,var(--dshw-term-text) 5%,transparent)}
.dshw-step>summary:focus-visible{outline:2px solid var(--dshw-brand);outline-offset:-2px}
.dshw-step-gutter{width:28px;flex:none;text-align:right;color:var(--dshw-term-gutter);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;user-select:none}
.dshw-step-tag{width:auto;min-width:34px;max-width:60px;flex:none;overflow:hidden;text-overflow:ellipsis;text-align:right;font-size:10.5px;line-height:1.6;color:var(--dshw-term-muted);user-select:none;white-space:nowrap}
.dshw-step-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--dshw-term-text)}
.dshw-step-meta{flex:none;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:var(--dshw-term-tool);white-space:nowrap}
.dshw-step-status{flex:none;font-size:10.5px;color:var(--dshw-term-muted);white-space:nowrap}
.dshw-step-status--ok{color:var(--dshw-term-tool)}
.dshw-step-status--error{color:var(--dshw-term-error)}
.dshw-step-chevron{width:12px;height:12px;flex:none;color:var(--dshw-term-gutter);transform:rotate(-90deg);transition:transform .12s}
.dshw-step[open] .dshw-step-chevron{transform:rotate(0)}
.dshw-step-body{margin:0 10px 8px 37px;padding:8px 10px;border-radius:6px;background:color-mix(in srgb,var(--dshw-term-text) 7%,transparent);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dshw-term-text);max-height:240px;overflow:auto}
.dshw-step--think .dshw-step-tag,.dshw-step--think .dshw-step-title{color:var(--dshw-term-muted);font-style:italic}
.dshw-step--user .dshw-step-tag{color:var(--dshw-term-user)}
.dshw-step--tool .dshw-step-tag{color:var(--dshw-term-tool)}
.dshw-step--agent .dshw-step-tag{color:var(--dshw-term-text)}
.dshw-console-side{border-left:1px solid var(--dshw-term-border);padding:10px 12px 12px;display:flex;flex-direction:column;gap:11px;font-size:11px;color:var(--dshw-term-muted)}
.dshw-side-title{font-size:10.5px;font-weight:600;color:var(--dshw-term-text);letter-spacing:.02em;margin-bottom:6px}
.dshw-todo-mini li{display:flex;gap:6px;align-items:flex-start;line-height:1.45;margin-bottom:4px;color:var(--dshw-term-muted)}
.dshw-todo-mini .dshw-ico{width:11px;height:11px;margin-top:1px;flex:none}
.dshw-todo-mini .dshw-done{color:var(--dshw-term-gutter);text-decoration:line-through}
.dshw-todo-mini .dshw-done .dshw-ico{color:var(--dshw-term-tool)}
.dshw-meter-row{display:flex;justify-content:space-between;gap:8px;margin-bottom:5px;font-size:10.5px;color:var(--dshw-term-muted)}
.dshw-meter{height:4px;border-radius:99px;background:color-mix(in srgb,var(--dshw-term-text) 12%,transparent);overflow:hidden}
.dshw-meter i{display:block;height:100%;width:var(--v,0%);border-radius:99px;background:linear-gradient(90deg,var(--dshw-meter-from),var(--dshw-meter-to))}
.dshw-live-empty{border:1px dashed var(--dshw-border-strong);background:var(--dshw-surface-2);border-radius:10px;padding:18px;text-align:center;font-size:12px;color:var(--dshw-text-3)}
.dshw-live-empty strong{display:block;color:var(--dshw-text);font-size:12.5px;margin-bottom:3px;font-weight:600}

/* key / value ------------------------------------------------------------ */
.dshw-kv{display:flex;flex-direction:column;min-width:0}
.dshw-kv-row{display:grid;grid-template-columns:108px minmax(0,1fr);gap:12px;align-items:start;padding:7px 0;border-top:1px solid var(--dshw-border-soft);min-width:0}
.dshw-kv-row:first-child{border-top:0}
.dshw-kv-k{font-size:12px;color:var(--dshw-text-3);padding-top:1px}
.dshw-kv-v{min-width:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;color:var(--dshw-text);overflow-wrap:anywhere}
.dshw-kv-v .dshw-mono{font-size:11.5px;color:var(--dshw-text-2)}
.dshw-copy-btn{width:26px;height:26px;flex:none;display:inline-grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--dshw-text-3);padding:0;transition:background .12s,color .12s}
.dshw-copy-btn .dshw-ico{width:13px;height:13px}
.dshw-copy-btn:hover{background:var(--dshw-surface-2);color:var(--dshw-text)}
.dshw-git-section+.dshw-git-section{margin-top:12px;padding-top:4px}
.dshw-section-label{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:650;color:var(--dshw-text-3);letter-spacing:.03em;margin:2px 0}
.dshw-section-label .dshw-ico{width:13px;height:13px}
.dshw-nowrap{white-space:nowrap}

/* actions ---------------------------------------------------------------- */
.dshw-action-grid{display:flex;gap:8px;flex-wrap:wrap}
.dshw-action-grid>.dshw-btn{flex:1 1 150px}
.dshw-card .dshw-hint{margin-top:9px;font-size:11px;color:var(--dshw-text-3);line-height:1.6}
.dshw-card .dshw-hint .dshw-ico{display:inline-block;vertical-align:-2px;width:12px;height:12px;margin-right:3px}

/* stats ------------------------------------------------------------------ */
.dshw-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.dshw-stat{display:flex;align-items:center;gap:10px;padding:11px 12px;background:var(--dshw-surface-2);border:1px solid var(--dshw-border);border-radius:10px;min-width:0}
.dshw-stat-ico{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;flex:none}
.dshw-stat-ico .dshw-ico{width:16px;height:16px}
.dshw-stat-ico--neutral{background:var(--dshw-surface-3);color:var(--dshw-text-2)}
.dshw-stat-ico--brand{background:var(--dshw-brand-soft);color:var(--dshw-brand)}
.dshw-stat-ico--warn{background:var(--dshw-warn-soft);color:var(--dshw-warn)}
.dshw-stat-ico--success{background:var(--dshw-success-soft);color:var(--dshw-success)}
.dshw-stat-body{min-width:0}
.dshw-stat-num{font-size:18px;font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums}
.dshw-stat-label{font-size:11px;color:var(--dshw-text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dshw-attention{display:flex;align-items:center;gap:8px;padding:8px 10px;margin:0 0 12px;background:var(--dshw-warn-soft);border:1px solid var(--dshw-warn-border);border-radius:8px;font-size:11.5px;color:var(--dshw-text-2)}
.dshw-attention .dshw-ico{width:14px;height:14px;color:var(--dshw-warn)}
.dshw-attention .dshw-link-btn{margin-left:auto}

`
