import { arrow, blue, ink, dot, label, rose, teal, series } from './mechanisms/drawing'

export function presentation(i: number) {
  const bridge = i === 2
  return (
    <>
      <path d="M5 4 H165 M5 72 H165" stroke="#9ec8b7" strokeWidth="8" />
      <path d="M85 8 V19 L70 33 M85 19 L100 33" stroke={blue} strokeWidth="7" fill="none" />
      <path d="M85 68 V52 M64 39 V51 H106 V39" stroke={teal} strokeWidth="7" fill="none" />
      <rect x="69" y="36" width="32" height="8" rx="4" fill="#b77821" />
      {bridge ? (
        <ellipse cx="111" cy="35" rx="12" ry="13" fill={rose} />
      ) : (
        <path d="M136 8 V32 L110 48" stroke={rose} strokeWidth="7" fill="none" />
      )}
      {label(34, 26, 'TCR', blue, 13)}
      {label(33, 61, i ? 'MHC II' : 'MHC I', ink, 13)}
      {!bridge && label(144, 62, i ? 'CD4' : 'CD8', rose, 13)}
    </>
  )
}

export function calcium(i: number) {
  if (i === 3)
    return (
      <>
        {label(37, 43, 'Ca²⁺', ink, 17)}
        <path d="M64 38 H102 M102 27 V49" stroke={rose} strokeWidth="3" />
        {label(133, 43, 'PTH', ink, 17)}
      </>
    )
  return (
    <>
      <rect x="4" y="6" width="63" height="64" rx="11" fill={['#c6e5ed', '#f7deb1', '#e5d4c5'][i]} />
      <rect x="105" y="6" width="61" height="64" rx="11" fill="#f4d0cf" />
      {label(35, 26, ['Tubule', 'Gut', 'Bone'][i]!, ink, 14)}
      {label(136, 26, 'Blood', ink, 14)}
      {arrow(41, 47, 126, blue)}
      {label(86, 42, 'Ca²⁺', blue, 15)}
    </>
  )
}

export function thyroid(i: number) {
  return (
    <>
      {series(2, (n) => (
        <g>
          <path d={`M10 ${n ? 59 : 24} H160`} stroke="#bfcfc9" strokeWidth="3" />
          {label(29, n ? 53 : 18, n ? 'T₄' : 'TSH', ink, 14)}
          <rect
            x="56"
            y={n ? 39 : 4}
            width={i === 0 ? 65 : n === i - 1 ? 97 : 20}
            height="15"
            rx="3"
            fill={n ? teal : blue}
          />
        </g>
      ))}
    </>
  )
}

export function tubule(i: number) {
  return (
    <>
      <path d="M4 5 H163 V70 H4Z" fill="#c1e0df" />
      {series(3, (n) => series(1 + n * 2, (k) => dot(16 + k * 31, [10, 52, 65][n]!, 2.8, teal)))}
      <path d="M40 3 V49 Q40 66 58 66 T76 49 V13 Q76 7 91 7 H121 V74" stroke="#fff" strokeWidth="15" fill="none" />
      <path
        d={['M40 3 V49 Q40 66 58 66', 'M58 66 Q76 66 76 49 V13', 'M121 7 V74'][i]}
        fill="none"
        stroke={blue}
        strokeWidth="11"
      />
      {i === 0 ? arrow(38, 44, 8, ink) : i === 1 ? arrow(78, 44, 109, ink) : arrow(123, 44, 161, ink)}
      {label([20, 98, 143][i]!, 33, i === 1 ? 'NaCl' : 'H₂O', ink, 13)}
    </>
  )
}

export function waterBalance(i: number) {
  if (i === 2)
    return (
      <>
        {series(3, (n) => series(3 + 2 * n, (j) => dot(10 + 14 * j, 13 + 25 * n, 5, teal)))}
        {label(137, 17, 'Cortex', ink, 14)}
        {label(131, 45, 'Deeper ↓', ink, 13)}
      </>
    )
  return (
    <>
      <path d="M4 39 H166" stroke="#97c4bc" strokeWidth="14" />
      {series(3, (n) => (
        <g transform={`translate(${38 + n * 46} 0)`}>
          <path d="M-8 25 v26 M8 25 v26" stroke={teal} strokeWidth="7" />
          <path d="M0 19 V61 l-5 -6 m5 6 l5 -6" stroke={blue} strokeWidth="2.5" fill="none" />
        </g>
      ))}
      {label(85, 14, 'Water', blue, 14)}
    </>
  )
}

export function fish(i: number) {
  return (
    <>
      <path
        d="M36 37 Q71 -9 121 32 L145 15 V61 L121 43 Q71 85 36 37Z"
        fill="#90c6c8"
        stroke={teal}
        strokeWidth="2"
      />
      {dot(54, 34, 3, ink)}
      {arrow(i ? 93 : 6, 45, i ? 6 : 93, blue)}
      {label(27, 22, 'H₂O', blue, 14)}
    </>
  )
}

