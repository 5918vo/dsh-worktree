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
  height: 100%; min-height: 0; position: relative; overflow: hidden;
  color: var(--text-1); background: var(--bg-canvas);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 13px; line-height: 1.5; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
.dshw-board[data-theme="light"] {
  ${workbenchVars('light')}
}
.dshw-board[data-theme="light"] .dshw-scope{${paletteVars(PALETTE.light)}}
.dshw-board[data-theme="dark"] .dshw-scope{${paletteVars(PALETTE.dark)}}
`
