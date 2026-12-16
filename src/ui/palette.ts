// The only source of color, for the interface and the canvas art. How to draw with it: pixel-style.md.
//
// Canvas: palette.skin.honey.shadow      CSS: var(--skin-honey-shadow)
// Canvas: palette.skin.honey.base        CSS: var(--skin-honey)

export type Ramp = { highlight: string; base: string; shadow: string }

function ramp(highlight: string, base: string, shadow: string): Ramp {
  return { highlight, base, shadow }
}

// Cool ink, never pure black.
export const outline = '#151a22'
// The flat shadow an object throws on the floor.
export const dropShadow = '#4a5462'
// The red of the Taller logo. Only for a drawing of the logo, never for the interface or other art.
export const logoCoral = '#ff4040'

// The interface, by role. Flat colors: the last two digits of an eight digit one are its opacity.
export const ui = {
  // The page, the frames of panels, and their darker parts.
  ink: '#0a0e12',
  'ink-dark': '#06090c',
  'on-ink': '#ffffffeb',
  'on-ink-muted': '#ffffff99',
  // Dims the page behind a dialog.
  scrim: '#06090cb3',
  // Light panels, and their alternate areas.
  paper: '#f7f8fa',
  'paper-alt': '#ebeef2',
  border: '#dbe0e8',
  text: '#0f1115',
  // The edge of controls, and the same gray darkened just enough for small text on paper-alt.
  muted: '#64748b',
  'muted-text': '#5d6d83',
  // The only accent: buttons, active states, progress and focus.
  teal: '#0d7c78',
  'teal-hover': '#0a6560',
  // Status of a step. Always with an icon and text.
  pending: '#dde2ea',
  'in-progress': '#bfd2e6',
  done: '#c0dac8',
  blocked: '#e8cbc9',
  error: '#8f3a40',
}

// Ramps that more than one material uses, so the whole game stays on few colors.
const cream = ramp('#fffdf4', '#fff4dc', '#dcbf94')
const brown = ramp('#8f5f3e', '#6b432c', '#4a2c24')
const charcoal = ramp('#74667f', '#4e4359', '#362b40')
const silver = ramp('#f2ecec', '#c4bcc8', '#8f869c')
const coral = ramp('#ff9f80', '#e8755a', '#b04a48')
const brick = ramp('#c4544a', '#96302c', '#661f2b')
const rose = ramp('#fbdcd4', '#f4bdb3', '#c88482')
const gold = ramp('#ffd778', '#f2b84b', '#c07f35')
const moss = ramp('#9cc46a', '#6f9a4a', '#486e40')
const pine = ramp('#4a9486', '#22605a', '#173f45')
const navy = ramp('#5a6ca8', '#2c3a6b', '#1f2549')
const azure = ramp('#d0eef4', '#8cc7e0', '#5a93bf')
const plum = ramp('#9a6f9c', '#6d4a70', '#4a3053')

export const palette = {
  skin: {
    porcelain: ramp('#ffe9d6', '#f7cfb2', '#d99e88'),
    peach: ramp('#ffdcb8', '#f0b78e', '#c98768'),
    honey: ramp('#f5c58c', '#d99a5f', '#ae6f45'),
    amber: ramp('#e0a066', '#b87545', '#8a5036'),
    cocoa: ramp('#b57a52', '#8a5536', '#633826'),
    umber: ramp('#8a5a44', '#5f3a2e', '#40252a'),
  },
  hair: {
    charcoal,
    brown,
    chestnut: ramp('#b86c44', '#8f4a30', '#632f28'),
    copper: ramp('#f0965a', '#cc6236', '#963f30'),
    blond: ramp('#ffe08a', '#e3b256', '#b07f3e'),
    silver,
    plum,
  },
  clothes: { cream, rose, coral, brick, gold, moss, pine, azure, navy, plum, charcoal },
  shoes: { brown, charcoal, cream, brick, navy },
  wall: {
    frost: ramp('#eff2f6', '#dde3ea', '#b5bfcb'),
    sea: ramp('#bdd0d2', '#9fb8bb', '#789396'),
    haze: ramp('#c5ced9', '#a7b3c2', '#7f8c9e'),
    slate: ramp('#94a0b0', '#748192', '#556172'),
  },
  floor: {
    mist: ramp('#d5dbe3', '#c0c9d4', '#98a4b3'),
    ash: ramp('#c6ced8', '#aeb9c6', '#8692a2'),
    stone: ramp('#b9c2cd', '#9fabb9', '#778494'),
  },
  // Painted furniture, frames and rails.
  laminate: {
    pale: ramp('#eceff4', '#d0d7e0', '#9ca7b6'),
    gray: ramp('#b0bbc8', '#8a98a9', '#647285'),
    slate: ramp('#6f7c8d', '#4d5969', '#353f4d'),
  },
  // Only what is known by it, such as the mate.
  wood: { walnut: ramp('#9a6644', '#6b4226', '#482b24') },
  metal: {
    steel: ramp('#dfe6ec', '#a3afc0', '#6a7390'),
    brass: ramp('#ffe39a', '#d4a244', '#94662f'),
    iron: ramp('#7c8098', '#52546e', '#35344c'),
  },
  upholstery: {
    teal: ramp('#3aa39c', '#0d7c78', '#0a5450'),
    slate: ramp('#6b7a90', '#465366', '#303a49'),
    moss,
  },
  glass: {
    clear: ramp('#e6f8f5', '#a9dbdd', '#6fa9bd'),
    smoked: ramp('#8d9fb5', '#5c6d8c', '#3e4868'),
  },
  sky: {
    day: azure,
    dusk: ramp('#ffd0a0', '#f09a80', '#a8628c'),
    night: ramp('#4f5c9a', '#2f3a70', '#1e234a'),
  },
  // The airport at night, seen from outside.
  night: {
    sky: ramp('#31445c', '#202d40', '#1a2433'),
    apron: ramp('#4b5a68', '#394653', '#2b3540'),
    grass: ramp('#2c5654', '#224243', '#1c3236'),
    building: ramp('#5f7283', '#43525f', '#2f3b47'),
  },
  // Blinking lights: base is on, highlight is its bright center, shadow is off.
  signal: {
    green: ramp('#c8ffb0', '#62d26f', '#2c6b4c'),
    amber: ramp('#fff0a0', '#ffb938', '#8f5a2a'),
    red: ramp('#ffb09a', '#ee4b43', '#7d2636'),
    blue: ramp('#bdf0ff', '#4aaef0', '#2c4c86'),
  },
}

// Every color by the name of its CSS variable, without the leading dashes.
export const cssColors: Record<string, string> = { outline, 'drop-shadow': dropShadow, 'logo-coral': logoCoral }
for (const [role, color] of Object.entries(ui)) cssColors[`ui-${role}`] = color
for (const [material, ramps] of Object.entries(palette)) {
  for (const [name, { highlight, base, shadow }] of Object.entries(ramps)) {
    cssColors[`${material}-${name}`] = base
    cssColors[`${material}-${name}-highlight`] = highlight
    cssColors[`${material}-${name}-shadow`] = shadow
  }
}
