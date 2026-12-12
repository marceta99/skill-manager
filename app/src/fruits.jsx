// Every skill gets a fruit: a card colour, a dark ink for text on it, and a drawn slice.
const fruits = [
  { kind: 'citrus', card: '#ff8a1f', ink: '#331000', rind: '#e85a00', pith: '#fff0d9', flesh: '#ff9d2e', segments: 10 },
  { kind: 'watermelon', card: '#1fd69a', ink: '#002b1c', rind: '#0b7a4b', pith: '#d9ffe0', flesh: '#ff3f5e', seed: '#33060f' },
  { kind: 'dragonfruit', card: '#ff74cf', ink: '#3a0028', rind: '#e0108f', pith: '#ff9be0', flesh: '#fff7fc', seed: '#2b0a22' },
  { kind: 'citrus', card: '#ffd623', ink: '#332500', rind: '#f2b600', pith: '#fffbe0', flesh: '#ffe14d', segments: 9 },
  { kind: 'passionfruit', card: '#b592ff', ink: '#1f0047', rind: '#54168f', pith: '#f6e6ff', flesh: '#ffb800', seed: '#2a1200' },
  { kind: 'kiwi', card: '#9be35a', ink: '#122b00', rind: '#7a5426', pith: '#b8ec5c', flesh: '#62bd1b', seed: '#16240a' },
  { kind: 'citrus', card: '#ff6b7d', ink: '#36000b', rind: '#ff8a3d', pith: '#ffe9e0', flesh: '#f5264a', segments: 11 },
  { kind: 'plum', card: '#8ba2ff', ink: '#070f4a', rind: '#30209c', pith: '#ffc46b', flesh: '#ff9838', seed: '#7a2c10' },
  { kind: 'citrus', card: '#d2f53d', ink: '#1f2b00', rind: '#4fa30a', pith: '#f7ffd6', flesh: '#a6e01f', segments: 8 },
]

export const fruitFor = (index) => fruits[index % fruits.length]

export const fruitColors = ({ card, ink, pith, flesh }) =>
  ({ '--card': card, '--ink': ink, '--pith': pith, '--flesh': flesh })

const around = (count, draw) => Array.from({ length: count }, (_, index) => draw((index * 360) / count, index))

function Seeds({ count, distance, color, width = 2.6, length = 5 }) {
  return around(count, (angle, index) => (
    <ellipse key={angle} rx={width} ry={length} fill={color}
      transform={`rotate(${angle}) translate(0 ${-distance - (index % 2) * 6})`} />
  ))
}

function Inside({ kind, pith, flesh, seed, segments }) {
  switch (kind) {
    case 'citrus': {
      const half = Math.PI / segments - 0.07
      const [x, y] = [Math.sin(half) * 74, -Math.cos(half) * 74]
      return around(segments, (angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d={`M0 -13 L${x} ${y} A74 74 0 0 0 ${-x} ${y} Z`} fill={flesh} stroke={flesh} strokeWidth="7" strokeLinejoin="round" />
          <path d="M-5 -62 L-2 -42 M6 -56 L3 -34" stroke={pith} strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
        </g>
      ))
    }
    case 'watermelon':
      return <><circle r="79" fill={flesh} /><Seeds count={9} distance={50} color={seed} width={3.6} length={6.5} /><Seeds count={5} distance={20} color={seed} width={3.2} length={6} /></>
    case 'dragonfruit':
      return (
        <>
          <circle r="80" fill={flesh} />
          {Array.from({ length: 64 }, (_, index) => {
            // Sunflower spiral: spreads the seeds evenly without looking like a grid.
            const [angle, distance] = [index * 2.39996, 9 * Math.sqrt(index + 0.5)]
            return <circle key={index} cx={Math.cos(angle) * distance} cy={Math.sin(angle) * distance} r={1.7 + (index % 3) * 0.5} fill={seed} />
          })}
        </>
      )
    case 'passionfruit':
      return (
        <>
          <circle r="66" fill={flesh} />
          {[[12, 49], [7, 27], [1, 0]].map(([count, distance]) => around(count, (angle) => (
            <g key={`${distance}-${angle}`} transform={`rotate(${angle}) translate(0 ${-distance})`}>
              <ellipse rx="10" ry="12.5" fill="#ffd95c" /><ellipse rx="4.5" ry="7" fill={seed} />
            </g>
          )))}
        </>
      )
    case 'kiwi':
      return (
        <>
          <circle r="84" fill={flesh} />
          {around(28, (angle) => <path key={angle} d="M0 -24 L0 -76" stroke={pith} strokeWidth="2.5" strokeLinecap="round" opacity=".55" transform={`rotate(${angle})`} />)}
          <Seeds count={24} distance={34} color={seed} width={2.1} length={4.2} />
          <ellipse rx="23" ry="20" fill="#f4ffd1" />
        </>
      )
    default:
      return <><circle r="82" fill={flesh} /><circle r="44" fill={pith} /><ellipse rx="25" ry="34" fill={seed} /><path d="M-7 -22 Q3 0 -7 22" stroke={pith} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".5" /></>
  }
}

export function Slice({ fruit }) {
  return (
    <svg className="slice" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="98" fill={fruit.rind} />
      <circle r="89" fill={fruit.pith} />
      <Inside {...fruit} />
      <path d="M-70 -42 A82 82 0 0 1 -34 -74" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".75" />
    </svg>
  )
}
