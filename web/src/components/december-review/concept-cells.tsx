import { arrow, blue, ink, dot, label, rose, teal, series } from './mechanisms/drawing'

export function protein(i: number) {
  if (!i)
    return (
      <>
        {series(4, (n) => (
          <path d={`M${13 + 36 * n} 37 q9 -51 18 0 t18 0`} fill="none" stroke={blue} strokeWidth="5" />
        ))}
        {series(3, (n) => (
          <path d={`M${21 + 36 * n} 18 h36`} stroke={rose} strokeWidth="2" strokeDasharray="4 4" />
        ))}
      </>
    )
  if (i === 1)
    return (
      <>
        {series(12, (n) =>
          dot(85 + 38 * Math.sin((n * Math.PI) / 6), 38 + 29 * Math.cos((n * Math.PI) / 6), 7, blue)
        )}
        {series(6, (n) => dot(68 + (n % 3) * 17, 30 + 16 * Math.floor(n / 3), 8, '#c68625'))}
      </>
    )
  return (
    <>
      <path
        d="M74 27 C-15 -25 10 100 78 55 S183 23 141 52 Q113 71 92 33"
        stroke={teal}
        strokeWidth="5"
        fill="none"
      />
      {dot(74, 27, 8, rose)}
      {dot(92, 33, 8, blue)}
    </>
  )
}
export function charges(i: number) {
  if (!i)
    return (
      <>
        {label(29, 43, 'R–O⁻', blue, 16)}
        {label(85, 23, '+ H⁺', ink, 15)}
        {arrow(58, 38, 106, ink)}
        {label(138, 43, 'R–OH', teal, 16)}
      </>
    )
  return (
    <>
      {series(i === 1 ? 3 : 2, (n) => (
        <g>
          {dot(34 + (i === 1 ? 51 : 102) * n, 38, 20, n === 3 - i ? blue : rose)}
          {label(34 + (i === 1 ? 51 : 102) * n, 45, n === 3 - i ? '−' : '+', 'white', 23)}
        </g>
      ))}
      {i === 2 && (
        <>
          {arrow(60, 38, 81, ink)}
          {arrow(110, 38, 89, ink)}
        </>
      )}
    </>
  )
}

export function chains(i: number) {
  if (i === 2)
    return (
      <>
        <path d="M65 8 V47 Q85 83 105 47 V8" fill="#dbcfe7" stroke={ink} strokeWidth="3" />
        <path d="M68 24 H102 V46 Q85 76 68 46Z" fill="#794999" />
      </>
    )
  return (
    <>
      {series(10, (n) => dot(18 + 15 * n, i ? 20 : 54, 7, teal))}
      {i
        ? series(10, (n) => dot(18 + 15 * n, 52, 7, teal))
        : series(3, (n) => series(3, (k) => dot(45 + n * 42 - k * 9, 43 - k * 12, 7, teal)))}
    </>
  )
}

export function organelles(i: number) {
  if (!i)
    return (
      <>
        <ellipse cx="85" cy="38" rx="63" ry="34" fill="#c0e0d8" stroke={teal} strokeWidth="2" />
        {dot(70, 34, 17, blue)}
        {series(4, (n) => dot(94 + n * 10, 33 + n * 3, 3, ink))}
      </>
    )
  if (i === 1)
    return (
      <>
        <rect x="13" y="6" width="144" height="64" rx="32" fill="#f5e2d0" stroke="#9b6445" strokeWidth="2" />
        <path
          d="M43 15 Q4 39 43 61 H128 Q166 40 128 15 h-12 v36 h-8 V15 H90 V51 H78 V15 H60 V51 H50 V15 Z"
          stroke={rose}
          strokeWidth="4"
          fill="none"
        />
      </>
    )
  if (i === 2)
    return (
      <>
        <path
          d="M24 11 V67 M24 38 q9 -22 18 0 t18 0 t18 0 M96 16 q47 0 32 28 t32 18"
          stroke={blue}
          strokeWidth="5"
          fill="none"
        />
        <path d="M30 56 q-15 -18 0 -36 l-8 4 m8 -4 v9" fill="none" stroke={ink} strokeWidth="2.5" />
      </>
    )
  return (
    <>
      {dot(26, 38, 11, blue)}
      {dot(57, 38, 11, blue)}
      {dot(117, 38, 21, '#628bbf88')}
      {dot(135, 38, 21, '#628bbf88')}
    </>
  )
}

export function junction(i: number) {
  if (i === 2)
    return (
      <>
        <path d="M8 37 H162" stroke="#ead0a8" strokeWidth="32" />
        <path d="M59 6 V69 M111 6 V69" stroke={teal} strokeWidth="23" />
        <path d="M72 6 V69 M98 6 V69" stroke="#8bcbde" strokeWidth="7" />
        {series(4, (n) => dot(85, 14 + n * 16, 5, blue))}
      </>
    )
  return (
    <>
      <path d="M4 37 H166" stroke="#bfe2d3" strokeWidth="64" />
      <path d="M85 5 V69" stroke={i ? '#af7e43' : 'white'} strokeWidth={i ? 37 : 16} />
      <path d="M47 37 H123" stroke="#dae9fb" strokeWidth="23" />
      <path d="M49 25 H121 M49 49 H121" stroke={teal} strokeWidth="5" />
      {i === 1 ? (
        <path d="M34 38 H136" stroke="#cc8070" strokeWidth="5" />
      ) : (
        <path d="M85 25 V49" stroke="#8e9fbb" strokeWidth="3" />
      )}
      {arrow(18, i ? 32 : 38, 152, ink)}
    </>
  )
}

