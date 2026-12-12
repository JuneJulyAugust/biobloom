import { arrow, blue, dot, ink, label, leukocyte, rose, series, teal } from './mechanisms/drawing'

import * as cells from './concept-cells'
import * as organisms from './concept-organisms'
import * as physiology from './concept-physiology'

const purple = '#725596'
const honey = '#e39936'
const mint = '#d6eee6'
const ice = '#dbeaf9'

function cell(x: number, y: number, radius: number, fill = mint) {
  return <circle cx={x} cy={y} r={radius} fill={fill} stroke={teal} strokeWidth="1.5" />
}

function interferon(i: number) {
  if (i === 1)
    return (
      <>
        {arrow(16, 38, 154, purple)}
        {series(5, (n) => (
          <path d={`M${30 + n * 27} ${n % 2 ? 48 : 13} l-9 15 h18 Z`} fill={purple} />
        ))}
      </>
    )
  return (
    <>
      {cell(85, 38, 34, i ? mint : '#fae1de')}
      {dot(85, 38, 14, i ? teal : '#cf888b')}
      {i ? (
        <>
          <path d="M44 30 l9 8 -9 8" fill="none" stroke={teal} strokeWidth="4" />
          <path d="M36 32 l10 6 -10 6 Z" fill={purple} />
          <path d="M75 41 q5 -12 10 -4 t10 -4" fill="none" stroke="white" strokeWidth="2.5" />
        </>
      ) : (
        series(4, (n) => (
          <g transform={`rotate(${90 * n + 35} 85 38)`}>
            <path d="M85 7 v16 M77 15 h16 M80 10 l10 10 M80 20 l10 -10" stroke={rose} strokeWidth="2" />
            {dot(85, 15, 5, rose)}
          </g>
        ))
      )}
    </>
  )
}

function antibody(x: number, y: number, scale = 1, arms = purple, stem = blue) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeWidth="7" strokeLinecap="round">
      <path d="M0 27 V0 L-13 -15 M0 0 L13 -15" stroke={stem} />
      <path d="M-13 -15 l-8 -9 M13 -15 l8 -9" stroke={arms} />
    </g>
  )
}

function complement(i: number) {
  if (i === 2)
    return (
      <>
        <path d="M14 39 H156" stroke="#c6e0d5" strokeWidth="56" strokeLinecap="round" />
        {dot(85, 39, 25, '#fbfffc')}
        {series(16, (n) =>
          dot(
            85 + Math.sin((n * Math.PI) / 8) * 24,
            39 + Math.cos((n * Math.PI) / 8) * 24,
            5.2,
            n < 3 ? purple : teal
          )
        )}
        {dot(78, 34, 4, blue)}
        {dot(92, 44, 4, blue)}
      </>
    )
  if (i === 1)
    return (
      <>
        {series(4, (n) => series(4 - n, (k) => dot(19 + n * 16, 38 + (k - (3 - n) / 2) * 13, 3.5, purple)))}
        {arrow(100, 38, 76, teal)}
        <g transform="translate(71 11) scale(.72)">{leukocyte(0)}</g>
      </>
    )
  return (
    <>
      <rect x="44" y="22" width="82" height="37" rx="18" fill="#f6d9ac" stroke="#905c23" strokeWidth="2" />
      {series(4, (n) => (
        <g transform={`translate(${56 + n * 19} 0)`}>
          <path
            d="M0 24 v-9 l-6 -6 h12 l-6 6 M0 57 v7 l-6 6 h12 l-6 -6"
            fill={teal}
            stroke={teal}
            strokeWidth="2"
          />
        </g>
      ))}
    </>
  )
}

function inflammation(i: number) {
  if (i === 1)
    return (
      <>
        <path d="M18 38 Q60 31 123 39" fill="none" stroke="#a5d3c3" strokeWidth="24" strokeLinecap="round" />
        <ellipse cx="133" cy="39" rx="19" ry="27" fill="#79afa2" stroke={teal} strokeWidth="2" />
        {dot(24, 38, 5, purple)}
        {dot(52, 36, 5, purple)}
        {arrow(69, 36, 111, ink)}
      </>
    )
  return (
    <>
      <path d="M7 39 H163" stroke="#f6d5d0" strokeWidth="43" />
      <path d="M7 17 H69 M101 17 H163 M7 61 H163" stroke={rose} strokeWidth="3" />
      {series(3, (n) => (
        <ellipse cx={32 + n * 55} cy="42" rx="13" ry="7" fill="#c9615d" />
      ))}
      {i === 0 ? (
        <>
          <g transform="translate(44 0) scale(.48)">{leukocyte(0)}</g>
          <path d="M114 37 V6 l-6 7 m6 -7 l6 7" fill="none" stroke={teal} strokeWidth="3" />
        </>
      ) : (
        series(7, (n) => (
          <g>
            {dot(55 + 10 * n, 16 + 5 * Math.sin(n), 7, honey)}
            <path d={`M${50 + n * 9} 6 l24 23 m-24 0 l24 -23`} stroke={rose} strokeWidth="1.6" />
          </g>
        ))
      )}
    </>
  )
}