export function redCells(i: number) {
  if (i === 0)
    return (
      <>
        <rect x="7" y="17" width="156" height="42" rx="4" fill="#f4dfa0" />
        <rect x="7" y="17" width={156 * 0.45} height="42" rx="4" fill={rose} />
        {label(42, 44, '45', 'white', 17)}
        {label(119, 44, '55', ink, 17)}
      </>
    )
  return (
    <>
      <rect x="42" y="5" width="86" height="66" rx="9" fill="#fcdfd7" stroke={rose} strokeWidth="2" />
      {series(6, (n) => (
        <ellipse cx={61 + (n % 3) * 24} cy={23 + Math.floor(n / 3) * 30} rx="10" ry="7" fill={rose} />
      ))}
      {i === 2 && (
        <>
          {arrow(5, 38, 38, teal)}
          {arrow(132, 38, 165, teal)}
        </>
      )}
    </>
  )
}

export function nutrient(i: number) {
  return (
    <>
      {label(40, 23, ['Villus', 'Villus', 'Vein'][i]!, ink, 14)}
      {label(133, 23, i === 0 ? 'Liver' : 'Blood', ink, 14)}
      <path d="M9 44 H161" stroke="#f1c7c1" strokeWidth="19" />
      {i === 1 && <path d="M9 44 H112" stroke="#9dc9b2" strokeWidth="19" />}
      {arrow(28, 44, 147, ink)}
      {label(84, 72, ['Portal vein', 'Lymph → vein', 'Direct entry'][i]!, ink, 13)}
    </>
  )
}

export function ventilation(i: number) {
  const pair = [
    ['CO₂', 'CO₂'],
    ['CO₂', 'H⁺'],
    ['H⁺', 'pH'],
  ][i]!
  return (
    <>
      {label(36, 23, pair[0]!, ink, 16)}
      {label(134, 23, pair[1]!, ink, 16)}
      {i === 0 ? (
        <>
          <ellipse cx="36" cy="49" rx="24" ry="19" fill="#f4d0cf" />
          {series(3, (n) => dot(25 + n * 11, 47, 4, rose))}
          {arrow(51, 48, 148, blue)}
          {label(134, 68, 'Exhaled', ink, 13)}
        </>
      ) : (
        <>
          {series(2, (n) => (
            <path
              d={n && i === 2 ? 'M134 63 V33 l-7 8 m7 -8 l7 8' : `M${36 + n * 98} 33 V63 l-7 -8 m7 8 l7 -8`}
              fill="none"
              stroke={n ? blue : rose}
              strokeWidth="4"
            />
          ))}
        </>
      )}
    </>
  )
}

export function heat(i: number) {
  if (i === 2)
    return series(4, (n) => (
      <path
        d={`M${36 + 32 * n} 68 q-18 -14 0 -28 t0 -29 l-3 9 m3 -9 l9 3`}
        stroke={rose}
        strokeWidth="3"
        fill="none"
      />
    ))
  return (
    <>
      {series(5, (n) => (
        <rect x={7 + n * 32} y="15" width="28" height="28" fill={i === 0 || !n ? teal : '#b4c9bf'} rx="4" />
      ))}
      {label(85, 65, i ? '1 kg share' : '5 kg total', ink, 15)}
    </>
  )
}

export function compression(i: number) {
  return (
    <>
      <circle cx="85" cy="38" r="35" stroke={ink} strokeWidth="2" fill="#d3e5ec" />
      <ellipse cx="85" cy="38" rx={i === 0 ? 21 : 8} ry="26" stroke={rose} strokeWidth="3" fill="#fccfce" />
      {i === 1 && (
        <>
          {arrow(11, 38, 72, ink)}
          {arrow(159, 38, 98, ink)}
        </>
      )}
      {series(i === 2 ? 1 : 4, (n) => dot(85, 20 + n * 12, 4, rose))}
      {i === 2 && label(141, 42, 'O₂ ↓', ink, 15)}
    </>
  )
}

export function digest(i: number) {
  if (i === 0)
    return (
      <>
        {series(8, (n) => dot(17 + n * 18 + (n < 4 ? 0 : 10), 39, 9, teal))}
        <path d="M85 11 v56" stroke={rose} strokeWidth="3" strokeDasharray="5 3" />
      </>
    )
  if (i === 1)
    return (
      <>
        {label(85, 16, 'Low pH', rose, 15)}
        {label(49, 41, 'Pepsinogen', ink, 14)}
        {arrow(95, 36, 114, ink)}
        {label(143, 41, 'Pepsin', teal, 14)}
      </>
    )
  return (
    <>
      <path d="M8 63 H162" stroke={teal} strokeWidth="14" />
      {dot(85, 26, 21, '#eabc73')}
      {label(85, 31, 'B₁₂', ink, 15)}
      {arrow(21, 26, 56, ink)}
      {label(85, 67, 'Ileum', 'white', 13)}
    </>
  )
}

