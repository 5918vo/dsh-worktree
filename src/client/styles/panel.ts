/** Shared Editorial Monolith overrides for project-detail, settings, and workbench surfaces. */

export const PANEL_CSS = `
/* ---------- shared precision geometry ---------------------------------------- */
.dshw-btn{height:30px;border-radius:4px;padding:0 12px;font-size:12px;font-weight:500;letter-spacing:-.005em;transition:all .12s ease}
.dshw-btn--sm{height:26px;border-radius:4px;padding:0 9px;font-size:11.5px}
.dshw-btn--lg{height:34px;border-radius:5px;padding:0 15px}
.dshw-btn:hover:not(:disabled){border-color:var(--dshw-border-strong)}
.dshw-btn--primary{background:var(--dshw-brand-solid);border-color:transparent;color:var(--dshw-on-brand);font-weight:600}
.dshw-btn--primary:hover:not(:disabled){background:var(--dshw-brand-solid-hover);border-color:transparent}
.dshw-icon-btn{width:28px;height:28px;border-radius:4px}
.dshw-icon-btn--sm{width:24px;height:24px}
.dshw-input,.dshw-textarea,.dshw-select{border-radius:4px}
.dshw-chip{height:20px;padding:0 7px;border-radius:3px;font-size:10.5px;font-weight:600;letter-spacing:.02em}
.dshw-tab{border-radius:4px}

/* sharp focus ring */
.dshw-btn:focus-visible,.dshw-icon-btn:focus-visible,.dshw-tab:focus-visible,.dshw-input:focus-visible,
.dshw-textarea:focus-visible,.dshw-check input:focus-visible,.dshw-link-btn:focus-visible,
.dshw-item:focus-visible,.dshw-project:focus-visible,
.dshw-board .dshwd-btn:focus-visible,.dshw-board .dshwd-input:focus-visible,
.dshw-board .dshwd-pill:focus-visible,.dshw-board .dshwd-item:focus-visible,
.dshw-board .dshwd-group-head:focus-visible,.dshw-board .dshwd-criteria-remove:focus-visible{
  outline:2px solid var(--dshw-brand);outline-offset:2px}
.dshw-board .dshwd-btn:focus-visible,.dshw-board .dshwd-input:focus-visible,
.dshw-board .dshwd-pill:focus-visible,.dshw-board .dshwd-item:focus-visible,
.dshw-board .dshwd-group-head:focus-visible,.dshw-board .dshwd-criteria-remove:focus-visible{
  outline-color:var(--accent)}

/* ---------- Architectural hairline cards ------------------------------------- */
.dshw-card{position:relative;padding:16px 18px;margin:0 0 14px;border:1px solid var(--dshw-border);border-radius:5px;background:var(--dshw-surface)}
.dshw-card:last-child{margin-bottom:0}
.dshw-card-head{min-height:0;margin-bottom:10px;gap:8px}
.dshw-card-title{font-size:12.5px;font-weight:700;letter-spacing:.01em;color:var(--dshw-text)}
.dshw-card-sub{font-size:12px;color:var(--dshw-text-3);max-width:70ch}
.dshw-block-label,.dshw-board .dshwd-block-label{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-family:var(--dshw-mono);font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dshw-text-3)}

/* ---------- 4-column Monolith KPI grid --------------------------------------- */
.dshw-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:16px;border-top:0}
.dshw-stat{display:flex;align-items:flex-start;padding:12px 14px;background:var(--dshw-surface-2);border:1px solid var(--dshw-border);border-radius:5px;min-width:0}
.dshw-stat:hover{border-color:var(--dshw-border-strong)}
.dshw-stat-ico{display:none}
.dshw-stat-body{display:flex;flex-direction:column;gap:4px;min-width:0}
.dshw-stat-num{order:1;font-family:var(--dshw-mono);font-size:26px;font-weight:600;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums;color:var(--dshw-text)}
.dshw-stat-label{order:2;font-family:var(--dshw-mono);font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--dshw-text-3)}

/* ---------- key/value rows --------------------------------------------------- */
.dshw-kv-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:6px 0;border-top:1px solid var(--dshw-border-soft)}
.dshw-kv-row:first-child{border-top:0}
.dshw-kv-k{flex:none;font-size:12px;color:var(--dshw-text-3)}
.dshw-kv-v{flex:1;display:flex;align-items:center;justify-content:flex-end;gap:6px;min-width:0;text-align:right;font-weight:500}

/* ---------- modal shell ------------------------------------------------------ */
.dshw-modal{border-radius:6px;border:1px solid var(--dshw-border-strong);box-shadow:var(--dshw-modal-shadow)}
.dshw-modal-head{padding:14px 18px;align-items:center}
.dshw-modal-title{font-size:14.5px;font-weight:700;letter-spacing:-.02em}
.dshw-modal-sub{font-size:12px;color:var(--dshw-text-3);margin-top:2px}
.dshw-modal-body{padding:16px 18px;gap:14px}
.dshw-modal-foot{padding:12px 18px;gap:8px}
.dshw-board .dshwd-modal{border-radius:6px}

/* ---------- activity feed ----------------------------------------------------- */
.dshw-acts{display:flex;flex-direction:column;gap:3px}
.dshw-act-row{display:grid;grid-template-columns:8px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;padding:7px 9px;border:1px solid transparent;background:var(--dshw-surface-2);border-radius:4px;text-align:left;cursor:pointer;transition:border-color .12s,background .12s}
.dshw-act-row:hover{border-color:var(--dshw-border-strong);background:var(--dshw-elevated)}
.dshw-act-dot{width:6px;height:6px;border-radius:50%;background:var(--dshw-text-3);justify-self:center}
.dshw-act-dot--developing,.dshw-act-dot--reviewing{background:var(--dshw-brand)}
.dshw-act-dot--review{background:var(--dshw-warn)}
.dshw-act-dot--merged{background:var(--dshw-success)}
.dshw-act-dot--broken{background:var(--dshw-danger)}
.dshw-act-title{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:500;color:var(--dshw-text)}
.dshw-act-time{font-size:11px;color:var(--dshw-text-3);font-variant-numeric:tabular-nums}

.dshw-mono,.dshw-board .dshwd-mono{font-variant-numeric:tabular-nums}
`
