/* --------------------------------------------------------------------------
 * Palette — Precision Mission Control (Linear × Raycast Studio)
 *
 * Dark  — deep obsidian graphite (#090b10) with cool slate elevation (#131822)
 *         and electric indigo accent (#818cf8) + emerald/amber/coral status ink.
 * Light — crisp porcelain canvas (#f8fafc) with pure white cards (#ffffff)
 *         and rich indigo accent (#4f46e5).
 *
 * Every metadata ink (`text3`, `termGutter`, `termMuted`) and error toast pair
 * is calibrated to clear WCAG AA (>= 4.5:1 text / >= 3:1 non-text).
 * ------------------------------------------------------------------------ */

export const PALETTE = {
  light: {
    bg: '#f8fafc',
    surface: '#ffffff',
    surface2: '#f1f5f9',
    surface3: '#e2e8f0',
    treeBg: '#f1f5f9',
    elevated: '#ffffff',
    hover: 'rgba(15,23,42,.045)',
    active: 'rgba(79,70,229,.09)',

    border: 'rgba(15,23,42,.11)',
    borderSoft: 'rgba(15,23,42,.06)',
    borderStrong: 'rgba(15,23,42,.22)',
    specular: 'inset 0 1px 0 rgba(255,255,255,.95)',

    text: '#0f172a',
    text2: '#334155',
    text3: '#475569',

    brand: '#4f46e5',
    brandStrong: '#4338ca',
    brandSolid: '#4f46e5',
    brandSolidHover: '#4338ca',
    brandSoft: 'rgba(79,70,229,.10)',
    brandBorder: 'rgba(79,70,229,.28)',
    onBrand: '#ffffff',

    success: '#059669',
    successSoft: 'rgba(5,150,105,.10)',
    successBorder: 'rgba(5,150,105,.28)',

    warn: '#b45309',
    warnSoft: 'rgba(217,119,6,.11)',
    warnBorder: 'rgba(217,119,6,.30)',

    danger: '#dc2626',
    dangerSoft: 'rgba(220,38,38,.09)',
    dangerBorder: 'rgba(220,38,38,.28)',

    purple: '#7c3aed',
    purpleSoft: 'rgba(124,58,237,.10)',
    purpleBorder: 'rgba(124,58,237,.28)',

    folderBlueBg: '#eff6ff',
    folderBlueFg: '#2563eb',
    folderPurpleBg: '#f5f3ff',
    folderPurpleFg: '#7c3aed',
    folderGreenBg: '#ecfdf5',
    folderGreenFg: '#059669',
    folderOrangeBg: '#fffbeb',
    folderOrangeFg: '#b45309',

    shadow: '0 1px 2px rgba(15,23,42,.05)',
    shadowLg: '0 20px 50px rgba(15,23,42,.14), 0 0 0 1px rgba(15,23,42,.08)',
    modalShadow: '0 24px 60px rgba(15,23,42,.16), 0 0 0 1px rgba(15,23,42,.08)',
    brandShadow: '0 2px 8px rgba(79,70,229,.25)',
    focusRing: '0 0 0 3px rgba(79,70,229,.24)',

    overlay: 'rgba(15,23,42,.36)',
    backdrop: 'rgba(15,23,42,.36)',
    toastBg: '#0f172a',
    toastFg: '#f8fafc',
    toastErrorBg: '#fef2f2',
    toastErrorText: '#991b1b',
    toastErrorBorder: '#dc2626',

    codeBg: '#f1f5f9',
    diffAddBg: 'rgba(5,150,105,.10)',
    diffDelBg: 'rgba(220,38,38,.09)',

    termBg: '#0f172a',
    termBorder: '#1e293b',
    termText: '#e2e8f0',
    termMuted: '#94a3b8',
    termBar: '#94a3b8',
    termGutter: '#94a3b8',
    termUser: '#a5b4fc',
    termTool: '#6ee7b7',
    termWarn: '#fbbf24',
    termError: '#f87171',

    meterFrom: '#4f46e5',
    meterTo: '#10b981',

    selectArrow:
      'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23475569\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")',
  },
  dark: {
    bg: '#090b10',
    surface: '#0d1017',
    surface2: '#131822',
    surface3: '#1a2030',
    treeBg: '#0b0e14',
    elevated: '#151b28',
    hover: 'rgba(226,232,240,.055)',
    active: 'rgba(129,140,248,.13)',

    border: 'rgba(148,163,184,.14)',
    borderSoft: 'rgba(148,163,184,.08)',
    borderStrong: 'rgba(148,163,184,.26)',
    specular: 'inset 0 1px 0 rgba(255,255,255,.06)',

    text: '#f1f5f9',
    text2: '#cbd5e1',
    text3: '#94a3b8',

    brand: '#818cf8',
    brandStrong: '#a5b4fc',
    brandSolid: '#6366f1',
    brandSolidHover: '#4f46e5',
    brandSoft: 'rgba(129,140,248,.14)',
    brandBorder: 'rgba(129,140,248,.34)',
    onBrand: '#ffffff',

    success: '#34d399',
    successSoft: 'rgba(52,211,153,.13)',
    successBorder: 'rgba(52,211,153,.30)',

    warn: '#fbbf24',
    warnSoft: 'rgba(251,191,36,.13)',
    warnBorder: 'rgba(251,191,36,.30)',

    danger: '#f87171',
    dangerSoft: 'rgba(248,113,113,.13)',
    dangerBorder: 'rgba(248,113,113,.30)',

    purple: '#c084fc',
    purpleSoft: 'rgba(192,132,252,.13)',
    purpleBorder: 'rgba(192,132,252,.30)',

    folderBlueBg: '#172554',
    folderBlueFg: '#93c5fd',
    folderPurpleBg: '#2e1065',
    folderPurpleFg: '#d8b4fe',
    folderGreenBg: '#064e3b',
    folderGreenFg: '#6ee7b7',
    folderOrangeBg: '#451a03',
    folderOrangeFg: '#fcd34d',

    shadow: '0 2px 6px rgba(0,0,0,.45)',
    shadowLg: '0 24px 64px rgba(0,0,0,.68), 0 0 0 1px rgba(148,163,184,.12)',
    modalShadow: '0 24px 64px rgba(0,0,0,.72), 0 0 0 1px rgba(148,163,184,.14)',
    brandShadow: '0 2px 10px rgba(99,102,241,.35)',
    focusRing: '0 0 0 3px rgba(129,140,248,.32)',

    overlay: 'rgba(2,6,23,.72)',
    backdrop: 'rgba(2,6,23,.72)',
    toastBg: '#1e293b',
    toastFg: '#f8fafc',
    toastErrorBg: '#2c1215',
    toastErrorText: '#fca5a5',
    toastErrorBorder: '#ef4444',

    codeBg: '#07090d',
    diffAddBg: 'rgba(52,211,153,.13)',
    diffDelBg: 'rgba(248,113,113,.13)',

    termBg: '#07090d',
    termBorder: '#1e293b',
    termText: '#e2e8f0',
    termMuted: '#94a3b8',
    termBar: '#94a3b8',
    termGutter: '#94a3b8',
    termUser: '#a5b4fc',
    termTool: '#6ee7b7',
    termWarn: '#fbbf24',
    termError: '#f87171',

    meterFrom: '#818cf8',
    meterTo: '#34d399',

    selectArrow:
      'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394a3b8\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")',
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