export function voltage(i: number) {
  return (
    <>
      <path d="M6 38 H164" stroke="#83b5ac" strokeWidth="10" />
      {series(6, (n) =>
        series(2, (k) => (
          <g>
            {i === 2
              ? (n === 0 || !k) && dot(22 + n * 25, 16 + 44 * k, 6, blue)
              : label(
                  21 + n * 25,
                  i ? 28 + 31 * k : 21 + 44 * k,
                  (i ? !k : (k + n) % 2 === 0) ? '+' : '−',
                  k ? blue : ink,
                  17
                )}
          </g>
        ))
      )}
    </>
  )
}

export function enzyme(i: number) {
  if (i === 2)
    return (
      <>
        {label(26, 23, 'A', ink, 16)}
        {arrow(40, 17, 72, teal)}
        {label(85, 23, 'B', ink, 16)}
        {arrow(96, 17, 129, teal)}
        {label(144, 23, 'C', rose, 16)}
        <path d="M144 29 V59 H55 V32 M45 32 H65" fill="none" stroke={rose} strokeWidth="3" />
      </>
    )
  return (
    <>
      <path
        d={
          i === 0
            ? 'M87 9 H47 C-2 9 -2 67 47 67 H87 V53 H58 V23 H87Z'
            : 'M87 9 H47 C-2 9 -2 67 47 67 H87 V56 L58 38 87 20Z'
        }
        fill={teal}
      />
      <rect width="25" height="23" rx="2" x={i ? 7 : 62} y="27" fill={rose} />
      {arrow(124, 38, 99, ink)}
      <rect x="132" y="27" width="26" height="23" rx="2" fill="#d39142" />
    </>
  )
}

export function spectrum(i: number) {
  if (!i)
    return (
      <>
        <path d="M24 58 Q16 9 81 10 Q93 63 24 58Z" fill={teal} />
        {arrow(68, 38, 111, teal)}
        <path d="M119 38 Q143 12 164 38 Q143 64 119 38" stroke={ink} fill="white" strokeWidth="2" />
        {dot(143, 38, 8, ink)}
      </>
    )
  return (
    <>
      <path d="M12 5 V53 H158" stroke={ink} strokeWidth="2" fill="none" />
      <path
        d={
          i === 1
            ? 'M13 34 Q24 -2 42 16 T87 46 C124 46 118 -12 141 15 L156 48'
            : 'M13 32 Q28 7 43 16 T86 37 C121 34 125 -8 141 13 L156 49'
        }
        stroke={i === 1 ? blue : teal}
        strokeWidth="3"
        fill="none"
      />
      {label(30, 70, 'Blue', blue, 13)}
      {label(86, 70, 'Green', teal, 13)}
      {label(142, 70, 'Red', rose, 13)}
    </>
  )
}
export function sap(i: number) {
  if (i === 2)
    return (
      <>
        {series(2, (n) => (
          <rect x={9 + 77 * n} y="9" width="75" height="58" rx="5" fill="#b6d6bf" stroke={teal} strokeWidth="2" />
        ))}
        <path d="M85 26 V53" stroke="#9b5936" strokeWidth="11" />
        <path d="M85 1 V18 H46 V70 l-6 -8 m6 8 l6 -8" stroke={blue} strokeWidth="3" fill="none" />
      </>
    )
  return (
    <>
      <path d="M85 6 V70" stroke={i ? '#a4caa6' : '#aecbe8'} strokeWidth="37" />
      <path
        d={i ? 'M85 8 V66 l-6 -8 m6 8 l6 -8' : 'M85 68 V10 l-6 8 m6 -8 l6 8'}
        fill="none"
        stroke={ink}
        strokeWidth="3"
      />
      {label(34, 24, i ? 'Leaf' : 'Air', ink, 14)}
      {label(34, 64, 'Root', ink, 14)}
      {i ? (
        series(5, (n) => dot(99, 12 + n * 12, 4, '#995d20'))
      ) : (
        <path d="M75 9 Q48 12 61 38 Q84 32 75 9" fill={teal} />
      )}
    </>
  )
}
export function plantGrowth(i: number) {
  if (i === 0)
    return (
      <>
        <path d="M85 71 V35" stroke={teal} strokeWidth="8" />
        <path d="M84 62 Q49 65 48 34 Q77 35 84 62 M86 48 Q88 19 120 21 Q118 44 86 48" fill={teal} />
        <path d="M85 29 V6 l-6 8 m6 -8 l6 8" stroke={ink} strokeWidth="3" fill="none" />
      </>
    )
  return (
    <>
      {series(4, (n) => (
        <circle
          cx="85"
          cy="38"
          r={34 - n * 9}
          stroke={n === 1 && i === 1 ? teal : '#946943'}
          fill={i === 2 && n === 3 ? '#ac7044' : '#f1d9ad'}
          strokeWidth={n === 1 && i === 1 ? 5 : 2}
        />
      ))}
      {i === 1 && (
        <>
          {arrow(57, 38, 31, ink)}
          {arrow(66, 38, 86, ink)}
        </>
      )}
    </>
  )
}
