import type { ReactNode } from 'react'

/** The player supplies one clock for the illustrated state and its accompanying explanation. */
export type Scene = { id: string; stage: number; progress: number }

export const ink = '#203b41',
  teal = '#19796e',
  blue = '#356caa',
  gold = '#c78722',
  rose = '#ae4b64'
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const phase = (value: number) => Math.max(0, Math.min(1, value))
export const series = (n: number, draw: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>)
export function label(
  x: number,
  y: number,
  text: string,
  color = ink,
  size = 15,
  anchor: 'start' | 'middle' | 'end' = 'middle'
) {
  return (
    <text x={x} y={y} fill={color} textAnchor={anchor} fontSize={size} fontWeight="600">
      {text}
    </text>
  )
}
export function dot(x: number, y: number, r: number, color: string) {
  return <circle cx={x} cy={y} r={r} fill={color} />
}
export function arrow(x: number, y: number, end: number, color = ink) {
  const sign = Math.sign(end - x)
  return (
    <g stroke={color} fill="none" strokeWidth="2.5">
      <path d={`M${x} ${y} H${end} m${-6 * sign} -5 l${6 * sign} 5 l${-6 * sign} 5`} />
    </g>
  )
}
export function bilayer(y: number, gap = 0) {
  return (
    <g>
      {series(35, (i) => {
        const x = i * 16
        if (Math.abs(x - 268) < gap) return null
        return (
          <g stroke="#b4935a" strokeWidth="2.8">
            <path
              d={`M${x - 2} ${y + 4} l-2 10 3 8 m4 -18 2 10 -2 8 M${x - 2} ${y + 48} l-2 -10 3 -8 m4 18 2 -10 -2 -8`}
            />
            {dot(x, y, 6, '#7bb8ba')}
            {dot(x, y + 51, 6, '#7bb8ba')}
          </g>
        )
      })}
    </g>
  )
}
