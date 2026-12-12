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
    <text x={x} y={y} fill={color === gold ? '#855113' : color} textAnchor={anchor} fontSize={size} fontWeight="600">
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
export function leukocyte(i: number) {
  const purple = '#725596'
  return <>
    <circle cx="85" cy="38" r="33" fill="#eeeaf7" stroke={teal} strokeWidth="1.5" />
    {i === 0 && <>
      {series(24, n => dot(85 + Math.sin(n * 1.7) * (18 + n % 12), 38 + Math.cos(n * 1.7) * (18 + n % 12), 1.4, '#c49bbf'))}
      <path d="M71 32 Q78 56 99 32" fill="none" stroke={purple} strokeWidth="5" />
      {dot(70, 31, 10, purple)}{dot(84, 49, 11, purple)}{dot(100, 30, 10, purple)}
    </>}
    {i === 1 && <path d="M94 16 C55 5 54 68 94 59 Q113 49 91 46 Q73 36 95 30 Q108 24 94 16" fill={purple} />}
    {i === 2 && dot(81, 38, 26, purple)}
  </>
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
