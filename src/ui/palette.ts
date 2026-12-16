// The only source of color, for the interface and the canvas art. How to draw with it: pixel-style.md.
//
// Canvas: palette.skin.honey.shadow      CSS: var(--skin-honey-shadow)
// Canvas: palette.skin.honey.base        CSS: var(--skin-honey)

export type Ramp = { highlight: string; base: string; shadow: string }

function ramp(highlight: string, base: string, shadow: string): Ramp {
  return { highlight, base, shadow }
}

// Dark plum, never pure black. Also the color of body text.
export const outline = '#24172a'
// The flat shadow an object throws on the floor.
export const dropShadow = '#5a3d4a'

// Ramps that more than one material uses, so the whole game stays on few colors.
const cream = ramp('#fffdf4', '#fff4dc', '#dcbf94')
const sand = ramp('#fbeacb', '#f0d9ae', '#c9a473')
const birch = ramp('#f3d9a8', '#d9b27c', '#a67c50')
const brown = ramp('#8f5f3e', '#6b432c', '#4a2c24')
const charcoal = ramp('#74667f', '#4e4359', '#362b40')
const silver = ramp('#f2ecec', '#c4bcc8', '#8f869c')
const coral = ramp('#ff9f80', '#e8755a', '#b04a48')
const brick = ramp('#c4544a', '#96302c', '#661f2b')
const rose = ramp('#fbdcd4', '#f4bdb3', '#c88482')
const gold = ramp('#ffd778', '#f2b84b', '#c07f35')
const moss = ramp('#9cc46a', '#6f9a4a', '#486e40')
const sage = ramp('#d3e6c0', '#adcba0', '#789b7e')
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
  wall: { cream, sage, azure, terracotta: ramp('#e8a684', '#cb7f60', '#9b5650') },
  floor: { sand, birch, stone: ramp('#d8cfc4', '#b3a79e', '#857a7c'), navy, brick },
  wood: {
    birch,
    oak: ramp('#e0ae72', '#b87f4a', '#865434'),
    walnut: ramp('#9a6644', '#6b4226', '#482b24'),
  },
  metal: {
    steel: ramp('#dfe6ec', '#a3afc0', '#6a7390'),
    brass: ramp('#ffe39a', '#d4a244', '#94662f'),
    iron: ramp('#7c8098', '#52546e', '#35344c'),
  },
  upholstery: { coral, gold, moss, pine, navy, plum },
  glass: {
    clear: ramp('#e6f8f5', '#a9dbdd', '#6fa9bd'),
    smoked: ramp('#8d9fb5', '#5c6d8c', '#3e4868'),
  },
  sky: {
    day: azure,
    dusk: ramp('#ffd0a0', '#f09a80', '#a8628c'),
    night: ramp('#4f5c9a', '#2f3a70', '#1e234a'),
  },
  // Blinking lights: base is on, highlight is its bright center, shadow is off.
  signal: {
    green: ramp('#c8ffb0', '#62d26f', '#2c6b4c'),
    amber: ramp('#fff0a0', '#ffb938', '#8f5a2a'),
    red: ramp('#ffb09a', '#ee4b43', '#7d2636'),
    blue: ramp('#bdf0ff', '#4aaef0', '#2c4c86'),
  },
  ui: { cream, sand, birch, moss, pine, navy, plum, brick, azure, sage, rose },
}

// Every color by the name of its CSS variable, without the leading dashes.
export const cssColors: Record<string, string> = { outline, 'drop-shadow': dropShadow }
for (const [material, ramps] of Object.entries(palette)) {
  for (const [name, { highlight, base, shadow }] of Object.entries(ramps)) {
    cssColors[`${material}-${name}`] = base
    cssColors[`${material}-${name}-highlight`] = highlight
    cssColors[`${material}-${name}-shadow`] = shadow
  }
}
