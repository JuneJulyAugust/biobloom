import { arrow, blue, ink, dot, label, rose, teal, series } from './mechanisms/drawing'

export function direction(i: number) {
  if (!i)
    return (
      <>
        <circle cx="85" cy="42" r="29" stroke={teal} fill="white" strokeWidth="2" />
        <path d="M85 16 L76 50 L85 43 L94 50Z" fill={rose} />
        {label(126, 21, 'N', ink, 15)}
      </>
    )
  return (
    <>
      <path d="M12 15 Q65 52 72 11 T115 22 T166 34" stroke="#85b3d2" strokeWidth="6" fill="none" />
      {dot(32, 53, 7, teal)}
      {dot(137, 20, 7, rose)}
      {label(34, 73, 'Here', ink, 13)}
      {label(141, 57, 'Home', ink, 13)}
      {i === 2 && <path d="M43 51 L127 23 l-12 -1 m12 1 l-9 8" stroke={ink} strokeWidth="3" fill="none" />}
    </>
  )
}

export function flock() {
  return series(7, (n) => (
    <g transform={`translate(${18 + 21 * n} ${56 - 31 * Math.sin(n * 0.43)}) rotate(${-38 + 12 * n})`}>
      <path d="M-9 0 L5 -6 Q16 0 5 6Z M-6 0 l-9 -6 v12Z" fill={teal} />
    </g>
  ))
}

export function display(i: number) {
  return (
    <>
      {series(2, (n) => (
        <g>
          <circle
            cx={32 + 106 * n}
            cy="29"
            r="19"
            fill={i === 0 ? blue : n ? rose : teal}
            stroke={ink}
            strokeWidth="1"
          />
          {label(32 + 106 * n, 34, i === 0 ? '♂' : n ? 'B' : 'A', 'white', 17)}
        </g>
      ))}
      {!i ? (
        <>
          {arrow(59, 29, 79, ink)}
          {arrow(111, 29, 91, ink)}
        </>
      ) : (
        <>
          {dot(83, 58, 12, blue)}
          <path d="M92 50 l24 -16 -8 1 m8 -1 l-5 8" stroke={ink} strokeWidth="2" fill="none" />
          {i === 2 && (
            <>
              {dot(51, 63, 9, '#bc6a2d')}
              <path d="M58 56 L99 43" stroke={ink} strokeDasharray="3 3" strokeWidth="2" />
            </>
          )}
        </>
      )}
    </>
  )
}

export function kin(i: number) {
  if (!i)
    return (
      <>
        {dot(67, 14, 9, blue)}
        {dot(103, 14, 9, rose)}
        <path d="M76 14 H94 M85 14 V35 H44 V49 M85 35 H126 V49" stroke={ink} strokeWidth="2.5" fill="none" />
        {dot(44, 57, 10, teal)}
        {dot(126, 57, 10, teal)}
      </>
    )
  if (i === 1)
    return (
      <>
        {series(4, (n) => dot(28 + n * 38, 21, 13, teal))}
        {series(2, (n) => dot(66 + n * 38, 59, 13, blue))}
      </>
    )
  return (
    <>
      {label(32, 24, 'Benefit', ink, 14)}
      {label(32, 58, 'Cost', ink, 14)}
      <path d="M68 19 H152" stroke={teal} strokeWidth="16" />
      <path d="M68 53 H110" stroke={rose} strokeWidth="16" />
    </>
  )
}

export function foraging(i: number) {
  if (i === 2)
    return (
      <>
        <path d="M12 3 V60 H158" stroke={ink} strokeWidth="2" fill="none" />
        <path d="M14 8 Q62 46 158 51" stroke={teal} strokeWidth="3" fill="none" />
        <path d="M13 34 H158" stroke={rose} strokeWidth="2" strokeDasharray="5 4" />
        {label(110, 74, 'Time →', ink, 13)}
      </>
    )
  return (
    <>
      {series(6, (n) => (
        <rect x={8 + n * 26} y="15" width="22" height="27" rx="4" fill={n > 3 ? teal : i ? '#c4cfcb' : blue} />
      ))}
      {label(55, 63, i ? 'Omitted' : 'Travel', ink, 14)}
      {label(136, 63, 'Feed', ink, 14)}
    </>
  )
}

function ploidyCell(x: number, y: number, diploid: boolean) {
  return (
    <>
      {dot(x, y, 16, diploid ? blue : teal)}
      {label(x, y + 5, diploid ? '2n' : 'n', 'white', 14)}
    </>
  )
}
export function generations(i: number) {
  return (
    <>
      {i === 2 ? (
        <>
          {ploidyCell(32, 19, false)}
          {ploidyCell(32, 57, false)}
          {ploidyCell(132, 38, true)}
        </>
      ) : (
        <>
          {ploidyCell(32, 38, !i)}
          {series(i ? 2 : 4, (n) => ploidyCell(119 + 34 * Math.floor(n / 2), 19 + 38 * (n % 2), false))}
        </>
      )}
      {arrow(58, 38, 95, ink)}
    </>
  )
}

export function interactions(i: number) {
  return (
    <>
      {label(34, 23, 'aaBB', ink, 15)}
      {label(34, 60, i ? 'AAbb' : 'aabb', ink, 15)}
      {i === 1 ? (
        <>
          {label(34, 43, '×', ink, 16)}
          {arrow(66, 38, 98, ink)}
          {label(131, 43, 'AaBb', teal, 16)}
        </>
      ) : (
        series(2, (n) => (
          <g>
            {arrow(71, 18 + 37 * n, 114, ink)}
            {dot(137, 18 + 37 * n, 13, teal)}
          </g>
        ))
      )}
    </>
  )
}

