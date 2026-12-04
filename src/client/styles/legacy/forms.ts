/** Forms, branch combobox, acceptance criteria, templates, menus, empty states, and settings. */
export const LEGACY_FORMS_CSS = `
/* forms ------------------------------------------------------------------ */
.dshw-form-rows{display:flex;flex-direction:column;gap:13px}
.dshw-form-row{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:start}
.dshw-form-row>label, .dshw-form-row>.dshw-form-label{padding-top:9px;font-size:12px;color:var(--dshw-text-2);font-weight:600}
.dshw-form-foot{display:flex;align-items:center;gap:10px;margin-top:16px;padding-top:13px;border-top:1px solid var(--dshw-border-soft)}
.dshw-save-state{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--dshw-success);font-weight:600;min-height:18px}
.dshw-save-state .dshw-ico{width:13px;height:13px}
.dshw-field{margin-bottom:14px;min-width:0}
.dshw-field:last-child{margin-bottom:0}
.dshw-field-label{display:block;font-size:12px;font-weight:600;color:var(--dshw-text-2);margin-bottom:6px}
.dshw-req{color:var(--dshw-danger);margin-left:3px}
.dshw-input, .dshw-scope select.dshw-input, .dshw-scope textarea.dshw-input{width:100%;min-height:36px;border:1px solid var(--dshw-border-strong);border-radius:8px;background:var(--dshw-surface);padding:8px 10px;font-size:12.5px;color:var(--dshw-text);transition:border-color .14s,box-shadow .14s,background .14s}
.dshw-input-field{display:block;width:100%;min-width:0}
.dshw-input-field>input{width:100%}
.dshw-input::placeholder{color:var(--dshw-text-3)}
.dshw-input:hover{border-color:var(--dshw-text-3)}
.dshw-input:focus{outline:none;border-color:var(--dshw-brand);box-shadow:var(--dshw-focus-ring)}
.dshw-scope textarea.dshw-input{min-height:86px;resize:vertical;line-height:1.6}
.dshw-scope select.dshw-input{appearance:none;-webkit-appearance:none;padding-right:34px;cursor:pointer;background-image:var(--dshw-select-arrow);background-repeat:no-repeat;background-position:right 10px center;text-overflow:ellipsis;color-scheme:light}
.dshw-dark .dshw-scope select.dshw-input{color-scheme:dark}
.dshw-scope select.dshw-input:disabled{opacity:.6;cursor:not-allowed}
.dshw-input.dshw-invalid{border-color:var(--dshw-danger);box-shadow:0 0 0 3px var(--dshw-danger-soft)}
.dshw-hint{font-size:11px;color:var(--dshw-text-3);line-height:1.55;margin-top:5px}
.dshw-err{display:flex;align-items:flex-start;gap:5px;font-size:11.5px;color:var(--dshw-danger);margin-top:6px;line-height:1.5}
.dshw-err .dshw-ico{width:13px;height:13px;margin-top:1px}
.dshw-err .dshw-link-btn{color:var(--dshw-danger);text-decoration:underline;font-weight:500;margin-left:2px}
.dshw-field-inline{display:flex;gap:8px;align-items:stretch}
.dshw-field-inline .dshw-input{flex:1;min-width:0}
.dshw-field-inline .dshw-btn{height:36px;flex:none}
.dshw-readonly-box{display:flex;align-items:center;gap:8px;min-height:36px;padding:7px 10px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface-2);font-size:12.5px;font-weight:600;color:var(--dshw-text)}
.dshw-readonly-box .dshw-folder-tile{width:20px;height:20px}
.dshw-select-loading{display:flex;align-items:center;gap:8px;min-height:36px;padding:8px 10px;border:1px solid var(--dshw-border-strong);border-radius:8px;background:var(--dshw-surface-2);font-size:12.5px;color:var(--dshw-text-3)}
.dshw-select-loading .dshw-spinner{width:13px;height:13px;color:var(--dshw-text-3)}
/* searchable branch combobox ------------------------------------------------ */
.dshw-combo{position:relative;width:100%}
.dshw-combo-trigger{display:flex;align-items:center;gap:8px;text-align:left;cursor:pointer;padding-right:34px;position:relative}
.dshw-combo-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshw-combo-chevron{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:14px;height:14px;color:var(--dshw-text-3);transition:transform .14s}
.dshw-combo-trigger--open .dshw-combo-chevron{transform:translateY(-50%) rotate(180deg)}
.dshw-combo-panel{margin-top:6px;border:1px solid var(--dshw-border-strong);border-radius:9px;background:var(--dshw-surface);box-shadow:var(--dshw-shadow-lg);padding:7px}
.dshw-combo-search-wrap{position:relative;display:flex;align-items:center}
.dshw-combo-search{padding-right:30px}
.dshw-combo-clear{position:absolute;right:5px;width:22px;height:22px;display:grid;place-items:center;border:0;background:transparent;color:var(--dshw-text-3);border-radius:6px;padding:0}
.dshw-combo-clear:hover{background:var(--dshw-surface-2);color:var(--dshw-text)}
.dshw-combo-clear .dshw-ico{width:13px;height:13px}
.dshw-combo-list{list-style:none;margin:7px 0 0;padding:0;max-height:210px;overflow:auto}
.dshw-combo-option{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:7px;font-size:12.5px;color:var(--dshw-text);cursor:pointer}
.dshw-combo-option-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshw-combo-option--active{background:var(--dshw-surface-2)}
.dshw-combo-option--selected{color:var(--dshw-brand);font-weight:600}
.dshw-combo-check{width:14px;height:14px;color:var(--dshw-brand);flex:none}
.dshw-combo-tag{font-size:10.5px;color:var(--dshw-text-3);border:1px solid var(--dshw-border);border-radius:99px;padding:1px 6px;flex:none}
.dshw-combo-empty{padding:12px 9px;text-align:center;font-size:11.5px;color:var(--dshw-text-3)}
.dshw-model-default{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:transparent;border-radius:7px;padding:8px 9px;margin-top:7px;font-size:12.5px;color:var(--dshw-text);cursor:pointer}
.dshw-model-default:hover{background:var(--dshw-surface-2)}
.dshw-model-default--selected{color:var(--dshw-brand);font-weight:600}
.dshw-model-default .dshw-combo-check{margin-left:auto}
.dshw-model-group{padding:8px 9px 3px;font-size:10.5px;font-weight:700;letter-spacing:.02em;color:var(--dshw-text-3)}
/* acceptance criteria ------------------------------------------------------ */
.dshw-criteria-pick{border:1px solid var(--dshw-border-strong);border-radius:8px;background:var(--dshw-surface-2);padding:8px 10px;margin-bottom:8px;max-height:150px;overflow:auto}
.dshw-criteria-pick-title{font-size:11px;color:var(--dshw-text-3);margin-bottom:5px}
.dshw-criteria-check{margin:0}
.dshw-criteria-check+.dshw-criteria-check{margin-top:6px}
.dshw-acceptance-list{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.dshw-acceptance-list li{display:flex;align-items:flex-start;gap:7px;font-size:12.5px;color:var(--dshw-text);line-height:1.55}
.dshw-acceptance-list .dshw-ico{width:14px;height:14px;margin-top:2px;color:var(--dshw-success);flex:none}
.dshw-acceptance-card .dshw-card-head{margin-bottom:10px}
.dshw-merge-criteria{border:1px solid var(--dshw-border);background:var(--dshw-surface-2);border-radius:8px;padding:9px 11px;margin:10px 0}
.dshw-merge-criteria-title{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:var(--dshw-text-2);margin-bottom:5px}
.dshw-merge-criteria-title .dshw-ico{width:13px;height:13px;color:var(--dshw-success)}
.dshw-merge-criteria ul{margin:0;padding-left:18px;list-style:disc;font-size:12px;color:var(--dshw-text);line-height:1.55}
.dshw-criteria-add{display:flex;gap:8px;align-items:stretch;margin:2px 0 10px}
.dshw-criteria-add .dshw-input{flex:1;min-width:0}
.dshw-criteria-add .dshw-btn{flex:none;height:36px}
.dshw-criteria-lib{display:flex;flex-direction:column;gap:6px}
.dshw-criteria-lib-row{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface-2);font-size:12.5px}
.dshw-criteria-lib-row .dshw-ico{width:14px;height:14px;color:var(--dshw-success);flex:none}
.dshw-criteria-lib-text{flex:1;min-width:0;overflow-wrap:anywhere}
/* publish templates (settings page) ---------------------------------------- */
.dshw-template-list{display:flex;flex-direction:column;gap:6px;margin:8px 0}
.dshw-template-row{display:flex;align-items:flex-start;gap:6px;padding:8px 9px;border:1px solid var(--dshw-border);border-radius:8px;background:var(--dshw-surface-2)}
.dshw-template-row-on{border-color:var(--dshw-brand)}
.dshw-template-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.dshw-template-name{font-size:12.5px;font-weight:600;color:var(--dshw-text)}
.dshw-template-criteria{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.dshw-template-form{display:flex;flex-direction:column;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid var(--dshw-border)}
.dshw-template-criteria-input{resize:vertical;font-family:inherit;line-height:1.5}
.dshw-switch-warn{font-size:12px;color:var(--dshw-text);line-height:1.6;margin-bottom:8px}
.dshw-switch-files{display:flex;flex-direction:column;gap:5px;margin:0;padding:0;list-style:none;max-height:200px;overflow:auto}
.dshw-switch-files li{display:flex;align-items:center;gap:8px;font-size:12px;padding:5px 8px;border:1px solid var(--dshw-border);border-radius:7px;background:var(--dshw-surface-2);overflow-wrap:anywhere}
.dshw-stash-card .dshw-card-head{margin-bottom:8px}
.dshw-check{display:flex;align-items:flex-start;gap:9px;font-size:12.5px;cursor:pointer;color:var(--dshw-text)}
.dshw-check input{width:15px;height:15px;margin:1px 0 0;accent-color:var(--dshw-brand);flex:none;cursor:pointer}
.dshw-check-copy{min-width:0}
.dshw-check-gap{margin-top:10px}
.dshw-check small{display:block;font-size:11px;color:var(--dshw-text-3);margin-top:2px;line-height:1.5}
.dshw-check+.dshw-check{margin-top:10px}
.dshw-check:has(input:disabled){opacity:.55}
.dshw-choice-group{display:inline-flex;gap:8px;flex-wrap:wrap;margin-top:1px}
.dshw-choice{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:6px 16px;border:1px solid var(--dshw-border-strong);border-radius:8px;background:var(--dshw-surface);font-size:12.5px;color:var(--dshw-text);cursor:pointer;transition:border-color .14s,background .14s,color .14s,box-shadow .14s}
.dshw-choice:hover{border-color:var(--dshw-text-3)}
.dshw-choice input{width:14px;height:14px;margin:0;accent-color:var(--dshw-brand);cursor:pointer}
.dshw-choice:has(input:checked){border-color:var(--dshw-brand);background:var(--dshw-brand-soft);color:var(--dshw-brand);font-weight:600}
.dshw-choice:has(input:focus-visible){box-shadow:var(--dshw-focus-ring)}

/* menus ------------------------------------------------------------------ */
.dshw-menu{position:relative;flex:none}
.dshw-menu>summary{list-style:none;cursor:pointer}
.dshw-menu>summary::-webkit-details-marker{display:none}
.dshw-menu-pop{position:absolute;right:0;top:calc(100% + 6px);z-index:30;min-width:190px;background:var(--dshw-surface);border:1px solid var(--dshw-border);border-radius:10px;box-shadow:var(--dshw-shadow-lg);padding:5px}
.dshw-menu-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:transparent;border-radius:7px;padding:8px 9px;font-size:12.5px;color:var(--dshw-text)}
.dshw-menu-item .dshw-ico{width:14px;height:14px;color:var(--dshw-text-3)}
.dshw-menu-item:hover{background:var(--dshw-surface-2)}
.dshw-menu-item--danger{color:var(--dshw-danger)}
.dshw-menu-item--danger .dshw-ico{color:var(--dshw-danger)}
.dshw-menu-sep{height:1px;background:var(--dshw-border);margin:5px 4px}

/* empty ------------------------------------------------------------------ */
.dshw-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:72px 24px;gap:9px;min-height:320px}
.dshw-empty-icon{width:64px;height:64px;border-radius:18px;display:grid;place-items:center;background:var(--dshw-brand-soft);color:var(--dshw-brand);margin-bottom:4px}
.dshw-empty-icon .dshw-ico{width:28px;height:28px}
.dshw-empty h2{font-size:15px;font-weight:600;color:var(--dshw-text)}
.dshw-empty p{font-size:12px;color:var(--dshw-text-3);line-height:1.7;max-width:48ch}
.dshw-empty .dshw-btn{margin-top:8px}
.dshw-detail-empty{padding-top:96px}

/* settings --------------------------------------------------------------- */
.dshw-settings{padding:22px 26px 44px;max-width:960px;margin:0 auto;min-height:100%;background:var(--dshw-bg)}
.dshw-recent-list{display:flex;flex-direction:column}
.dshw-recent-row{display:flex;align-items:center;gap:10px;padding:9px 4px;border-top:1px solid var(--dshw-border-soft)}
.dshw-recent-row:first-child{border-top:0}
.dshw-recent-row>.dshw-ico{width:15px;height:15px;color:var(--dshw-text-3)}
.dshw-recent-main{flex:1;min-width:0}
.dshw-recent-path{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:var(--dshw-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dshw-danger-row{display:flex;align-items:center;gap:10px;margin-top:12px;padding:9px 11px;background:var(--dshw-danger-soft);border:1px solid var(--dshw-danger-border);border-radius:8px;font-size:11.5px;color:var(--dshw-text-2)}
.dshw-danger-row>.dshw-ico{width:14px;height:14px;color:var(--dshw-danger)}
.dshw-danger-row .dshw-btn{margin-left:auto}

`
