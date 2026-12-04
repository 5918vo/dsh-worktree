/* --------------------------------------------------------------------------
 * Palette — Editorial Monolith (Geist × Raycast Pro × Nothing OS)
 *
 * Dark  — Pure Pitch Black (#000000) with razor-sharp 1px hairlines and
 *         Electric Acid Lime (#C6FF00) as the singular live/focus/CTA signal.
 * Light — Stark Gallery White (#FFFFFF) with crisp slate surfaces and
 *         monochrome carbon ink (#09090B).
 *
 * Single source of truth for colour:
 *   · paletteVars(p)       → --dshw-* (legacy .dshw-scope surfaces)
 *   · workbenchVars(theme) → --bg-* / --text-* / --line-* / --accent* / --ok /
 *                            --warn / --err / --cta* / --toast-err* / --code-bg /
 *                            --diff-* (workbench shell)
 * Every metadata ink (`text3`, `termGutter`, `termMuted`), soft-tint chip pair,
 * diff line, and error toast pair is calibrated to clear WCAG AA (>= 4.5:1 text
 * / >= 3:1 non-text).
 * ------------------------------------------------------------------------ */

export const PALETTE = {
  light: {
    bg: '#ffffff',
    surface: '#ffffff',
    surface2: '#f4f4f6',
    surface3: '#e4e4e8',
    treeBg: '#f6f6f7',
    elevated: '#ffffff',
    hover: 'rgba(9,9,11,.045)',
    active: 'rgba(9,9,11,.08)',
    modalBg: '#ffffff',

    border: 'rgba(9,9,11,.12)',
    borderSoft: 'rgba(9,9,11,.06)',
    borderStrong: 'rgba(9,9,11,.26)',
    specular: 'inset 0 1px 0 rgba(255,255,255,.95)',
    boardSpecular: 'inset 0 1px 0 rgba(255,255,255,.95)',

    text: '#09090b',
    text2: '#3f3f46',
    text3: '#52525b',

    brand: '#09090b',
    brandStrong: '#000000',
    brandSolid: '#09090b',
    brandSolidHover: '#27272a',
    brandSoft: 'rgba(9,9,11,.08)',
    brandBorder: 'rgba(9,9,11,.30)',
    onBrand: '#ffffff',

    success: '#046c4e',
    successSoft: 'rgba(4,108,78,.09)',
    successBorder: 'rgba(4,108,78,.30)',

    warn: '#9a4607',
    warnSoft: 'rgba(154,70,7,.10)',
    warnBorder: 'rgba(154,70,7,.32)',

    danger: '#b91c1c',
    dangerSoft: 'rgba(185,28,28,.09)',
    dangerBorder: 'rgba(185,28,28,.30)',

    purple: '#6d28d9',
    purpleSoft: 'rgba(109,40,217,.09)',
    purpleBorder: 'rgba(109,40,217,.28)',

    folderBlueBg: '#f4f4f6',
    folderBlueFg: '#18181b',
    folderPurpleBg: '#f5f3ff',
    folderPurpleFg: '#6d28d9',
    folderGreenBg: '#ecfdf5',
    folderGreenFg: '#046c4e',
    folderOrangeBg: '#fffbeb',
    folderOrangeFg: '#9a4607',

    shadow: '0 1px 2px rgba(9,9,11,.05)',
    shadowLg: '0 24px 60px rgba(9,9,11,.14), 0 0 0 1px rgba(9,9,11,.12)',
    modalShadow: '0 24px 60px rgba(9,9,11,.16), 0 0 0 1px rgba(9,9,11,.14)',
    boardModalShadow: '0 24px 60px rgba(9,9,11,.16), 0 0 0 1px rgba(9,9,11,.14)',
    brandShadow: 'none',
    focusRing: '0 0 0 2px rgba(9,9,11,.28)',

    overlay: 'rgba(9,9,11,.42)',
    backdrop: 'rgba(9,9,11,.42)',
    toastBg: '#09090b',
    toastFg: '#ffffff',
    toastErrorBg: '#fef2f2',
    toastErrorText: '#991b1b',
    toastErrorBorder: '#b91c1c',

    codeBg: '#f6f6f7',
    boardCodeBg: '#f6f6f7',
    diffAddBg: 'rgba(4,108,78,.10)',
    diffDelBg: 'rgba(185,28,28,.09)',

    termBg: '#09090b',
    termBorder: '#27272a',
    termText: '#fafafa',
    termMuted: '#a1a1aa',
    termBar: '#a1a1aa',
    termGutter: '#a1a1aa',
    termUser: '#c6ff00',
    termTool: '#38e59b',
    termWarn: '#ffbe2e',
    termError: '#ff5c77',

    meterFrom: '#09090b',
    meterTo: '#046c4e',

    selectArrow:
      'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2352525b\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")',
  },
  dark: {
    bg: '#000000',
    surface: '#0b0b0d',
    surface2: '#111114',
    surface3: '#18181c',
    treeBg: '#060607',
    elevated: '#141418',
    hover: 'rgba(255,255,255,.05)',
    active: 'rgba(198,255,0,.11)',
    modalBg: '#0d0d10',

    border: 'rgba(255,255,255,.11)',
    borderSoft: 'rgba(255,255,255,.06)',
    borderStrong: 'rgba(255,255,255,.24)',
    specular: 'inset 0 1px 0 rgba(255,255,255,.07)',
    boardSpecular: 'inset 0 1px 0 rgba(255,255,255,.07)',

    text: '#fafafa',
    text2: '#b4b4be',
    text3: '#91919d',

    brand: '#c6ff00',
    brandStrong: '#d8ff4d',
    brandSolid: '#c6ff00',
    brandSolidHover: '#d8ff4d',
    brandSoft: 'rgba(198,255,0,.12)',
    brandBorder: 'rgba(198,255,0,.42)',
    onBrand: '#000000',

    success: '#38e59b',
    successSoft: 'rgba(56,229,155,.11)',
    successBorder: 'rgba(56,229,155,.32)',

    warn: '#ffbe2e',
    warnSoft: 'rgba(255,190,46,.12)',
    warnBorder: 'rgba(255,190,46,.34)',

    danger: '#ff6b81',
    dangerSoft: 'rgba(255,107,129,.12)',
    dangerBorder: 'rgba(255,107,129,.36)',

    purple: '#c084fc',
    purpleSoft: 'rgba(192,132,252,.12)',
    purpleBorder: 'rgba(192,132,252,.30)',

    folderBlueBg: '#121216',
    folderBlueFg: '#fafafa',
    folderPurpleBg: '#1d1229',
    folderPurpleFg: '#d8b4fe',
    folderGreenBg: '#06261a',
    folderGreenFg: '#38e59b',
    folderOrangeBg: '#2b1e05',
    folderOrangeFg: '#ffbe2e',

    shadow: '0 1px 2px rgba(0,0,0,.6)',
    shadowLg: '0 28px 72px rgba(0,0,0,.88), 0 0 0 1px rgba(255,255,255,.14)',
    modalShadow: '0 28px 72px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.16)',
    boardModalShadow: '0 28px 72px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.16)',
    brandShadow: 'none',
    focusRing: '0 0 0 2px rgba(198,255,0,.38)',

    overlay: 'rgba(0,0,0,.76)',
    backdrop: 'rgba(0,0,0,.76)',
    toastBg: '#c6ff00',
    toastFg: '#000000',
    toastErrorBg: '#2a0b12',
    toastErrorText: '#ffbac5',
    toastErrorBorder: '#ff6b81',

    codeBg: '#040405',
    boardCodeBg: '#040405',
    diffAddBg: 'rgba(56,229,155,.11)',
    diffDelBg: 'rgba(255,107,129,.12)',

    termBg: '#040405',
    termBorder: '#1e1e24',
    termText: '#fafafa',
    termMuted: '#91919d',
    termBar: '#91919d',
    termGutter: '#91919d',
    termUser: '#c6ff00',
    termTool: '#38e59b',
    termWarn: '#ffbe2e',
    termError: '#ff6b81',

    meterFrom: '#c6ff00',
    meterTo: '#38e59b',

    selectArrow:
      'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2391919d\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")',
  },
}

