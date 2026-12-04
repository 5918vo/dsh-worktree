import { PALETTE, paletteVars } from '../../palette'

/** Scoped palette variables, base reset, shell, sidebar tree, and task rows. */
export const LEGACY_SHELL_CSS = `
.dshw-scope{${paletteVars(PALETTE.light)}}
.dshw-dark .dshw-scope,.dshw-scope.dshw-dark{${paletteVars(PALETTE.dark)}}

.dshw-scope, .dshw-scope *, .dshw-scope *::before, .dshw-scope *::after{box-sizing:border-box}
.dshw-scope{container-type:inline-size;container-name:dshw;font-family:"Inter",-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",sans-serif;color:var(--dshw-text);font-size:13px;line-height:1.5;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;font-feature-settings:"cv02","cv03","cv04","cv11"}
.dshw-scope :where(button, input, select, textarea){font:inherit;color:inherit}
.dshw-scope button{cursor:pointer}
.dshw-scope button:disabled{cursor:not-allowed}
.dshw-scope a{color:var(--dshw-brand)}
.dshw-scope h1, .dshw-scope h2, .dshw-scope h3, .dshw-scope h4, .dshw-scope p{margin:0}
.dshw-scope ul, .dshw-scope ol{margin:0;padding:0;list-style:none}
.dshw-scope [hidden]{display:none!important}
.dshw-scope code, .dshw-scope .dshw-mono{font-family:"JetBrains Mono","Cascadia Code",ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.dshw-scope code{font-size:11.5px;padding:1px 5px;border-radius:5px;background:var(--dshw-surface-2);border:1px solid var(--dshw-border);overflow-wrap:anywhere}
.dshw-scope ::selection{background:var(--dshw-brand-soft);color:var(--dshw-text)}
.dshw-scope :focus-visible{outline:2px solid var(--dshw-brand);outline-offset:2px}
.dshw-scope *{scrollbar-width:thin;scrollbar-color:var(--dshw-border-strong) transparent}
.dshw-scope ::-webkit-scrollbar{width:10px;height:10px}
.dshw-scope ::-webkit-scrollbar-track{background:transparent}
.dshw-scope ::-webkit-scrollbar-thumb{background:var(--dshw-border-strong);border-radius:99px;border:3px solid transparent;background-clip:content-box}
.dshw-scope ::-webkit-scrollbar-thumb:hover{background:var(--dshw-text-3);background-clip:content-box}

.dshw-ico{width:18px;height:18px;flex:none;display:block}
/* The local sprite is stroke-drawn; shared icons ship their own paint. */
.dshw-ico-sprite{stroke:currentColor;fill:none;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}

/* shell ------------------------------------------------------------------ */
.dshw-shell{position:relative;height:100%;min-height:0;container-type:inline-size;container-name:dshw;background:var(--dshw-bg);color:var(--dshw-text);overflow:hidden;display:flex;flex-direction:column}
.dshw-app{display:grid;grid-template-columns:272px minmax(0,1fr);flex:1;min-height:0;background:var(--dshw-bg)}
.dshw-attention-bar{flex:none;display:flex;align-items:center;flex-wrap:nowrap;gap:8px;padding:6px 12px;border-bottom:1px solid var(--dshw-border);font-size:12px;overflow:hidden}
.dshw-attention-bar--warn{background:var(--dshw-warn-soft);border-bottom-color:var(--dshw-warn-border)}
.dshw-attention-bar--error{background:var(--dshw-danger-soft);border-bottom-color:var(--dshw-danger-border)}
.dshw-attention-bar--neutral{background:var(--dshw-surface-2);color:var(--dshw-text-2)}
.dshw-attention-bar__icon{display:inline-flex;flex:none;color:inherit}
.dshw-attention-bar__icon .dshw-ico{width:15px;height:15px}
.dshw-attention-bar--error .dshw-attention-bar__icon{color:var(--dshw-danger)}
.dshw-attention-bar__text{color:var(--dshw-text);min-width:0;flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dshw-attention-bar__links{display:flex;flex-wrap:nowrap;flex:none;gap:10px;margin-left:auto}
.dshw-attention-bar__collapse{flex:none;border:0;background:transparent;color:var(--dshw-text-3);font-size:11.5px;cursor:pointer;padding:2px 5px;border-radius:6px}
.dshw-attention-bar__collapse:hover{color:var(--dshw-text)}
@container dshw (max-width:620px){.dshw-shell--detail .dshw-attention-bar{display:none}}

/* tree ------------------------------------------------------------------- */
.dshw-sidebar{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--dshw-tree-bg);border-right:1px solid var(--dshw-border)}
.dshw-task-list{display:flex;flex-direction:column}
.dshw-tree-head{display:flex;flex-direction:column;flex:none}
.dshw-rail-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 14px 10px}
.dshw-logo{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;letter-spacing:-.02em;color:var(--dshw-text);min-width:0}
.dshw-logo-mark{width:18px;height:18px;border-radius:5px;background:var(--dshw-brand-solid);color:var(--dshw-on-brand);display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}
.dshw-rail-controls{display:flex;flex-direction:column;gap:8px;padding:0 12px 10px;border-bottom:1px solid var(--dshw-border)}
.dshw-rail-controls .dshw-search input{height:30px;border-radius:6px;background:var(--dshw-surface);font-size:12px}
.dshw-tree-head .dshw-search{width:100%}
.dshw-tree-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;position:relative;min-width:0}
.dshw-search{position:relative;flex:1;min-width:0}
.dshw-search>.dshw-ico{position:absolute;left:9px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--dshw-text-3);pointer-events:none}
.dshw-search input{width:100%;height:33px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface);padding:0 10px 0 31px;font-size:12.5px;color:var(--dshw-text);transition:border-color .14s,box-shadow .14s}
.dshw-search input::placeholder{color:var(--dshw-text-3)}
.dshw-search input:hover{border-color:var(--dshw-border-strong)}
.dshw-search input:focus{outline:none;border-color:var(--dshw-brand);box-shadow:var(--dshw-focus-ring)}
.dshw-search-kbd{position:absolute;right:7px;top:50%;transform:translateY(-50%);font-size:10px;color:var(--dshw-text-3);padding:1px 4px;border:1px solid var(--dshw-border);border-radius:4px;pointer-events:none}
.dshw-rail-controls .dshw-search input{padding-right:26px}
.dshw-pills{display:flex;gap:4px}
.dshw-pill{flex:1;height:24px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dshw-text-3);font-size:11px;font-weight:500;cursor:pointer;transition:background-color .12s,border-color .12s,color .12s;padding:0}
.dshw-pill:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dshw-pill:hover{color:var(--dshw-text-2);background:var(--dshw-hover)}
.dshw-pill--on{color:var(--dshw-text);background:var(--dshw-elevated);border-color:var(--dshw-border);box-shadow:var(--dshw-specular)}
.dshw-pill__count{font-variant-numeric:tabular-nums;margin-left:3px;color:var(--dshw-text-3)}
.dshw-pill--on .dshw-pill__count{color:var(--dshw-text-2)}
.dshw-tree-scroll{flex:1;min-height:0;overflow:auto;padding:2px 8px 18px}
.dshw-tree-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 13px;border-top:1px solid var(--dshw-border);font-size:11px;color:var(--dshw-text-3);background:var(--dshw-tree-bg)}
.dshw-tree-status{display:flex;align-items:center;gap:7px;padding:0 12px 8px;font-size:11px;color:var(--dshw-warn)}
.dshw-tree-status .dshw-spinner{width:11px;height:11px}
.dshw-tree-tag{border:1px solid var(--dshw-border);border-radius:999px;padding:1px 6px;background:var(--dshw-surface);font-size:11px;letter-spacing:.02em}
.dshw-sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.dshw-attention-filter{position:relative;flex:none}
.dshw-attention-filter__btn{display:inline-flex;align-items:center;gap:5px;height:27px;padding:0 8px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface);color:var(--dshw-text-2);font-size:12px;cursor:pointer;transition:border-color .12s,background .12s}
.dshw-attention-filter__btn:hover{border-color:var(--dshw-border-strong)}
.dshw-attention-filter__btn--on{border-color:var(--dshw-brand-border);background:var(--dshw-brand-soft);color:var(--dshw-brand)}
.dshw-attention-filter__btn .dshw-ico{width:13px;height:13px}
.dshw-attention-filter__chev{width:12px;height:12px;color:var(--dshw-text-3)}
.dshw-attention-filter__count{min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--dshw-danger-soft);color:var(--dshw-danger);font-size:10.5px;display:inline-flex;align-items:center;justify-content:center}
.dshw-attention-panel{position:absolute;top:calc(100% + 6px);left:0;z-index:30;min-width:190px;margin:0;padding:5px;list-style:none;border:1px solid var(--dshw-border);border-radius:10px;background:var(--dshw-surface);box-shadow:var(--dshw-shadow)}
.dshw-attention-option{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:7px;font-size:12.5px;color:var(--dshw-text);cursor:pointer}
.dshw-attention-option__ico{width:14px;height:14px;color:var(--dshw-text-3);flex:none}
.dshw-attention-option--active{background:var(--dshw-surface-2)}
.dshw-attention-option--on{background:var(--dshw-brand-soft);color:var(--dshw-brand)}
.dshw-attention-option--danger .dshw-attention-option__ico{color:var(--dshw-danger)}
.dshw-attention-option__label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dshw-attention-option__count{min-width:16px;text-align:right;color:var(--dshw-text-3);font-size:11px}
.dshw-attention-option__check{width:13px;height:13px;color:var(--dshw-brand)}
.dshw-tree-notice{display:flex;align-items:center;gap:6px;margin:2px 0 6px;padding:6px 8px;border:1px solid var(--dshw-warn-border);background:var(--dshw-warn-soft);border-radius:8px;font-size:11.5px;color:var(--dshw-warn)}
.dshw-tree-notice .dshw-ico{width:13px;height:13px;flex:none}
.dshw-pick-list{display:flex;flex-direction:column;gap:4px;margin-top:10px;max-height:320px;overflow:auto}
.dshw-pick-item{display:flex;align-items:center;gap:9px;padding:8px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface);text-align:left;cursor:pointer}
.dshw-pick-item:hover,.dshw-pick-item:focus-visible{border-color:var(--dshw-brand-border);background:var(--dshw-brand-soft);outline:none}
.dshw-pick-main{display:flex;flex-direction:column;min-width:0}
.dshw-pick-name{font-size:12.5px;font-weight:600;color:var(--dshw-text)}
.dshw-pick-path{font-size:11px;color:var(--dshw-text-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* project row ------------------------------------------------------------ */
.dshw-project{display:flex;align-items:center;gap:1px;margin-top:5px;padding:2px 1px;border-radius:8px;transition:background .12s}
.dshw-project:hover{background:var(--dshw-surface-2)}
.dshw-project--on{background:var(--dshw-surface);box-shadow:inset 0 0 0 1px var(--dshw-border)}
.dshw-project--on .dshw-project-count{background:var(--dshw-surface-2);border-color:var(--dshw-border);color:var(--dshw-text-2)}
.dshw-project-toggle{width:26px;height:30px;flex:none;border:0;background:transparent;color:var(--dshw-text-3);display:grid;place-items:center;border-radius:6px;padding:0}
.dshw-project-toggle:hover{color:var(--dshw-text)}
.dshw-project-toggle .dshw-ico{width:14px;height:14px;transition:transform .16s ease}
.dshw-project[data-open="false"] .dshw-project-toggle .dshw-ico{transform:rotate(-90deg)}
.dshw-project-select{flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:0;background:transparent;text-align:left;padding:4px 2px;border-radius:7px;color:inherit}
.dshw-folder-tile{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;flex:none}
.dshw-folder-tile .dshw-ico{width:13px;height:13px}
.dshw-folder-tile--blue{background:var(--dshw-folder-blue-bg);color:var(--dshw-folder-blue-fg)}
.dshw-folder-tile--purple{background:var(--dshw-folder-purple-bg);color:var(--dshw-folder-purple-fg)}
.dshw-folder-tile--green{background:var(--dshw-folder-green-bg);color:var(--dshw-folder-green-fg)}
.dshw-folder-tile--orange{background:var(--dshw-folder-orange-bg);color:var(--dshw-folder-orange-fg)}
.dshw-project-name{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.dshw-project-count{margin-left:auto;flex:none;min-width:18px;height:17px;padding:0 5px;border-radius:999px;display:grid;place-items:center;background:var(--dshw-surface);border:1px solid var(--dshw-border);font-size:11px;color:var(--dshw-text-3);font-variant-numeric:tabular-nums}
.dshw-project-add{width:24px;height:24px;flex:none;border:0;background:transparent;color:var(--dshw-text-3);border-radius:6px;display:grid;place-items:center;opacity:.55;padding:0;transition:opacity .12s,background .12s,color .12s}
.dshw-project-add .dshw-ico{width:14px;height:14px}
.dshw-project:hover .dshw-project-add, .dshw-project--on .dshw-project-add, .dshw-project-add:focus-visible{opacity:1}
.dshw-project-add:hover{background:var(--dshw-brand-soft);color:var(--dshw-brand)}

/* task rows -------------------------------------------------------------- */
.dshw-task{display:flex;align-items:stretch;margin:1px 0 1px 22px;border-radius:8px;transition:background .12s,box-shadow .12s}
.dshw-task:hover{background:var(--dshw-surface-2)}
.dshw-task--on{background:var(--dshw-surface);box-shadow:inset 0 0 0 1px var(--dshw-border)}
.dshw-task-select{flex:1;min-width:0;display:flex;align-items:flex-start;gap:8px;border:0;background:transparent;text-align:left;padding:7px 3px 7px 8px;border-radius:8px 0 0 8px;color:inherit}
.dshw-task-select .dshw-dot{margin-top:5px}
.dshw-task-main{min-width:0;flex:1}
.dshw-task-title{display:block;font-size:12.5px;font-weight:500;color:var(--dshw-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:3px}
/* simplified task rows (three lines + more + quick action) */
.dshw-trow{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:stretch;margin:1px 0 1px 22px;border-radius:8px;transition:background .12s,box-shadow .12s}
.dshw-trow:hover{background:var(--dshw-surface-2)}
.dshw-trow--on{background:var(--dshw-surface);box-shadow:inset 0 0 0 1px var(--dshw-border)}
.dshw-trow-content{min-width:0;display:flex;flex-direction:column;gap:3px;border:0;background:transparent;text-align:left;padding:7px 3px 7px 8px;border-radius:8px;color:inherit;grid-column:1}
.dshw-trow-content:focus-visible{outline:2px solid var(--dshw-brand);outline-offset:-2px}
.dshw-trow-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;font-weight:500;color:var(--dshw-text);line-height:1.35;word-break:break-word}
.dshw-trow-meta{display:flex;flex-wrap:nowrap;align-items:center;gap:5px;min-width:0}
.dshw-trow-time{white-space:nowrap;flex-shrink:0}
.dshw-trow-counts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:11px;color:var(--dshw-text-3);font-variant-numeric:tabular-nums}
.dshw-trow-count{display:inline-flex;align-items:center;gap:3px}
.dshw-trow-count .dshw-ico{width:12px;height:12px}
.dshw-trow-more{align-self:center;width:32px;height:32px;flex:none;border:0;background:transparent;color:var(--dshw-text-3);border-radius:7px;display:grid;place-items:center}
.dshw-trow-more:hover,.dshw-trow-more[aria-expanded="true"]{background:var(--dshw-surface-3);color:var(--dshw-text)}
.dshw-trow-more .dshw-ico{width:15px;height:15px}
.dshw-trow-quick{align-self:center;display:inline-flex;align-items:center;gap:4px;height:28px;margin-right:2px;padding:0 7px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface);color:var(--dshw-brand);font-size:11.5px;cursor:pointer;white-space:nowrap}
.dshw-trow-quick:hover{border-color:var(--dshw-brand-border);background:var(--dshw-brand-soft)}
.dshw-trow-quick .dshw-ico{width:13px;height:13px}
.dshw-trow-popover{position:absolute;right:6px;top:calc(100% - 2px);z-index:25;min-width:170px;padding:5px;border:1px solid var(--dshw-border);border-radius:9px;background:var(--dshw-surface);box-shadow:var(--dshw-shadow);display:flex;flex-direction:column;gap:2px}
.dshw-trow-pop-item{display:flex;align-items:center;gap:7px;padding:5px 7px;border-radius:6px;font-size:12px;color:var(--dshw-text-2)}
.dshw-trow-pop-ico{width:13px;height:13px;color:var(--dshw-text-3);flex:none}
@media (prefers-reduced-motion:reduce){.dshw-trow,.dshw-trow-content{transition:none}}
.dshw-task--on .dshw-task-title{font-weight:600}
.dshw-task-meta{display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap;overflow:hidden}
.dshw-inline{display:inline-flex;align-items:center;gap:6px;min-width:0}
.dshw-task-count{display:inline-flex;align-items:center;gap:2px;font-size:11px;color:var(--dshw-text-3);font-variant-numeric:tabular-nums}
.dshw-task-count .dshw-ico{width:10px;height:10px;stroke-width:2}
.dshw-task-open{width:27px;flex:none;border:0;background:transparent;color:var(--dshw-text-3);border-radius:0 8px 8px 0;display:grid;place-items:center;opacity:.55;padding:0;transition:opacity .12s,color .12s}
.dshw-task:hover .dshw-task-open, .dshw-task--on .dshw-task-open, .dshw-task-open:focus-visible{opacity:1}
.dshw-task-open:hover{color:var(--dshw-brand)}
.dshw-task-open:disabled{opacity:0!important;color:var(--dshw-text-3)}
.dshw-task-open .dshw-ico{width:14px;height:14px}
.dshw-tree-inline-empty{padding:8px 8px 10px 30px;display:flex;align-items:center;gap:8px;font-size:11px;color:var(--dshw-text-3)}
.dshw-link-btn{border:0;background:transparent;color:var(--dshw-brand);font-size:inherit;font-weight:600;padding:0;border-radius:4px}
.dshw-link-btn:hover{text-decoration:underline}
.dshw-tree-empty{padding:44px 18px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:9px}
.dshw-tree-empty h3{font-size:13px;color:var(--dshw-text)}
.dshw-tree-empty .dshw-empty-icon{width:52px;height:52px;border-radius:14px}
.dshw-tree-empty .dshw-btn{margin-top:8px}
.dshw-tree-empty p{font-size:11.5px;color:var(--dshw-text-3);line-height:1.6;margin-bottom:4px}

/* skeleton --------------------------------------------------------------- */
.dshw-sk-project{display:flex;align-items:center;gap:8px;padding:10px 6px}
.dshw-sk-task{display:flex;align-items:center;gap:9px;padding:7px 6px 7px 30px}
.dshw-sk-line{height:8px;border-radius:5px;background:linear-gradient(90deg,var(--dshw-surface-3) 25%,var(--dshw-surface-2) 37%,var(--dshw-surface-3) 63%);background-size:400% 100%;animation:dshw-shimmer 1.5s ease-in-out infinite}
.dshw-sk-line--sm{height:6px}
@keyframes dshw-shimmer{0%{background-position:100% 0}100%{background-position:0 0}}

`