function curve(i: number) {
  return (
    <>
      <path d="M23 6 V62 H154" fill="none" stroke={i < 2 ? '#a0aea9' : ink} strokeWidth="2" />
      {i === 0 && <path d="M23 62 H154 l-8 -5 m8 5 l-8 5" fill="none" stroke={teal} strokeWidth="3" />}
      {i === 1 && <path d="M23 62 V6 l-5 8 m5 -8 l5 8" fill="none" stroke={teal} strokeWidth="3" />}
      <path
        d="M23 62 C69 62 53 10 147 9"
        fill="none"
        stroke={i < 2 ? blue : '#758b94'}
        strokeDasharray={i < 2 ? undefined : '5 4'}
        strokeWidth="2.6"
      />
      {i >= 2 && (
        <>
          <path d="M68 8 V62" stroke={ink} strokeDasharray="2 3" strokeWidth="1.5" />
          <path
            d={i === 2 ? 'M23 62 C44 62 54 58 68 50 S106 12 147 10' : 'M23 62 C44 62 36 33 68 20 S116 9 147 8'}
            fill="none"
            stroke={i === 2 ? rose : teal}
            strokeWidth="3.5"
          />
          {dot(68, i === 2 ? 50 : 20, 4.4, i === 2 ? rose : teal)}
        </>
      )}
    </>
  )
}

function exchange(i: number) {
  return (
    <>
      <path d="M14 19 H156" stroke={ice} strokeWidth="23" strokeLinecap="round" />
      <path d="M14 57 H156" stroke="#f6d5d0" strokeWidth="23" strokeLinecap="round" />
      {arrow(20, 19, 150, blue)}
      {i === 2
        ? series(5, (n) => (
            <path d={`M${29 + 28 * n} 35 v32 l-5 -6 m5 6 l5 -6`} stroke={rose} strokeWidth="2.4" fill="none" />
          ))
        : arrow(i ? 20 : 150, 57, i ? 150 : 20, rose)}
    </>
  )
}

function heartValve(i: number) {
  return (
    <>
      <rect x="4" y="15" width="162" height="46" rx="17" fill="#fbe1dc" stroke={rose} strokeWidth="2" />
      {series(2, (n) => (
        <g transform={`translate(${58 + n * 54} 0)`}>
          <path
            d={i === n * 2 ? 'M0 15 l16 9 M0 61 l16 -9' : 'M0 15 l7 23 -7 23'}
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
        </g>
      ))}
      {label(28, 43, 'LA', ink, 14)}
      {label(87, 43, 'LV', ink, 14)}
      {label(141, 43, 'Ao', ink, 14)}
      {i !== 1 && arrow(i ? 100 : 42, 38, i ? 126 : 71, rose)}
    </>
  )
}

function sarcomere(i: number) {
  if (i === 2)
    return (
      <>
        {series(10, (n) => dot(22 + n * 14, 17, 7, teal))}
        <path
          d="M26 64 H150 M88 64 l-13 -24 q-3 -9 11 -6"
          stroke={blue}
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
        />
        {dot(92, 34, 6, honey)}
        {label(122, 40, 'ATP', ink, 14)}
      </>
    )
  const x = i ? 31 : 8
  return (
    <>
      {series(2, (n) => (
        <g transform={n ? 'translate(170 0) scale(-1 1)' : ''}>
          <path d={`M${x} 6 v64`} stroke={rose} strokeWidth="5" />
          <path d={`M${x} 26 h51 M${x} 50 h51`} stroke={teal} strokeWidth="4" />
        </g>
      ))}
      <path d="M42 38 H128" stroke={blue} strokeWidth="7" />
      <path d="M42 14 v-6 h86 v6" fill="none" stroke={blue} strokeWidth="2" />
      {i === 1 && (
        <>
          {arrow(4, 38, 25, rose)}
          {arrow(166, 38, 145, rose)}
        </>
      )}
    </>
  )
}

