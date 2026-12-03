import { PANEL_CSS } from '../panel'
import { WORKBENCH_TOKENS_CSS } from './tokens'
import { WORKBENCH_LAYOUT_CSS } from './layout'
import { WORKBENCH_STAGE_CSS } from './stage'
import { WORKBENCH_MODALS_CSS } from './modals'
import { WORKBENCH_ANALYTICS_CSS } from './analytics'
import { WORKBENCH_RESPONSIVE_CSS } from './responsive'
import { WORKBENCH_COMMAND_DECK_CSS } from './command-deck'

/** Orbital Studio & Command Deck workbench surface, composed from domain CSS modules. */
export const WORKBENCH_CSS = [
  WORKBENCH_TOKENS_CSS,
  WORKBENCH_LAYOUT_CSS,
  WORKBENCH_STAGE_CSS,
  WORKBENCH_MODALS_CSS,
  WORKBENCH_ANALYTICS_CSS,
  WORKBENCH_COMMAND_DECK_CSS,
  WORKBENCH_RESPONSIVE_CSS,
  PANEL_CSS,
].join('\n')
