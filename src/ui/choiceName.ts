/** How a choice of the avatar, or its slot, reads on every screen: T-shirt for t-shirt, Hair style for hairStyle. */
export function choiceName(id: string) {
  const words = id.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)
  return words[0].toUpperCase() + words.slice(1)
}