/** Error toast colours, also available as `--dshw-toast-error-*` variables. */
export const TOAST_ERROR = {
  light: {
    bg: PALETTE.light.toastErrorBg,
    text: PALETTE.light.toastErrorText,
    border: PALETTE.light.toastErrorBorder,
  },
  dark: {
    bg: PALETTE.dark.toastErrorBg,
    text: PALETTE.dark.toastErrorText,
    border: PALETTE.dark.toastErrorBorder,
  },
}

export type ThemeName = 'light' | 'dark'

/**
 * Board-shell variables, in stylesheet order. Every value comes from PALETTE
 * (or the toast colours derived from it), so the workbench stylesheet declares
 * no colour of its own.
 */
export function workbenchVarPairs(theme: ThemeName): Array<[string, string]> {
  const p = PALETTE[theme]
  const toast = TOAST_ERROR[theme]
  return [
    ['--bg-canvas', p.bg],
    ['--bg-rail', p.treeBg],
    ['--bg-stage', p.surface],
    ['--bg-elevated', p.elevated],
    ['--bg-modal', p.modalBg],
    ['--bg-hover', p.hover],
    ['--bg-active', p.active],
    ['--backdrop', p.backdrop],
    ['--line', p.border],
    ['--line-strong', p.borderStrong],
    ['--specular', p.boardSpecular],
    ['--modal-shadow', p.boardModalShadow],
    ['--text-1', p.text],
    ['--text-2', p.text2],
    ['--text-3', p.text3],
    ['--cta-bg', p.brandSolid],
    ['--cta-text', p.onBrand],
    ['--cta-hover', p.brandSolidHover],
    ['--accent', p.brand],
    ['--accent-soft', p.brandSoft],
    ['--accent-line', p.brandBorder],
    ['--ok', p.success],
    ['--ok-soft', p.successSoft],
    ['--ok-line', p.successBorder],
    ['--warn', p.warn],
    ['--warn-soft', p.warnSoft],
    ['--warn-line', p.warnBorder],
    ['--err', p.danger],
    ['--err-soft', p.dangerSoft],
    ['--err-line', p.dangerBorder],
    ['--toast-err-bg', toast.bg],
    ['--toast-err-text', toast.text],
    ['--toast-err-line', toast.border],
    ['--code-bg', p.boardCodeBg],
    ['--diff-add-bg', p.diffAddBg],
    ['--diff-del-bg', p.diffDelBg],
  ]
}

/** The same pairs as a declaration list, for `WORKBENCH_CSS`. */
export function workbenchVars(theme: ThemeName): string {
  return workbenchVarPairs(theme)
    .map(([name, value]) => name + ':' + value + ';')
    .join('')
}

export function paletteVars(p: Record<string, string>): string {
  return Object.keys(p)
    .map((key) => {
      const name = key
        .replace(/([A-Z])/g, '-$1')
        .replace(/([a-zA-Z])(\d)/g, '$1-$2')
        .toLowerCase()
      return '--dshw-' + name + ':' + p[key] + ';'
    })
    .join('')
}
