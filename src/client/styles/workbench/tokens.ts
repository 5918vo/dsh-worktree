import { PALETTE, paletteVars, workbenchVars } from '../../palette'

/** Editorial Monolith tokens derived purely from PALETTE (zero hand-written colour literals). */
export const WORKBENCH_TOKENS_CSS = `
.dshw-board, .dshw-board *, .dshw-board *::before, .dshw-board *::after { box-sizing: border-box; }
.dshw-board {
  container-type: inline-size; container-name: dshwboard;
  ${workbenchVars('dark')}
  --bg-card: var(--bg-stage);
  --bg-glass: var(--bg-rail);
  --dot-grid: var(--line);
  --accent-fg: var(--cta-text);
  --card-shadow: none;
  --font-mono: var(--dshw-mono);
  --shadow-drawer: var(--modal-shadow);
  height: 100%; min-height: 0; position: relative; overflow: hidden;
  color: var(--text-1); background: var(--bg-canvas);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 13px; line-height: 1.5; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
.dshw-board[data-theme="light"] {
  ${workbenchVars('light')}
}
.dshw-board *, .dshw-board *::before, .dshw-board *::after {
  scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent;
}
.dshw-board ::-webkit-scrollbar,
.dshw-board *::-webkit-scrollbar { width: 9px; height: 9px; }
.dshw-board ::-webkit-scrollbar-track,
.dshw-board *::-webkit-scrollbar-track { background: transparent; }
.dshw-board ::-webkit-scrollbar-thumb,
.dshw-board *::-webkit-scrollbar-thumb {
  background: var(--line-strong);
  border: 2px solid transparent;
  border-radius: 99px;
  background-clip: padding-box;
}
.dshw-board ::-webkit-scrollbar-thumb:hover,
.dshw-board *::-webkit-scrollbar-thumb:hover { background: var(--text-3); background-clip: padding-box; }
.dshw-board[data-theme="light"] .dshw-scope{${paletteVars(PALETTE.light)}}
.dshw-board[data-theme="dark"] .dshw-scope{${paletteVars(PALETTE.dark)}}
`
