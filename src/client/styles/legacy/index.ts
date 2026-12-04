import { PANEL_CSS } from '../panel'
import { LEGACY_SHELL_CSS } from './shell'
import { LEGACY_DETAIL_CSS } from './detail'
import { LEGACY_FORMS_CSS } from './forms'
import { LEGACY_MODALS_CSS } from './modals'

/** Legacy .dshw-scope surface (project detail, settings, shared modals). */
export const CSS = [
  LEGACY_SHELL_CSS,
  LEGACY_DETAIL_CSS,
  LEGACY_FORMS_CSS,
  LEGACY_MODALS_CSS,
  PANEL_CSS,
].join('\n')
