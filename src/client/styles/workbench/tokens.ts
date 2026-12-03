import { PALETTE, TOAST_ERROR, paletteVars } from '../../palette'

/** Editorial Monolith tokens: Pitch Black + Acid Lime (dark) & Stark Gallery White (light). */
export const WORKBENCH_TOKENS_CSS = `
.dshw-board, .dshw-board *, .dshw-board *::before, .dshw-board *::after { box-sizing: border-box; }
.dshw-board {
  container-type: inline-size; container-name: dshwboard;
  --bg-canvas: #000000; --bg-rail: #060607; --bg-stage: #000000; --bg-elevated: #141418;
  --bg-card: #0b0b0d; --bg-glass: rgba(6,6,7,.90); --dot-grid: rgba(255,255,255,.085);
  --bg-modal: #0d0d10; --bg-hover: rgba(255,255,255,.05); --bg-active: rgba(198,255,0,.11);
  --backdrop: rgba(0,0,0,.76); --line: rgba(255,255,255,.11); --line-strong: rgba(255,255,255,.24);
  --specular: inset 0 1px 0 rgba(255,255,255,.07);
  --card-shadow: none;
  --modal-shadow: 0 28px 72px rgba(0,0,0,.90), 0 0 0 1px rgba(255,255,255,.16);
  --text-1: #fafafa; --text-2: #b4b4be; --text-3: ${PALETTE.dark.text3};
  --cta-bg: #c6ff00; --cta-text: #000000; --cta-hover: #d8ff4d;
  --accent: #c6ff00; --accent-fg: #000000; --accent-soft: rgba(198,255,0,.12); --accent-line: rgba(198,255,0,.42);
  --ok: #38e59b; --ok-soft: rgba(56,229,155,.11); --ok-line: rgba(56,229,155,.32);
  --warn: #ffbe2e; --warn-soft: rgba(255,190,46,.12); --warn-line: rgba(255,190,46,.34);
  --err: #ff4d6a; --err-soft: rgba(255,77,106,.12); --err-line: rgba(255,77,106,.36);
  --toast-err-bg: ${TOAST_ERROR.dark.bg}; --toast-err-text: ${TOAST_ERROR.dark.text}; --toast-err-line: ${TOAST_ERROR.dark.border};
  --code-bg: #040405; --diff-add-bg: rgba(56,229,155,.11); --diff-del-bg: rgba(255,77,106,.12);
  height: 100%; min-height: 0; position: relative; overflow: hidden;
  color: var(--text-1); background: var(--bg-canvas);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 13px; line-height: 1.5; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
.dshw-board[data-theme="light"] {
  --bg-canvas: #ffffff; --bg-rail: #f6f6f7; --bg-stage: #ffffff; --bg-elevated: #f1f1f4;
  --bg-card: #ffffff; --bg-glass: rgba(255,255,255,.92); --dot-grid: rgba(9,9,11,.10);
  --bg-modal: #ffffff; --bg-hover: rgba(9,9,11,.045); --bg-active: rgba(9,9,11,.08);
  --backdrop: rgba(9,9,11,.42); --line: rgba(9,9,11,.12); --line-strong: rgba(9,9,11,.26);
  --specular: inset 0 1px 0 rgba(255,255,255,.95);
  --card-shadow: none;
  --modal-shadow: 0 24px 60px rgba(9,9,11,.16), 0 0 0 1px rgba(9,9,11,.14);
  --text-1: #09090b; --text-2: #3f3f46; --text-3: ${PALETTE.light.text3};
  --cta-bg: #09090b; --cta-text: #ffffff; --cta-hover: #27272a;
  --accent: #09090b; --accent-fg: #ffffff; --accent-soft: rgba(9,9,11,.08); --accent-line: rgba(9,9,11,.32);
  --ok: #047857; --ok-soft: rgba(4,120,87,.09); --ok-line: rgba(4,120,87,.30);
  --warn: #b45309; --warn-soft: rgba(180,83,9,.10); --warn-line: rgba(180,83,9,.32);
  --err: #dc2626; --err-soft: rgba(220,38,38,.09); --err-line: rgba(220,38,38,.30);
  --toast-err-bg: ${TOAST_ERROR.light.bg}; --toast-err-text: ${TOAST_ERROR.light.text}; --toast-err-line: ${TOAST_ERROR.light.border};
  --code-bg: #f6f6f7; --diff-add-bg: rgba(4,120,87,.10); --diff-del-bg: rgba(220,38,38,.09);
}
.dshw-board[data-theme="light"] .dshw-scope{${paletteVars(PALETTE.light)}}
.dshw-board[data-theme="dark"] .dshw-scope{${paletteVars(PALETTE.dark)}}
`
