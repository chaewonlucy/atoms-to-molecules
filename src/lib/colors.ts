import type { Category } from './content'

/** Pale tile colors; every tile also carries its short code, so color is never the only clue. */
export const CATEGORY_STYLE: Record<Category, { bg: string; edge: string; code: string }> = {
  alkali: { bg: '#FFD3CC', edge: '#C8412B', code: 'AM' },
  alkaline: { bg: '#FFE0B5', edge: '#B4650A', code: 'AE' },
  transition: { bg: '#FFF0A8', edge: '#8F7400', code: 'TM' },
  otherMetal: { bg: '#DDE3EA', edge: '#5B6B7F', code: 'OM' },
  metalloid: { bg: '#D9EBB5', edge: '#5B7F12', code: 'MD' },
  nonmetal: { bg: '#BFEBD2', edge: '#17804B', code: 'NM' },
  halogen: { bg: '#B8ECEE', edge: '#0B7A80', code: 'HA' },
  noble: { bg: '#C9DEFF', edge: '#2A5FC4', code: 'NG' },
  lanthanide: { bg: '#E0D3FF', edge: '#6B46C9', code: 'LA' },
  actinide: { bg: '#FBD0E8', edge: '#B32C7D', code: 'AC' },
}
export const ATOM_COLOR: Record<string, string> = {
  H: '#FFFFFF', C: '#262626', O: '#E0312B', N: '#2B62D9', S: '#F5C80F', Cl: '#2FA84A', Br: '#8A4B22', P: '#8B45C9',
}
export const FLAME_COLOR: Record<string, string> = {
  crimson: '#DC143C', yellow: '#FFC400', lilac: '#C08CE0', redViolet: '#B0286E', blueViolet: '#5B3FD6', orangeRed: '#F2551D', scarlet: '#F0231A',
  appleGreen: '#A6CF3A', brightGreen: '#1FC23C', pureGreen: '#0EA34A', blueGreen: '#0FA39A', indigo: '#3A3FB5', blue: '#2F6BE0', azure: '#4AA8F0',
  paleGreen: '#A9DDB0', yellowGreen: '#B9CF2E', paleBlueGreen: '#9ADBD0',
}