function chromosomes(i: number) {
  return (
    <>
      {i < 2 && (
        <>
          {arrow(46, 38, 12, ink)}
          {arrow(124, 38, 158, ink)}
        </>
      )}
      {series(2, (n) => (
        <g transform={`translate(${63 + 44 * n} 38)`}>
          <path
            d={i === 1 ? 'M0 -26 Q-12 0 0 26' : 'M-10 -26 L10 26 M10 -26 L-10 26'}
            stroke={i !== 1 && n ? blue : rose}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          {dot(i === 1 ? -6 : 0, 0, 4.5, ink)}
          {i === 2 && (
            <path
              d={n ? 'M-5 13 l-5 13' : 'M5 13 l5 13'}
              stroke={n ? rose : blue}
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </>
  )
}

function transport(i: number) {
  return (
    <>
      {series(2, (n) => (
        <g transform={n ? 'translate(170 0) scale(-1 1)' : ''}>
          {series(5, (k) => (
            <g>
              <path d={`M${65} ${10 + 14 * k} h15 m0 4 h-15`} stroke="#c69c6b" strokeWidth="2" />
              {dot(65, 12 + 14 * k, 5, blue)}
            </g>
          ))}
        </g>
      ))}
      {i > 0 && (
        <path
          d="M61 29 Q86 20 109 29 M61 51 Q86 60 109 51"
          stroke={teal}
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {series(6, (n) => dot(14 + 18 * (n % 2), 13 + Math.floor(n / 2) * 23, 5, purple))}
      {dot(145, 15, 5, purple)}
      {arrow(43, 36, 131, purple)}
      {i === 2 && (
        <>
          {arrow(43, 44, 131, '#ad5a14')}
          {dot(14, 69, 5, honey)}
          {series(4, (n) => dot(126 + 11 * n, 63, 5, honey))}
        </>
      )}
    </>
  )
}

function wall(i: number) {
  return (
    <>
      {series(3, (n) => (
        <g transform={`translate(${10 + n * 50} 13)`}>
          <rect width="50" height="50" rx={i === 1 ? 12 : 5} fill={mint} stroke={teal} strokeWidth="2" />
          {i === 1 && (
            <path
              d="M0 15 Q0 0 15 0 M50 15 Q50 0 35 0 M0 35 Q0 50 15 50 M50 35 Q50 50 35 50"
              stroke={teal}
              strokeWidth="7"
              fill="none"
            />
          )}
          {i === 2 && (
            <rect x="8" y="8" width="34" height="34" rx="6" fill="white" stroke="#aa743b" strokeWidth="12" />
          )}
        </g>
      ))}
    </>
  )
}

function cargo(i: number) {
  return (
    <>
      {i === 0 &&
        series(3, (n) => (
          <g transform={`translate(0 ${n * 19})`}>
            <path
              d="M25 20 q33 -20 64 -4 t56 0"
              fill="none"
              stroke="#83aec1"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {series(6, (k) => dot(33 + k * 9, 5 + (k - 2) ** 2 * 0.7, 3, purple))}
          </g>
        ))}
      {i === 1 && (
        <>
          {series(4, (n) => (
            <path
              d={`M35 ${9 + 13 * n} q46 22 87 0`}
              stroke="#c48369"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
            />
          ))}
          {cell(141, 26, 10)}
          {cell(23, 49, 9)}
        </>
      )}
      {i === 2 && <path d="M10 51 H71 C38 -8 132 -8 99 51 H160" stroke={teal} strokeWidth="5" fill="none" />}
      {dot([73, 90, 85][i]!, [32, 32, 33][i]!, 5, rose)}
      {i === 2 && <path d="M85 45 V70 l-6 -7 m6 7 l6 -7" stroke={rose} strokeWidth="2" fill="none" />}
    </>
  )
}

function carbon(i: number) {
  return (
    <>
      {i === 0 ? (
        <>
          {cell(85, 38, 34)}
          {label(85, 43, 'C₃', teal, 19)}
        </>
      ) : (
        <>
          {i === 1 ? (
            <>
              {cell(39, 38, 32)}
              {cell(131, 38, 32)}
            </>
          ) : (
            <rect x="4" y="6" width="162" height="64" rx="32" fill={mint} stroke={teal} strokeWidth="2" />
          )}
          {label(39, 44, i === 1 ? 'C₄' : 'Night', ink, 16)}
          {arrow(64, 38, 106, teal)}
          {label(130, 44, i === 1 ? 'CO₂' : 'Day', ink, 16)}
        </>
      )}
    </>
  )
}

function inheritance(i: number) {
  if (i === 0)
    return (
      <>
        {cell(40, 38, 22)}
        {label(40, 44, 'A', ink, 18)}
        {cell(130, 38, 22, ice)}
        {label(130, 44, 'a', ink, 18)}
      </>
    )
  return (
    <>
      {['AA', 'Aa', 'Aa', 'aa'].map((alleles, n) => (
        <g key={n} transform={`translate(${23 + n * 41} 38)`}>
          {cell(0, 0, 18, n === 0 ? mint : n === 3 ? '#fce3d9' : ice)}
          {label(0, 5, alleles, ink, 15)}
          {i === 2 && n === 3 && <path d="M-16 16 L16 -16" stroke={rose} strokeWidth="3.5" />}
        </g>
      ))}
    </>
  )
}

function cellLayer(i: number) {
  if (i === 3)
    return (
      <>
        {series(5, (n) => (
          <path d={`M6 ${14 + n * 11} q35 -17 76 0 t82 0`} fill="none" stroke="#da9d89" strokeWidth="4" />
        ))}
        {cell(45, 25, 9)}
        {cell(124, 49, 9)}
      </>
    )
  return (
    <>
      <path d="M9 65 H161" stroke={purple} strokeWidth="3" />
      {series(i === 1 ? 3 : 1, (k) =>
        series(4, (n) => (
          <g transform={`translate(${11 + 37 * n} ${46 - k * 18})`}>
            <rect y={i === 2 ? -20 : 0} width="36" height={i === 2 ? 38 : 18} fill={mint} stroke={teal} rx="4" />
            <ellipse cx="18" cy="9" rx="7" ry="4" fill={purple} />
            {i === 2 &&
              series(6, (j) => (
                <path
                  d={`M${4 + j * 5} -20 ${n < 2 ? 'v-8' : 'q0 -11 6 -18'}`}
                  stroke={teal}
                  strokeWidth="3"
                  fill="none"
                />
              ))}
          </g>
        ))
      )}
    </>
  )
}

function population(mode: 'drift' | 'selection' | 'migration') {
  const sets = { drift: [4, 1], selection: [4, 7], migration: [0, 3] }
  const sample = sets[mode]
  return (
    <>
      {series(2, (i) =>
        series(9, (n) =>
          dot(18 + i * 98 + (n % 3) * 18, 19 + Math.floor(n / 3) * 18, 7, n < sample[i]! ? purple : teal)
        )
      )}
      {arrow(68, 38, 101, ink)}
    </>
  )
}

function pressure(i: number) {
  return (
    <>
      <rect x="7" y="9" width="156" height="28" rx="14" fill="#f9d9d4" stroke={rose} strokeWidth="1.5" />
      {series(5, (n) => dot(28 + n * 28, 23, 4, rose))}
      {i === 2 ? (
        <>
          <path d="M23 59 Q85 73 140 54" stroke="#97c8b3" strokeWidth="17" fill="none" strokeLinecap="round" />
          {arrow(51, 63, 111, ink)}
        </>
      ) : (
        <path
          d={i === 0 ? 'M85 33 v35 l-6 -8 m6 8 l6 -8' : 'M85 68 v-35 l-6 8 m6 -8 l6 8'}
          stroke={blue}
          strokeWidth="3.5"
          fill="none"
        />
      )}
    </>
  )
}

function bilayerDetail(i: number) {
  return (
    <>
      {series(10, (n) => {
        const x = 17 + 15 * n
        return (
          <g>
            <path
              d={`M${x - 3} 16 v${i === 2 ? 44 : 20} M${x + 3} 16 v${i === 2 ? 44 : 20} ${i === 2 ? '' : `M${x - 3} 60 V40 M${x + 3} 60 V40`}`}
              stroke={i === 0 ? '#b9bcb6' : '#a86d25'}
              strokeWidth="3"
            />
            {dot(x, 15, 6, i === 1 ? '#a3bbc9' : blue)}
            {dot(x, 61, 6, i === 1 ? '#a3bbc9' : blue)}
          </g>
        )
      })}
    </>
  )
}

function energy(i: number) {
  return (
    <>
      <path d="M6 37 H164" stroke="#c8dfd8" strokeWidth="15" />
      {series(3, (n) => (
        <g>
          <rect x={14 + n * 33} y="24" width="26" height="28" rx="7" fill={i === 2 ? '#798d8b' : blue} />
          {label(27 + 33 * n, 43, ['I', 'III', 'IV'][n]!, 'white', 13)}
          {i === 1 && <path d={`M${22 + n * 33} 21 l5 -12 5 12`} fill={rose} />}
        </g>
      ))}
      <path d="M143 23 V52" stroke={teal} strokeWidth="13" />
      <ellipse cx="143" cy="55" rx="17" ry="11" fill={teal} />
      {i === 0 ? (
        <>
          {arrow(17, 15, 106, ink)}
          {label(126, 18, 'O₂')}
          {label(57, 70, 'electrons', ink, 13)}
        </>
      ) : (
        <>
          {label(133, 16, 'H⁺', rose)}
          {series(4, (n) => dot(11 + n * 32, 9, 3.5, rose))}
          {i === 2 && (
            <>
              <path d="M143 25 V57 l-5 -7 m5 7 l5 -7" stroke="white" fill="none" strokeWidth="2.5" />
              {label(88, 69, 'ATP', teal)}
            </>
          )}
        </>
      )}
    </>
  )
}

function solute(i: number) {
  const x = i === 2 ? 59 : 85
  return (
    <>
      <rect x="9" y="8" width="152" height="60" rx="11" fill="#d6e9f3" stroke={blue} strokeWidth="2" />
      <path d={`M${x} 8 v60`} stroke={teal} strokeWidth="4" strokeDasharray="6 3" />
      {dot(24, 23, 5, purple)}
      {dot(40, 52, 5, purple)}
      {series(6, (n) => dot(103 + (n % 3) * 20, 22 + Math.floor(n / 3) * 32, 5, purple))}
      {i === 1 && (
        <>
          {label(44, 42, 'H₂O', blue, 14)}
          {arrow(64, 37, 134, blue)}
        </>
      )}
    </>
  )
}

function transportRoute(i: number) {
  return (
    <>
      <path d="M20 3 V73" stroke="#f1c0b6" strokeWidth="22" />
      <path d="M93 3 V73" stroke="#b9dbef" strokeWidth="30" />
      {label(20, 68, 'B', rose, 13)}
      {label(93, 68, 'T', blue, 13)}
      {i === 3 ? (
        <>
          {arrow(94, 30, 152, teal)}
          {label(135, 54, 'Urine', teal, 14)}
        </>
      ) : (
        <>
          {i === 0 && <path d="M12 19 q24 -16 19 3 t-15 3 t5 -14" fill="none" stroke={rose} strokeWidth="3" />}
          {i === 1 ? arrow(90, 32, 24, teal) : arrow(33, i ? 44 : 20, 88, teal)}
        </>
      )}
    </>
  )
}

function synapse(i: number) {
  return (
    <>
      <path d="M12 4 H158 V15 Q139 35 85 34 T12 15Z" fill="#c7dbed" stroke={blue} strokeWidth="2" />
      <path d="M10 66 H160" stroke={teal} strokeWidth="11" />
      {series(3, (n) => (
        <path d={`M${54 + n * 31} 66 v-13 l-6 -6 m6 6 l6 -6`} fill="none" stroke={purple} strokeWidth="4" />
      ))}
      {i === 0 ? (
        <>
          {label(28, 45, 'Ca²⁺', ink, 13)}
          <path d="M53 43 V12 l-6 8 m6 -8 l6 8" stroke={rose} strokeWidth="3" fill="none" />
          {cell(85, 17, 11)}
        </>
      ) : (
        series(3, (n) => dot(54 + n * 31, i === 1 ? 33 + n * 4 : 48, 4.5, rose))
      )}
    </>
  )
}

function flower(i: number) {
  return (
    <>
      {series(4, (n) => (
        <circle
          cx="85"
          cy="38"
          r={34 - n * 9}
          stroke="#557e70"
          fill={i === n ? ['#47946b', '#dc8199', '#e8af50', purple][n] : '#f8faf4'}
          strokeWidth="1.5"
        />
      ))}
      {label(23, 43, 'Outer', ink, 13)}
      {label(146, 43, 'Inner', ink, 13)}
      <path d="M120 38 H90 l5 -4 m-5 4 l5 4" stroke={ink} fill="none" strokeWidth="1.5" />
    </>
  )
}

function impulse(i: number) {
  return (
    <>
      <path d="M8 40 H160" stroke="#b6cfc6" strokeWidth="14" />
      <rect x="67" y="18" width="36" height="42" rx="8" fill={purple} />
      {i === 0 ? (
        <>
          {label(36, 24, '3 Na⁺', ink, 14)}
          {label(135, 65, '2 K⁺', ink, 14)}
          <path
            d="M77 51 V25 l-5 6 m5 -6 l5 6 M93 25 V51 l-5 -6 m5 6 l5 -6"
            stroke="white"
            strokeWidth="2"
            fill="none"
          />
        </>
      ) : (
        <>
          {label(85, 13, 'K⁺', ink, 14)}
          <path d="M85 53 V25 l-6 7 m6 -7 l6 7" fill="none" stroke="white" strokeWidth="2" />
          {i === 2 && (
            <>
              <rect x="30" y="24" width="26" height="30" rx="5" fill={ice} stroke={blue} />
              <path d="M43 18 V59 l-5 -6 m5 6 l5 -6" stroke={blue} fill="none" strokeWidth="3" />
              {label(27, 16, 'Na⁺', blue, 14)}
            </>
          )}
        </>
      )}
    </>
  )
}

function neurons(ganglion: number, endocrine: boolean) {
  return (
    <>
      {dot(20, 39, 11, blue)}
      <path d={`M20 39 H${ganglion || 141}`} stroke={blue} strokeWidth="4" />
      {ganglion > 0 && (
        <>
          <path
            d={`M${ganglion} 39 H143`}
            stroke={endocrine ? rose : teal}
            strokeDasharray={endocrine ? '4 6' : undefined}
            strokeWidth="4"
          />
          {dot(ganglion, 39, 10, honey)}
        </>
      )}
      <path d="M141 15 Q123 38 141 61 Q169 44 141 15" fill="#ecb0a8" stroke={rose} strokeWidth="2" />
    </>
  )
}

function sugar(i: number) {
  return (
    <>
      <path d="M10 7 V61 H159" stroke={ink} fill="none" strokeWidth="1.8" />
      <path d="M10 36 H159" stroke="#718281" strokeDasharray="5 4" strokeWidth="1.6" />
      <path
        d={
          [
            'M10 36 C41 37 30 5 68 9 S89 39 159 36',
            'M10 36 C35 37 42 57 71 53 S107 37 159 36',
            'M10 36 C52 37 46 13 85 14 S125 8 159 8',
          ][i]
        }
        stroke={i === 2 ? rose : blue}
        strokeWidth="3"
        fill="none"
      />
      {label(120, 74, 'Time →', ink, 13)}
    </>
  )
}

function chromosomeCopies(i: number) {
  if (i === 2)
    return series(2, (n) =>
      series(3, (j) => (
        <g>
          {cell(24 + 25 * j, 24 + 28 * n, 13, '#f2d5de')}
          {cell(103 + 25 * j, 24 + 28 * n, 13, ice)}
        </g>
      ))
    )
  return (
    <>
      {series(2, (n) => {
        const x = 52 + 66 * n
        if (i === 1 && n === 1) return dot(x, 38, 13, blue)
        return (
          <path
            d={`M${x - 12} 13 l24 50 M${x + 12} 13 l-24 50`}
            stroke={n ? blue : rose}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
        )
      })}
    </>
  )
}

function adrenalAxis(i: number) {
  if (i === 3) return neurons(74, true)
  return (
    <>
      {series(3, (n) => (
        <g>
          <rect x={3 + n * 57} y="5" width="50" height="29" rx="6" fill={i === n ? teal : '#fff'} stroke={teal} />
          {label(28 + n * 57, 24, ['Brain', 'Pit.', 'Cortex'][n]!, i === n ? 'white' : ink, 13)}
        </g>
      ))}
      {i === 2 ? (
        <path d="M142 34 V60 H28 V41 M85 60 V41 M19 41 h18 M76 41 h18" fill="none" stroke={rose} strokeWidth="3" />
      ) : (
        <g transform={`translate(${i * 57} 0)`}>
          <path d="M28 34 V55 H85 V40 l-6 7 m6 -7 l6 7" fill="none" stroke={teal} strokeWidth="3" />
        </g>
      )}
    </>
  )
}

function expression(i: number) {
  return (
    <>
      {i === 0 && (
        <>
          <path d="M10 12 H160 M10 28 H160" stroke={blue} strokeWidth="4" />
          {series(12, (n) => (
            <path d={`M${14 + 13 * n} 14 V26`} stroke={blue} strokeWidth="3" />
          ))}
        </>
      )}
      {i < 2 && <path d="M14 54 q18 -12 36 0 t36 0 t36 0 t36 0" stroke={purple} strokeWidth="5" fill="none" />}
      {i === 1 && (
        <>
          <ellipse cx="80" cy="46" rx="24" ry="13" fill={teal} />
          <ellipse cx="80" cy="63" rx="22" ry="7" fill={teal} />
          {series(6, (n) => dot(80 + n * 9, 34 - 19 * Math.sin(n * 0.46), 5, honey))}
        </>
      )}
      {i === 2 && (
        <>
          <path d="M107 24 C113 4 42 -4 38 29 S68 78 92 66 Q128 55 107 41 L86 42 V24Z" fill={teal} />
          <rect x="95" y="26" width="19" height="14" rx="2" fill={honey} />
          {arrow(151, 33, 122, ink)}
        </>
      )}
    </>
  )
}

function bloodRoute(start: string, end: string, oxygenated: boolean, exchangeAtLungs = false) {
  return (
    <>
      <path d="M6 40 H164" stroke={oxygenated ? '#f4cec9' : '#c9ddf2'} strokeWidth="19" />
      {exchangeAtLungs && <path d="M85 40 H164" stroke="#f4cec9" strokeWidth="19" />}
      {series(4, (n) => (
        <ellipse
          cx={18 + n * 45}
          cy="40"
          rx="9"
          ry="5"
          fill={oxygenated || (exchangeAtLungs && n >= 2) ? rose : blue}
        />
      ))}
      {arrow(42, 61, 128, ink)}
      {label(6, 19, start, ink, 14, 'start')}
      {label(164, 19, end, ink, 14, 'end')}
    </>
  )
}

function kidneyControl(i: number) {
  if (i === 0)
    return (
      <>
        <path d="M6 17 H164" stroke="#b9dbef" strokeWidth="26" />
        <path d="M6 59 H164" stroke="#f1c0b6" strokeWidth="26" />
        {label(46, 19, 'Na⁺', blue)}
        {label(122, 65, 'K⁺', rose)}
        <path
          d="M46 24 V61 l-6 -7 m6 7 l6 -7 M122 48 V15 l-6 7 m6 -7 l6 7"
          fill="none"
          stroke={ink}
          strokeWidth="2.6"
        />
      </>
    )
  return (
    <>
      <path d="M7 38 H163" stroke="#f6d5d0" strokeWidth="32" />
      {series(3, (n) => (
        <ellipse cx={32 + n * 55} cy="38" rx="13" ry="7" fill="#c9615d" />
      ))}
      {i === 1 ? (
        <path
          d="M85 20 V4 l-6 7 m6 -7 l6 7 M85 56 V72 l-6 -7 m6 7 l6 -7"
          stroke={blue}
          strokeWidth="3"
          fill="none"
        />
      ) : (
        <>
          {label(85, 16, 'Renin ↓', ink, 15)}
          {series(2, (n) => dot(59 + n * 51, 29, 4, purple))}
        </>
      )}
    </>
  )
}

function sugarFlow(i: number) {
  return (
    <>
      <rect x="54" y="2" width="62" height="72" rx="7" fill="#c6e1cc" stroke={teal} strokeWidth="2" />
      {series(5, (n) => dot(68 + 16 * (n % 3), 15 + 42 * Math.floor(n / 3), 5, '#955811'))}
      {i === 1 ? (
        <>
          <path d="M12 2 V74" stroke="#bbddef" strokeWidth="20" />
          {label(31, 22, 'H₂O', blue, 14)}
          {arrow(13, 37, 81, blue)}
          {label(138, 43, 'P ↑', teal, 16)}
        </>
      ) : i === 0 ? (
        <>
          <path d="M7 51 Q4 12 44 14 Q43 51 7 51Z" fill={teal} />
          {arrow(25, 36, 78, ink)}
        </>
      ) : (
        <>
          <path d="M130 30 Q147 -8 162 30 L146 69 Z" fill="#e59e48" />
          {arrow(97, 37, 148, ink)}
        </>
      )}
    </>
  )
}

function song(i: number) {
  const bird = (x: number, y: number, size: number) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-33 4 l18 2 Q-9 -12 4 -13 Q23 -24 25 0 Q19 17 -4 16Z" fill={blue} />
      <path d="M24 -8 l16 4 -16 4" fill="#be721f" />
      {dot(17, -9, 2.7, 'white')}
    </g>
  )
  return (
    <>
      {i === 0 && dot(26, 22, 15, honey)}
      {bird(i === 0 ? 88 : 37, 43, 1)}
      <path
        d={i === 0 ? 'M136 32 q8 7 0 14 M145 24 q16 15 0 30' : 'M83 32 q8 7 0 14 M92 24 q16 15 0 30'}
        fill="none"
        stroke={teal}
        strokeWidth="3"
      />
      {i > 0 && (
        <g transform="translate(169 0) scale(-1 1)">{bird(33, i === 1 ? 49 : 43, i === 1 ? 0.6 : 0.91)}</g>
      )}
    </>
  )
}

function ecology(i: number) {
  if (i === 2)
    return (
      <>
        {dot(24, 38, 16, honey)}
        {arrow(46, 38, 67, ink)}
        <path d="M72 57 Q67 12 106 15 Q106 57 72 57Z" fill={teal} />
        {arrow(110, 38, 127, ink)}
        {series(3, (n) => dot(133 + 12 * n, 38 + 4 * (n % 2), 7, purple))}
      </>
    )
  return series(3, (k) => series(4, (n) => dot(30 + 36 * n, 15 + 23 * k, 9, i ? [teal, blue, rose][k]! : teal)))
}

function community(i: number) {
  if (i === 0)
    return (
      <>
        <rect
          x="11"
          y="11"
          width="148"
          height="55"
          rx="20"
          stroke={ink}
          strokeDasharray="4 3"
          fill="none"
          strokeWidth="2"
        />
        <rect x="29" y="20" width="61" height="37" rx="16" fill={teal} />
      </>
    )
  if (i === 1)
    return (
      <>
        {label(45, 23, 'Predator', ink, 14)}
        {label(133, 23, 'Prey', ink, 14)}
        {dot(45, 50, 17, teal)}
        {dot(133, 50, 17, rose)}
        {label(45, 57, '+', 'white', 22)}
        {label(133, 57, '−', 'white', 22)}
      </>
    )
  return series(2, (k) =>
    series(8, (n) =>
      dot(18 + 91 * k + 16 * (n % 4), 27 + 22 * Math.floor(n / 4), 7, n < (k ? 7 : 4) ? teal : purple)
    )
  )
}

function carbonCount(i: number) {
  const carbons = (x: number, n: number, color: string) => series(n, (j) => dot(x + 12 * j, 38, 6, color))
  return (
    <>
      {carbons(i ? 26 : 6, i ? 3 : 6, teal)}
      {arrow(78, 38, 107, ink)}
      {i === 0 ? (
        <>
          {carbons(120, 3, blue)}
          <g transform="translate(0 -18)">{carbons(120, 3, blue)}</g>
        </>
      ) : (
        carbons(120, i === 1 ? 3 : 2, blue)
      )}
      {i === 2 && (
        <>
          {dot(151, 23, 6, rose)}
          {label(145, 13, 'CO₂', rose, 13)}
        </>
      )}
      {label(85, 68, ['6 → 3 + 3', '3 → 3', '3 → 2 + 1'][i]!, ink, 15)}
    </>
  )
}

function lightReaction(i: number) {
  if (i === 0)
    return (
      <>
        <path d="M4 39 H166" stroke="#96cfbb" strokeWidth="18" />
        <rect x="55" y="21" width="60" height="36" rx="9" fill={teal} />
        {label(85, 44, 'PSII', 'white', 15)}
        {label(25, 68, 'H₂O', ink, 15)}
        {label(136, 68, 'O₂', blue, 15)}
        <path
          d="M44 62 L59 51 M110 51 L122 62 M34 4 l9 9 3 -8 9 9 3 -8 13 13"
          stroke="#a86b14"
          strokeWidth="3"
          fill="none"
        />
      </>
    )
  if (i === 1)
    return (
      <>
        {label(52, 24, 'ATP', teal, 16)}
        {label(52, 57, 'NADPH', blue, 16)}
        {arrow(95, 18, 143, teal)}
        {arrow(95, 52, 143, blue)}
      </>
    )
  return (
    <>
      <path d="M103 24 A24 24 0 1 1 85 14 l-7 -6 m7 6 l-7 6" fill="none" stroke={teal} strokeWidth="3" />
      {label(32, 19, 'CO₂', ink, 15)}
      {arrow(23, 32, 63, blue)}
      {arrow(105, 45, 134, teal)}
      {series(3, (n) => dot(143, 32 + n * 13, 6, teal))}
    </>
  )
}

function sketch(id: string, i: number) {
  switch (id) {
    case 'behavior-proximate-ultimate':
      return i === 2 ? organisms.flock() : song(i === 0 ? 0 : 2)
    case 'animal-navigation':
      return organisms.direction(i)
    case 'behavior-learning':
      return i === 0 ? (
        <>
          <path
            d="M120 36 Q75 -9 34 32 L12 14 V61 L34 43 Q75 85 120 36Z"
            fill="#b1c6c3"
            stroke={teal}
            strokeWidth="2"
          />
          <path d="M46 50 Q74 74 108 46" fill={rose} />
          {dot(103, 33, 3, ink)}
          {arrow(158, 40, 125, ink)}
        </>
      ) : i === 1 ? (
        song(1)
      ) : (
        organisms.direction(2)
      )
    case 'sexual-selection':
      return organisms.display(i)
    case 'kin-selection':
      return organisms.kin(i)
    case 'optimal-foraging':
      return organisms.foraging(i)
    case 'macro-polymers-folding':
      return cells.protein(i)
    case 'protein-charge':
      return cells.charges(i)
    case 'macromolecule-identification':
      return cells.chains(i)
    case 'cell-organelles-cytoskeleton':
      return cells.organelles(i)
    case 'cell-junctions':
      return cells.junction(i)
    case 'electrical-gradients':
      return cells.voltage(i)
    case 'metabolism-enzyme-kinetics':
      return cells.enzyme(i)
    case 'photosynthetic-pigments':
      return cells.spectrum(i)
    case 'plant-water-phloem-transport':
      return cells.sap(i)
    case 'plant-anatomy-meristems':
      return cells.plantGrowth(i)
    case 'plant-alternation-generations':
      return organisms.generations(i)
    case 'gene-interactions':
      return i === 2 ? inheritance(i) : organisms.interactions(i)
    case 'x-linked-inheritance':
      return organisms.sexChromosomes(i)
    case 'genetics-linkage-mapping':
      return organisms.linkage(i)
    case 'genomic-imprinting':
      return organisms.imprint(i)
    case 'maternal-effect':
      return organisms.egg(i)
    case 'molgen-eukaryotic-regulation':
      return organisms.breakdown(i)
    case 'biotech-methods-comparison':
      return organisms.scale(i)
    case 'genomes-evolution-elements':
      return organisms.repeats(i)
    case 'evo-hardy-weinberg':
      return organisms.frequencies(i)
    case 't-cell-recognition':
      return physiology.presentation(i)
    case 'endocrine-calcium-thyroid':
      return physiology.calcium(i)
    case 'thyroid-feedback':
      return physiology.thyroid(i)
    case 'aldosterone-feedback':
      return i === 0 ? (
        <>
          {arrow(20, 45, 65, blue)}
          {label(43, 27, 'Flow ↓', blue, 15)}
          {label(119, 50, 'Renin ↑', ink, 15)}
        </>
      ) : (
        kidneyControl(i === 1 ? 0 : 2)
      )
    case 'osmo-nephron-countercurrent':
      return physiology.tubule(i)
    case 'renal-water-control':
      return i === 1 ? kidneyControl(0) : physiology.waterBalance(i)
    case 'fish-osmoregulation':
      return physiology.fish(i)
    case 'blood-cell-turnover':
      return physiology.redCells(i)
    case 'circ-lymph-lipid-route':
      return physiology.nutrient(i)
    case 'respiratory-acid-base':
      return physiology.ventilation(i)
    case 'animal-form-thermoregulation':
      return physiology.heat(i)
    case 'tissue-pressure':
      return physiology.compression(i)
    case 'nutrition-digestion-compartments':
      return physiology.digest(i)
    case 'synovial-joints':
      return physiology.joint(i)
    case 'circadian-clock':
      return physiology.clock(i)
    case 'brain-localization':
      return physiology.brain(i)
    case 'muscle-excitation':
      return physiology.muscle(i)
    case 'sensory-transduction':
      return physiology.vision(i)
    case 'vestibular-sensing':
      return physiology.balance(i)
    case 'lab-hpa-endocrine-feedback-model':
    case 'endocrine-hpa-feedback':
      return adrenalAxis(i)
    case 'lab-gene-expression-evidence-model':
      return expression(i)
    case 'lab-circulation-routes-model':
      if (i === 0) return bloodRoute('RV', 'Lungs', false)
      if (i === 1) return bloodRoute('Lungs', 'LA', true)
      return bloodRoute('LV', 'Body', true)
    case 'circ-double-circulation':
      if (i === 0) return bloodRoute('Body', 'RA', false)
      if (i === 1) return bloodRoute('RV', 'LA', false, true)
      return bloodRoute('LV', 'Body', true)
    case 'lab-nephron-salt-feedback-model':
      return kidneyControl(i)
    case 'lab-phloem-water-potential-model':
      return sugarFlow(i)
    case 'lab-behavior-explanations-model':
      return song(i)
    case 'lab-ecology-foundations-model':
      return ecology(i)
    case 'lab-community-niches-evidence-model':
      return community(i)
    case 'resp-glycolysis-fermentation':
      return carbonCount(i)
    case 'photo-light-reactions-calvin':
      return lightReaction(i)
    case 'membrane-structure':
      return bilayerDetail(i)
    case 'lab-electron-transport-model':
    case 'resp-electron-transport':
      return energy(i)
    case 'osmosis-cell-volume':
      return solute(i)
    case 'filtration-and-excretion':
      return transportRoute(i)
    case 'synaptic-signals':
      return synapse(i)
    case 'floral-identity':
      return flower(i)
    case 'neuro-action-potential-synapse':
      return impulse(i)
    case 'neuro-brain-autonomic':
      return neurons([0, 52, 112, 74][i]!, i === 3)
    case 'lab-autonomic-organ-responses-model':
      return neurons([0, 80, 74][i]!, i === 2)
    case 'lab-glucose-homeostasis-model':
    case 'endocrine-glucose-homeostasis':
      return sugar(i)
    case 'x-inactivation':
      return chromosomeCopies(i)
    case 'lab-immune-cell-identity-model':
    case 'immune-cell-hierarchy':
      return leukocyte(i)
    case 'interferon-signaling':
      return interferon(i)
    case 'lab-acute-inflammation-model':
    case 'immune-inflammation-route':
      return inflammation(i)
    case 'lab-complement-antibodies-model':
      return i === 0 ? antibody(85, 38) : complement(i === 1 ? 0 : 2)
    case 'complement-activation':
      return complement(i)
    case 'b-cell-response':
      if (i === 0)
        return (
          <>
            {cell(85, 51, 22)}
            {antibody(85, 21, 0.5)}
            {dot(95, 8, 5, honey)}
          </>
        )
      if (i === 1)
        return series(4, (n) => (
          <g>
            {cell(25 + n * 40, 48, 16)}
            {antibody(25 + n * 40, 24, 0.38)}
          </g>
        ))
      return (
        <>
          {cell(38, 43, 23)}
          {antibody(22, 11, 0.31)}
          {antibody(52, 12, 0.31)}
          {cell(128, 43, 17, ice)}
          {antibody(128, 21, 0.42)}
        </>
      )
    case 'immune-complement-antibodies':
      if (i === 2) return series(5, (n) => <g transform={`rotate(${n * 72} 85 38)`}>{antibody(85, 20, 0.52)}</g>)
      return antibody(85, 36, 1.12, i === 0 ? rose : '#a5b5c3', i === 0 ? '#a5b5c3' : blue)
    case 'cardiac-valves':
      return heartValve(i)
    case 'capillary-exchange':
      return pressure(i)
    case 'lab-gas-transfer-gradients-model':
      return i === 0 ? (
        <>
          {series(6, (n) => dot(22 + (n % 2) * 18, 15 + Math.floor(n / 2) * 23, 6, blue))}
          {dot(144, 31, 6, blue)}
          <path d="M85 4 V72" stroke={teal} strokeDasharray="4 4" strokeWidth="3" />
          {arrow(57, 38, 126, blue)}
        </>
      ) : i === 1 ? (
        curve(2)
      ) : (
        exchange(0)
      )
    case 'circ-gas-exchange-bohr':
      return curve(i)
    case 'countercurrent-exchange':
      return exchange(i)
    case 'animal-tissues':
      return cellLayer(i)
    case 'lab-sarcomere-crossbridge-model':
    case 'muscle-sarcomere-crossbridge':
      return sarcomere(i)
    case 'lab-chromosome-linkage-model':
      return chromosomes(i)
    case 'genetics-meiosis-nondisjunction':
      return i === 2 ? (
        <>
          {cell(26, 38, 17)}
          {label(26, 43, 'n', ink, 16)}
          {label(54, 43, '+', ink, 16)}
          {cell(82, 38, 20, ice)}
          {label(82, 43, 'n+1', ink, 14)}
          {arrow(104, 38, 119, teal)}
          {cell(144, 38, 23)}
          {label(144, 43, '2n+1', ink, 14)}
        </>
      ) : (
        chromosomes(i)
      )
    case 'lab-inheritance-denominators-model':
    case 'genetics-mendel-pedigree-epistasis':
      return inheritance(i)
    case 'lab-protein-processing-model':
    case 'cell-secretory-er-golgi':
      return cargo(i)
    case 'membrane-transport-osmosis':
      return transport(i)
    case 'plant-support-cells':
      return wall(i)
    case 'photo-c3-c4-cam':
      return carbon(i)
    case 'lab-population-genetics-model':
      return population((['drift', 'selection', 'migration'] as const)[i]!)
    case 'evo-selection-drift-flow':
      return population((['selection', 'drift', 'migration'] as const)[i]!)
    case 'lab-ecosystem-energy-budgets-model':
      return (
        <>
          <rect x="10" y="23" width="150" height="30" fill="#e6ebe6" rx="5" />
          <rect x="10" y="23" width={[150, 90, 9][i]} height="30" fill={teal} rx="4" />
          {label(85, 16, ['100', '60', '6 in this example'][i]!, ink, 14)}
        </>
      )
  }
}

export function ConceptIllustration({ id, index }: { id: string; index: number }) {
  const drawing = sketch(id, index)
  return drawing ? (
    <svg className="conceptIllustration" viewBox="0 0 170 76" aria-hidden="true">
      {drawing}
    </svg>
  ) : null
}
