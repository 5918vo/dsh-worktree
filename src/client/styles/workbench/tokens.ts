import { PALETTE, TOAST_ERROR, paletteVars } from '../../palette'

/** Theme surface tokens (dark/light) and palette bridge for the redesigned Studio Workbench. */
export const WORKBENCH_TOKENS_CSS = `
.dshw-board, .dshw-board *, .dshw-board *::before, .dshw-board *::after { box-sizing: border-box; }
.dshw-board {
  container-type: inline-size; container-name: dshwboard;
  --bg-canvas: #090b10; --bg-rail: #0b0e14; --bg-stage: #090b10; --bg-elevated: #131822;
  --bg-card: #10141d; --bg-glass: rgba(13,16,23,.82);
  --bg-modal: #111622; --bg-hover: rgba(226,232,240,.055); --bg-active: rgba(129,140,248,.13);
  --backdrop: rgba(2,6,23,.72); --line: rgba(148,163,184,.13); --line-strong: rgba(148,163,184,.26);
  --specular: inset 0 1px 0 rgba(255,255,255,.06);
  --card-shadow: 0 1px 2px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.04);
  --modal-shadow: 0 28px 72px rgba(0,0,0,.72), 0 0 0 1px rgba(148,163,184,.14);
  --text-1: #f1f5f9; --text-2: #cbd5e1; --text-3: ${PALETTE.dark.text3};
  --cta-bg: #6366f1; --cta-text: #ffffff; --cta-hover: #4f46e5;
  --accent: #818cf8; --accent-soft: rgba(129,140,248,.14); --accent-line: rgba(129,140,248,.36);
  --ok: #34d399; --ok-soft: rgba(52,211,153,.13); --ok-line: rgba(52,211,153,.32);
  --warn: #fbbf24; --warn-soft: rgba(251,191,36,.13); --warn-line: rgba(251,191,36,.32);
  --err: #f87171; --err-soft: rgba(248,113,113,.13); --err-line: rgba(248,113,113,.32);
  --toast-err-bg: ${TOAST_ERROR.dark.bg}; --toast-err-text: ${TOAST_ERROR.dark.text}; --toast-err-line: ${TOAST_ERROR.dark.border};
  --code-bg: #07090d; --diff-add-bg: rgba(52,211,153,.13); --diff-del-bg: rgba(248,113,113,.13);
  height: 100%; min-height: 0; position: relative; overflow: hidden;
  color: var(--text-1); background: var(--bg-canvas);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 13px; line-height: 1.5; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
.dshw-board[data-theme="light"] {
  --bg-canvas: #f8fafc; --bg-rail: #f1f5f9; --bg-stage: #f8fafc; --bg-elevated: #ffffff;
  --bg-card: #ffffff; --bg-glass: rgba(248,250,252,.86);
  --bg-modal: #ffffff; --bg-hover: rgba(15,23,42,.045); --bg-active: rgba(79,70,229,.09);
  --backdrop: rgba(15,23,42,.36); --line: rgba(15,23,42,.10); --line-strong: rgba(15,23,42,.22);
  --specular: inset 0 1px 0 rgba(255,255,255,.95);
  --card-shadow: 0 1px 3px rgba(15,23,42,.06), 0 1px 1px rgba(15,23,42,.04);
  --modal-shadow: 0 24px 60px rgba(15,23,42,.16), 0 0 0 1px rgba(15,23,42,.08);
  --text-1: #0f172a; --text-2: #334155; --text-3: ${PALETTE.light.text3};
  --cta-bg: #4f46e5; --cta-text: #ffffff; --cta-hover: #4338ca;
  --accent: #4f46e5; --accent-soft: rgba(79,70,229,.10); --accent-line: rgba(79,70,229,.30);
  --ok: #059669; --ok-soft: rgba(5,150,105,.10); --ok-line: rgba(5,150,105,.28);
  --warn: #b45309; --warn-soft: rgba(217,119,6,.11); --warn-line: rgba(217,119,6,.30);
  --err: #dc2626; --err-soft: rgba(220,38,38,.09); --err-line: rgba(220,38,38,.28);
  --toast-err-bg: ${TOAST_ERROR.light.bg}; --toast-err-text: ${TOAST_ERROR.light.text}; --toast-err-line: ${TOAST_ERROR.light.border};
  --code-bg: #f1f5f9; --diff-add-bg: rgba(5,150,105,.10); --diff-del-bg: rgba(220,38,38,.09);
}
.dshw-board[data-theme="light"] .dshw-scope{${paletteVars(PALETTE.light)}}
.dshw-board[data-theme="dark"] .dshw-scope{${paletteVars(PALETTE.dark)}}
`