export function joint(i: number) {
  if (i === 2)
    return (
      <>
        <path d="M25 7 V39 L54 64 M25 39 V70 M121 8 V70" stroke={blue} strokeWidth="6" fill="none" />
        {dot(25, 39, 8, ink)}
        <path d="M121 24 A30 13 0 1 1 98 31 l-1 9 m1 -9 l10 2" fill="none" stroke={teal} strokeWidth="3" />
      </>
    )
  return (
    <>
      <rect x="35" y="13" width="100" height="50" rx="24" stroke={teal} strokeWidth="2" fill="#99ceba" />
      {i === 1 && <rect x="73" y="16" width="24" height="44" rx="6" fill="#f3fcff" />}
      {series(2, (n) => (
        <rect
          x={5 + n * 105}
          y="19"
          width="55"
          height="38"
          rx="13"
          fill="#f4dfc3"
          stroke="#91613f"
          strokeWidth="2"
        />
      ))}
    </>
  )
}

export function clock(i: number) {
  if (i === 0)
    return (
      <>
        {dot(31, 38, 19, '#e5a52f')}
        {arrow(59, 38, 94, ink)}
        <path d="M102 38 Q129 6 159 38 Q129 70 102 38Z" fill="white" stroke={ink} strokeWidth="2" />
        {dot(131, 38, 11, teal)}
      </>
    )
  if (i === 1)
    return (
      <>
        <circle cx="85" cy="38" r="31" fill="white" stroke={teal} strokeWidth="3" />
        <path d="M85 13 V38 L103 48" fill="none" stroke={ink} strokeWidth="4" />
      </>
    )
  return (
    <>
      <rect x="85" y="3" width="73" height="50" rx="3" fill="#d6d4eb" />
      <path d="M12 45 Q56 49 76 44 C105 36 91 9 122 10 Q145 10 158 27" fill="none" stroke={blue} strokeWidth="3" />
      {label(45, 70, 'Day', ink, 13)}
      {label(121, 70, 'Night', ink, 13)}
    </>
  )
}

export function brain(i: number) {
  return (
    <>
      <path d="M77 28 C67 59 99 60 99 71" stroke={i ? '#bfa49d' : rose} strokeWidth="15" fill="none" />
      <path
        d="M19 35 C10 -3 139 -15 152 41 Q150 67 99 49 Q61 70 45 42 Q24 49 19 35Z"
        stroke="#916867"
        fill="#f1d6d6"
        strokeWidth="2"
      />
      {i === 1 && <ellipse cx="74" cy="44" rx="25" ry="10" fill={blue} />}
      {i === 2 && <path d="M131 18 Q168 55 124 52Z" fill={teal} />}
      {label(28, 71, 'Front', ink, 13)}
    </>
  )
}

export function muscle(i: number) {
  if (!i)
    return (
      <>
        <path d="M9 17 H74 V56 Q84 72 94 56 V17 H161" stroke={teal} strokeWidth="6" fill="none" />
        <path d="M28 8 H84 V53 l-5 -8 m5 8 l5 -8" stroke={rose} strokeWidth="3" fill="none" />
      </>
    )
  return (
    <>
      <rect x="10" y="5" width="150" height="19" fill="#a6cec3" rx="9" />
      {label(85, 19, 'Ca²⁺ store', ink, 14)}
      {series(5, (n) => dot(21 + n * 32, i === 1 ? 56 : 34, 5, blue))}
      <path
        d={i === 1 ? 'M85 25 V63 l-6 -7 m6 7 l6 -7' : 'M85 63 V26 l-6 7 m6 -7 l6 7'}
        fill="none"
        stroke={ink}
        strokeWidth="2.4"
      />
    </>
  )
}

export function vision(i: number) {
  if (i === 2)
    return (
      <>
        <path d="M12 13 Q85 45 158 13 M13 66 H157" fill="none" stroke={teal} strokeWidth="8" />
        {dot(73, 40, 5, rose)}
        {dot(96, 50, 5, rose)}
        {label(85, 13, 'Glutamate ↓', ink, 13)}
      </>
    )
  return (
    <>
      <path d="M8 38 H162" stroke="#93b9b7" strokeWidth="16" />
      <rect x="58" y="22" width="54" height="32" rx="6" fill={teal} />
      {!i ? (
        <>
          <path d="M85 21 V55" stroke="white" strokeWidth="15" />
          <path d="M85 14 V66 l-6 -8 m6 8 l6 -8" fill="none" stroke={blue} strokeWidth="3" />
        </>
      ) : (
        <path d="M74 30 l22 16 M96 30 l-22 16" stroke="white" strokeWidth="3" />
      )}
      {label(30, 21, 'Na⁺', ink, 15)}
    </>
  )
}

export function balance(i: number) {
  if (!i) return <path d="M107 19 A29 29 0 1 1 85 9 l-8 -6 m8 6 l-8 6" fill="none" stroke={blue} strokeWidth="4" />
  return i === 1 ? (
    arrow(19, 38, 151, teal)
  ) : (
    <path d="M85 69 V7 l-7 9 m7 -9 l7 9" fill="none" stroke={teal} strokeWidth="4" />
  )
}
