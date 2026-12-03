/* --------------------------------------------------------------------------
 * Palette — Editorial Monolith (Geist × Raycast Pro × Nothing OS)
 *
 * Dark  — Pure Pitch Black (#000000) with razor-sharp 1px hairlines and
 *         Electric Acid Lime (#C6FF00) as the singular live/focus/CTA signal.
 * Light — Stark Gallery White (#FFFFFF) with crisp slate surfaces and
 *         monochrome carbon ink (#09090B).
 *
 * Every metadata ink (`text3`, `termGutter`, `termMuted`) and error toast pair
 * is calibrated to clear WCAG AA (>= 4.5:1 text / >= 3:1 non-text).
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

    border: 'rgba(9,9,11,.12)',
    borderSoft: 'rgba(9,9,11,.06)',
    borderStrong: 'rgba(9,9,11,.26)',
    specular: 'inset 0 1px 0 rgba(255,255,255,.95)',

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

    success: '#047857',
    successSoft: 'rgba(4,120,87,.09)',
    successBorder: 'rgba(4,120,87,.30)',

    warn: '#b45309',
    warnSoft: 'rgba(180,83,9,.10)',
    warnBorder: 'rgba(180,83,9,.32)',

    danger: '#dc2626',
    dangerSoft: 'rgba(220,38,38,.09)',
    dangerBorder: 'rgba(220,38,38,.30)',

    purple: '#6d28d9',
    purpleSoft: 'rgba(109,40,217,.09)',
    purpleBorder: 'rgba(109,40,217,.28)',

    folderBlueBg: '#f4f4f6',
    folderBlueFg: '#18181b',
    folderPurpleBg: '#f5f3ff',
    folderPurpleFg: '#6d28d9',
    folderGreenBg: '#ecfdf5',
    folderGreenFg: '#047857',
    folderOrangeBg: '#fffbeb',
    folderOrangeFg: '#b45309',

    shadow: '0 1px 2px rgba(9,9,11,.05)',
    shadowLg: '0 24px 60px rgba(9,9,11,.14), 0 0 0 1px rgba(9,9,11,.12)',
    modalShadow: '0 24px 60px rgba(9,9,11,.16), 0 0 0 1px rgba(9,9,11,.14)',
    brandShadow: 'none',
    focusRing: '0 0 0 2px rgba(9,9,11,.28)',

    overlay: 'rgba(9,9,11,.42)',
    backdrop: 'rgba(9,9,11,.42)',
    toastBg: '#09090b',
    toastFg: '#ffffff',
    toastErrorBg: '#fef2f2',
    toastErrorText: '#991b1b',
    toastErrorBorder: '#dc2626',

    codeBg: '#f6f6f7',
    diffAddBg: 'rgba(4,120,87,.10)',
    diffDelBg: 'rgba(220,38,38,.09)',

    termBg: '#09090b',
    termBorder: '#27272a',
    termText: '#fafafa',
    termMuted: '#a1a1aa',
    termBar: '#a1a1aa',
    termGutter: '#a1a1aa',
    termUser: '#c6ff00',
    termTool: '#38e59b',
    termWarn: '#ffbe2e',
    termError: '#ff4d6a',

    meterFrom: '#09090b',
    meterTo: '#047857',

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

    border: 'rgba(255,255,255,.11)',
    borderSoft: 'rgba(255,255,255,.06)',
    borderStrong: 'rgba(255,255,255,.24)',
    specular: 'inset 0 1px 0 rgba(255,255,255,.07)',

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

    danger: '#ff4d6a',
    dangerSoft: 'rgba(255,77,106,.12)',
    dangerBorder: 'rgba(255,77,106,.36)',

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
    brandShadow: 'none',
    focusRing: '0 0 0 2px rgba(198,255,0,.38)',

    overlay: 'rgba(0,0,0,.76)',
    backdrop: 'rgba(0,0,0,.76)',
    toastBg: '#c6ff00',
    toastFg: '#000000',
    toastErrorBg: '#2a0b12',
    toastErrorText: '#ffbac5',
    toastErrorBorder: '#ff4d6a',

    codeBg: '#040405',
    diffAddBg: 'rgba(56,229,155,.11)',
    diffDelBg: 'rgba(255,77,106,.12)',

    termBg: '#040405',
    termBorder: '#1e1e24',
    termText: '#fafafa',
    termMuted: '#91919d',
    termBar: '#91919d',
    termGutter: '#91919d',
    termUser: '#c6ff00',
    termTool: '#38e59b',
    termWarn: '#ffbe2e',
    termError: '#ff4d6a',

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
