// Original 8x8 pixel icons, drawn at 2x.
const icons = {
  pending: ['.######.', '..#..#..', '..####..', '...##...', '...##...', '..#..#..', '..####..', '.######.'],
  in_progress: ['.#......', '.###....', '.#####..', '.#######', '.#######', '.#####..', '.###....', '.#......'],
  done: ['........', '.......#', '......##', '#....##.', '##..##..', '.####...', '..##....', '........'],
  blocked: ['..####..', '.#....#.', '.#....#.', '########', '########', '###..###', '########', '########'],
  close: ['##....##', '###..###', '.######.', '..####..', '..####..', '.######.', '###..###', '##....##'],
}

export function Icon({ name }: { name: keyof typeof icons }) {
  const path = icons[name]
    .flatMap((row, y) => [...row].map((cell, x) => (cell === '#' ? `M${x} ${y}h1v1h-1z` : '')))
    .join('')
  return (
    <svg viewBox="0 0 8 8" width="16" height="16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}