export function sexChromosomes(i: number) {
  if (i === 2)
    return (
      <>{series(8, (n) => dot(28 + (n % 4) * 38, 20 + 36 * Math.floor(n / 4), 12, n === 0 ? rose : '#a1b7b3'))}</>
    )
  return (
    <>
      {label(41, 21, 'Mother', ink, 14)}
      {label(127, 21, 'Father', ink, 14)}
      {label(41, 59, 'X', rose, 31)}
      {label(127, 59, i ? 'X' : 'Y', blue, 31)}
    </>
  )
}

export function linkage(i: number) {
  const alleles = [
    ['AB', 'ab'],
    ['Ab', 'aB'],
    ['AbC', 'aBc'],
  ][i]!
  return series(2, (n) => (
    <g>
      {[...alleles[n]!].map((a, j) => {
        const x = i === 2 ? 35 + 50 * j : 46 + 78 * j
        const color = a === a.toUpperCase() ? rose : blue
        return (
          <g key={j}>
            {label(x, 21 + 36 * n, a, ink, 17)}
            <path
              d={`M${x - (i === 2 ? 25 : 39)} ${29 + 36 * n} h${i === 2 ? 50 : 78}`}
              stroke={color}
              strokeWidth="6"
            />
          </g>
        )
      })}
    </g>
  ))
}

export function imprint(i: number) {
  if (i === 2)
    return (
      <>
        {label(38, 22, 'Mother', ink, 14)}
        {label(131, 22, 'Father', ink, 14)}
        {label(38, 59, 'A', rose, 27)}
        {label(131, 59, 'A', blue, 27)}
        {label(85, 55, 'or', ink, 14)}
      </>
    )
  return (
    <>
      <path d="M16 38 H67" stroke={i ? blue : rose} strokeWidth="12" />
      {!i ? (
        <>
          {arrow(74, 38, 102, ink)}
          <path d="M112 39 q8 -19 16 0 t16 0 t16 0" fill="none" stroke={teal} strokeWidth="4" />
        </>
      ) : (
        <path d="M77 38 H100 M100 27 V49" stroke={rose} strokeWidth="3" />
      )}
    </>
  )
}

export function egg(i: number) {
  return (
    <>
      <circle cx="85" cy="38" r="34" stroke={teal} fill="#fcf6e0" strokeWidth="2" />
      {i === 1 && <path d="M85 5 V71 M52 38 H118" stroke={teal} strokeWidth="2" />}
      {series(8, (n) =>
        dot(
          85 + 22 * Math.sin(0.4 + (n * Math.PI) / 4),
          38 + 22 * Math.cos(0.4 + (n * Math.PI) / 4),
          4.5,
          i === 2 ? blue : rose
        )
      )}
    </>
  )
}

export function breakdown(i: number) {
  if (i === 2)
    return (
      <>
        <rect x="50" y="8" width="70" height="60" rx="10" fill="#9cbeca" stroke={blue} strokeWidth="3" />
        <path d="M12 38 H79" stroke={teal} strokeWidth="7" />
        {series(3, (n) => (
          <path d={`M128 ${21 + 18 * n} l24 -4`} stroke={teal} strokeWidth="6" />
        ))}
      </>
    )
  return (
    <>
      <path d="M87 55 C85 -7 8 5 36 48 S117 19 69 31 S132 81 146 48" stroke={teal} strokeWidth="6" fill="none" />
      {i === 1 && series(4, (n) => dot(92 + 15 * n, 52 - n * 12, 8, '#b36923'))}
    </>
  )
}

export function scale(i: number) {
  if (i === 2)
    return (
      <>
        {label(85, 26, 'A   C   G   T   A', ink, 17)}
        {label(85, 60, 'A   C   T   T   A', ink, 17)}
        <rect x="74" y="6" width="22" height="62" rx="4" stroke={rose} strokeWidth="2" fill="none" />
      </>
    )
  return series(i ? 1 : 3, (n) =>
    series(2, (j) => (
      <g>
        <path
          d={`M${i ? 58 + j * 54 : 15 + n * 54 + j * 22} ${8 + n * 7} v${58 - n * 14}`}
          stroke={blue}
          strokeWidth={i ? 14 : 10}
          strokeLinecap="round"
        />
        {i === 1 && dot(58 + j * 54, 26, 7, '#ffd679')}
      </g>
    ))
  )
}

export function repeats(i: number) {
  if (i === 2)
    return series(2, (n) =>
      series(n ? 2 : 4, (k) => (
        <rect
          x={12 + 37 * k}
          y={9 + 36 * n}
          rx="4"
          width="34"
          height="22"
          fill={k === 1 && n === 0 ? blue : teal}
        />
      ))
    )
  return (
    <>
      {arrow(8, 38, 51, teal)}
      <rect x="56" y="24" width="58" height="28" rx="4" fill="#c1d7e4" />
      {arrow(i ? 162 : 119, 38, i ? 119 : 162, teal)}
    </>
  )
}

export function frequencies(i: number) {
  if (!i) return series(10, (n) => dot(21 + (n % 5) * 32, 22 + 32 * Math.floor(n / 5), 11, n < 6 ? blue : teal))
  return (
    <>
      <path d="M10 28 H64" stroke={i === 2 ? '#bbc3be' : blue} strokeWidth="28" />
      <path d="M64 28 H136" stroke={i === 2 ? '#bbc3be' : '#a97227'} strokeWidth="28" />
      <path d="M136 28 H160" stroke={teal} strokeWidth="28" />
      {label(37, 63, 'AA', ink, 14)}
      {label(100, 63, 'Aa', ink, 14)}
      {label(148, 63, 'aa', ink, 14)}
    </>
  )
}
