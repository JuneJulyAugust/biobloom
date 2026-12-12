import { type Scene, ink, teal, blue, gold, rose, mix, phase, series, label, leukocyte, dot, arrow } from './drawing'

export function Neural({ id, stage, progress }: Scene) {
  const adrenal = id === 'adrenal'
  return (
    <>
      {label(65, 33, 'Spinal cord')}
      <path
        d="M48 53 Q14 82 36 125 Q17 163 52 192 Q95 208 111 167 Q124 131 108 101 Q117 55 80 49Z"
        fill="#c9bada"
        stroke="#836d98"
      />
      <path
        d="M44 86 q11 -11 24 9 14 -20 26 -10 -3 21 -17 30 14 21 11 40 -11 8 -20 -17 -14 20 -22 12 4 -24 15 -36 -17 -12 -17 -28Z"
        fill="#a68bab"
      />
      {!adrenal && (
        <>
          <path d="M80 101 Q162 57 280 68 L372 68" stroke={blue} strokeWidth="4" fill="none" />
          <path d="M369 69 Q404 42 471 60 L492 68 Q441 96 376 78Z" fill="#d88f89" stroke={rose} />
          {series(8, (i) => (
            <path d={`M${390 + i * 10} 61 l-4 17`} stroke="#b8676a" />
          ))}
          {label(418, 41, 'Skeletal muscle')}
          {label(205, 53, 'Somatic motor axon', blue, 13)}
        </>
      )}
      <path d="M78 139 Q140 161 208 153" fill="none" stroke={teal} strokeWidth="4" />
      {dot(215, 153, 13, '#e8b66a')}{' '}
      {label(212, 192, adrenal ? 'Chromaffin cells' : 'Autonomic ganglion', ink, 13)}
      <path
        d="M228 153 Q310 133 376 155"
        fill="none"
        stroke={adrenal ? rose : teal}
        strokeWidth={adrenal ? 13 : 4}
      />
      <rect x="374" y="141" width="114" height="34" rx="17" fill="#d99c91" stroke={rose} />
      <rect
        x="382"
        y={151 + (stage === 2 ? progress * 3 : 0)}
        width="97"
        height={14 - (stage === 2 ? progress * 6 : 0)}
        rx="7"
        fill="#ffddd0"
      />
      {label(422, 203, adrenal ? 'Distant vessel' : 'Arteriole smooth muscle', ink, 13)}
      {!adrenal &&
        stage !== 0 &&
        dot(mix(89, 370, progress), 81 - 15 * Math.sin((progress * Math.PI) / 2), 5, gold)}
      {dot(mix(stage === 0 ? 81 : 228, stage === 0 ? 205 : 375, progress), stage === 0 ? 148 : 151, 5, gold)}
      {adrenal && label(320, 118, 'Catecholamines in blood', rose, 13)}
    </>
  )
}

export function Kidney({ id, stage, progress }: Scene) {
  const retention = id === 'adrenal-source'
  return (
    <>
      {label(70, 32, 'Tubular fluid')}
      {label(271, 32, 'Distal epithelium')}
      {label(457, 32, 'Interstitium')}
      <rect x="0" y="49" width="175" height="140" fill="#e3f1f4" />
      <rect x="175" y="49" width="180" height="140" rx="20" fill="#f7e0c7" stroke="#ba9278" strokeWidth="3" />
      {dot(278, 149, 15, '#b79bb3')}
      <rect x="165" y="85" width="21" height="19" rx="4" fill={teal} />
      <rect x="346" y="85" width="21" height="19" rx="4" fill={blue} />
      {arrow(85, 94, retention ? 434 : 150, teal)}
      {label(260, 74, retention ? 'Na⁺ reabsorption' : 'Reduced Na⁺ recovery', teal, 13)}
      {series(4, (i) => {
        const t = (progress + i * 0.25) % 1
        const x = retention ? mix(62, 448, t) : 80 + (i % 2) * 32
        return <g>{dot(x, retention ? 94 : 83 + t * 93, 8, gold)}</g>
      })}
      {label(
        270,
        217,
        retention
          ? ['Autonomous aldosterone', 'More sodium retained', 'Volume expands · renin falls'][stage]!
          : ['Salt remains in the tubule', 'Volume contracts', 'Renin rises'][stage]!
      )}
    </>
  )
}

export function Sarcomere({ id, stage, progress }: Scene) {
  const sliding = id === 'sliding'
  // The thin filaments move only once binding sites are available. The thick filament stays fixed.
  const contraction = sliding ? phase((stage - 1 + progress) / 2) : stage === 2 ? progress : 0
  const leftDisc = 45 + 47 * contraction
  const drawSpan = (start: number, end: number, y: number, name: string, color: string) => (
    <g>
      <path d={`M${start} ${y + 5} v-10 m0 5 H${end} m0 -5 v10`} stroke={color} strokeWidth="2" fill="none" />
      {label((start + end) / 2, y - 10, name, color, 14)}
    </g>
  )
  return (
    <>
      {drawSpan(163, 377, 37, 'A band · myosin length', blue)}
      {drawSpan(leftDisc, 163, 63, 'I band¹', teal)}
      {drawSpan(leftDisc + 160, 540 - leftDisc - 160, 63, 'H zone', ink)}
      {series(2, i => {
        const x = i ? 540 - leftDisc : leftDisc
        const inward = i ? -1 : 1
        return (
          <g>
            <path d={`M${x} 72 v93`} stroke={rose} strokeWidth={!sliding && stage === 1 ? 11 : 6} />
            {series(3, j => (
              <path d={`M${x} ${82 + j * 35} h${inward * 160}`} stroke={teal} strokeWidth="5" />
            ))}
            {sliding && stage === 0 && series(3, j =>
              dot(x + inward * (122 + 15 * j), 68 + 13 * progress, 4, gold))}
            {stage > 0 && contraction > 0 && arrow(x + inward * 22, 99, x + inward * 55, teal)}
            {label(x, 184, 'Z disc', rose, 14)}
          </g>
        )
      })}
      {series(2, i => (
        <g>
          <path d={`M163 ${99 + i * 35} h214`} stroke={blue} strokeWidth="9" />
          {series(2, side => series(4, j => {
            const x = side ? 371 - j * 21 : 169 + j * 21
            const overlap = (side ? 540 - x : x) < leftDisc + 160
            const angle = overlap && contraction > 0 ? -Math.cos(6 * Math.PI * contraction) * 6 : -6
            return <path d={`M${x} ${99+i*35} l${side ? -angle : angle} ${overlap ? -15 : -9}`} stroke={blue} strokeWidth="4" />
          }))}
        </g>
      ))}
      {label(270, 184, 'Actin · thin filaments', teal, 14)}
      {label(270, 209, sliding
        ? ['Ca²⁺ binds troponin and exposes actin sites', 'Actin slides toward the center', 'The H zone and I band narrow'][stage]!
        : ['The A band spans the thick filament', 'α-actinin anchors actin at the Z disc', 'The A band stays the same length'][stage]!, ink, 15)}
      {label(270, 233, '¹ Half of the I band lies inside this sarcomere.', ink, 13)}
    </>
  )
}

export function ImmuneResponse({ id, stage, progress }: Scene) {
  const tagging = id === 'tag',
    y = 156
  const cell = (cx: number, cy: number, color: string) => (
    <g>
      <path
        d={`M${cx - 35} ${cy + 4} q-8 -28 17 -33 q13 -17 32 -1 q24 0 24 28 q6 28 -20 35 q-27 14 -47 -10Z`}
        fill={color}
        stroke={teal}
        strokeWidth="2"
      />
      {dot(cx, cy, 12, '#8b809e')}
    </g>
  )
  if (id === 'signal') {
    const responder = stage === 2 ? mix(438, 180, progress) : 438
    return (
      <g>
        {label(270, 32, 'Recruitment along a C5a gradient')}
        <path d="M36 164 q23 -24 49 -17 t45 1 v34 H36Z" fill="#d9bb94" stroke="#956d4e" strokeWidth="2" />
        <path d="M77 145 q2 -14 12 -13 l5 11" fill={teal} />
        <ellipse cx={responder} cy={y} rx="37" ry="30" fill="#dde2eb" stroke={blue} strokeWidth="2" />
        <path
          d={`M${responder - 15} 156 q6 -14 15 -1 t14 -1`}
          stroke="#887096"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
        />
        {label(85, 88, 'C5 cleavage site')}
        {label(responder, 109, 'Neutrophil')}
        {series(stage === 0 ? 4 : 22, (i) =>
          dot(124 + Math.pow(i / 22, 1.65) * 281, 113 + ((i * 13) % 68), 3, rose)
        )}
        {stage === 2 && arrow(362, 193, 195, teal)}
        {label(
          270,
          223,
          [
            'C5a is released at the activation site',
            'C5a concentration falls with distance',
            'The responding cell moves up the gradient',
          ][stage]!,
          teal
        )}
      </g>
    )
  }
  if (id === 'drain') {
    return (
      <>
        {label(270, 30, 'Interstitial fluid enters a blind-ended lymphatic vessel')}
        <path
          d="M67 124 Q84 88 128 104 Q235 131 363 109 L363 136 Q210 159 116 133 Q80 147 67 124Z"
          fill="#c4dfcd"
          stroke={teal}
          strokeWidth="3"
        />
        <path
          d="M362 111 Q383 64 425 90 Q469 112 432 146 Q405 161 383 144 Q358 134 362 111Z"
          fill="#a9c2a0"
          stroke={teal}
          strokeWidth="3"
        />
        {series(6, (i) => {
          const p = (progress + i / 6) % 1
          const x = stage === 0 ? mix(26, 90, p) : stage === 1 ? mix(86, 398, p) : 389 + (i % 3) * 10
          const y =
            stage === 0
              ? mix(85 + i * 3, 119, p)
              : stage === 1
                ? 119 + Math.sin(p * Math.PI) * 12
                : 113 + Math.floor(i / 3) * 9
          return dot(x, y, 4, gold)
        })}
        {label(98, 178, 'Tissue fluid')}
        {label(255, 178, 'Afferent lymph')}
        {label(421, 178, 'Lymph node')}
      </>
    )
  }
  if (tagging || id === 'clot') {
    const wound = !tagging
    return (
      <>
        {wound ? (
          <>
            <rect x="0" y="140" width="540" height="52" rx="22" fill="#e0a39c" />
            {series(12, (i) => (
              <rect x={i * 45} y="131" width="42" height="16" rx="6" fill="#dcbaae" stroke="#a88176" />
            ))}
            {label(101, 208, 'Venule', rose)}
            {series(7, (i) => (
              <path d={`M${378 + i * 8} 126 l33 28 m-39 -1 39 -24`} stroke="#9b6a55" strokeWidth="2" />
            ))}
          </>
        ) : (
          <>
            <rect x="240" y="118" width="144" height="55" rx="26" fill="#dcba8b" stroke="#986c48" />
            {series(6, (i) => (
              <path d={`M${259 + i * 21} 122 v-12 l-5 -7 11 1 -6 6`} fill={teal} opacity={stage > 0 ? 1 : 0.2} />
            ))}
          </>
        )}
        {cell(
          wound ? mix(175, 303, (stage + progress) / 3) : mix(84, 223, (stage + progress) / 3),
          wound ? mix(161, 80, (stage + progress) / 3) : 142,
          '#b7cfe2'
        )}
        {label(278, 43, tagging ? 'Surface-bound C3b is an opsonin' : 'A fibrin plug and leukocyte recruitment')}
        {tagging && label(305, 201, 'C3b-tagged surface')}
      </>
    )
  }
  if (id === 'presentation') {
    return (
      <>
        {label(270, 28, 'Antigen presentation at a cell–cell contact')}
        <rect x="20" y="176" width="500" height="24" rx="8" fill="#b7d8c2" />
        <rect x="20" y="44" width="500" height="24" rx="8" fill="#b3cbdc" />
        <path d="M238 178 v-50 q-21 -21 -13 -32 l15 12 h36 l15 -12 q9 16 -13 32 v50" fill={teal} />
        {stage > 0 && <path d="M294 68 l-4 34 -11 18" fill="none" stroke="#a78bb5" strokeWidth="6" />}
        {stage === 2 && series(4, (i) => dot(224 + i * 14, 50 - 8 * progress, 3, gold))}
        <path
          d={`M256 66 V${stage === 0 ? 70 : 77 + 6 * progress} m-11 0 l11 18 11 -18`}
          stroke={blue}
          strokeWidth="11"
          fill="none"
        />
        <rect x="237" y="100" width="43" height="8" rx="4" fill={gold} />
        {label(98, 61, 'Helper T cell', ink, 14)}
        {label(131, 193, 'Antigen-presenting cell', ink, 14)}
        <path d="M176 89 L234 80 M340 99 L280 104 M317 150 H277" stroke={ink} strokeWidth="1.5" fill="none" />
        {label(112, 91, 'T-cell receptor', blue)}
        {label(375, 99, 'Peptide', gold)}
        {label(380, 152, 'MHC class II', teal)}
        {stage > 0 && <>{label(395, 126, 'CD4', '#705285')}<path d="M371 121 L294 103" stroke="#705285" strokeWidth="2" /></>}
        {label(
          270,
          226,
          [
            'A peptide sits in the class II groove',
            'T-cell receptor docks with support from CD4',
            'With costimulation the helper cell activates',
          ][stage]!
        )}
      </>
    )
  }
  if (id === 'class-switch')
    return (
      <>
        {series(2, (i) => {
          const x = 144 + i * 249
          return (
            <g>
              <g opacity={stage === 0 && i === 1 ? 0.16 : 1}>
                <path
                  d={`M${x} 172 v-45 l-37 -48 M${x} 127 l37 -48`}
                  stroke={i ? teal : blue}
                  strokeWidth="17"
                  fill="none"
                />
                <path d={`M${x - 37} 79 l-9 -11 M${x + 37} 79 l9 -11`} stroke={rose} strokeWidth="16" />
                {dot(x + 46, 54 + progress * 7, 7, gold)}
                {stage === 2 && i === 1 && (
                  <path d={`M${x - 12} 166 q0 28 13 18 q13 8 13 -18`} stroke={gold} fill="none" strokeWidth="5" />
                )}
                {label(
                  x,
                  213,
                  i ? (stage === 2 ? 'IgG binds an Fc receptor' : 'IgG constant region') : 'IgM subunit'
                )}
              </g>
            </g>
          )
        })}
        {label(270, 32, 'Class switching retains antigen specificity')}
      </>
    )
  const killer = id === 'natural-killer'
  if (stage === 2) {
    const x = mix(126, 238, progress)
    return (
      <g>
        {label(
          270,
          33,
          killer ? 'An innate lymphocyte recognizes a stressed cell' : 'A granulocyte surrounds a particle'
        )}
        {cell(x, 124, killer ? '#c7c1da' : '#d1dce3')}
        {killer ? (
          <>
            {cell(301, 124, '#dfc2bc')}
            {series(6, (i) =>
              dot(x + 18 + phase(progress * 2 - 1) * 38 + (i % 3) * 3, 120 + 4 * (i % 4), 3, rose)
            )}
          </>
        ) : (
          <>
            {dot(270, 126, 9, gold)}
            <path
              d={`M${x + 16} 105 q${progress * 65} -4 34 19 M${x + 16} 146 q${progress * 67} 3 34 -19`}
              fill="none"
              stroke={teal}
              strokeWidth="5"
            />
          </>
        )}
        {label(
          270,
          213,
          killer
            ? 'Target recognition can trigger local granule release'
            : 'Pseudopods bring the particle into a phagosome',
          teal
        )}
      </g>
    )
  }
  return (
    <g>
      {label(270, 31, 'Leukocytes · examples from a blood smear')}
      {series(3, (i) => (
        <g transform={`translate(${11 + i * 173} 62)`}>
          {stage === 1 && i === (killer ? 2 : 0) && <rect x="8" y="-11" width="154" height="147" rx="18" fill="#def1e8" stroke={teal} strokeWidth="2" />}
          {leukocyte(i)}
          {label(85, 96, ['Granulocyte', 'Monocyte', 'Lymphocyte'][i]!)}
          {label(85, 119, ['Segmented nucleus', 'Indented nucleus', 'Large nucleus'][i]!, teal, 13)}
        </g>
      ))}
      {label(
        270,
        221,
        stage === 0
          ? 'Three groups within the white blood cell family'
          : killer
            ? 'Lymphocyte branch includes B, T and natural killer cells'
            : 'Neutrophils belong to the granulocyte branch',
        ink,
        14
      )}
    </g>
  )
}

// The three landmarks use the sagittal section in Vander Figure 6.38.
export function Brain({ id, stage, progress }: Scene) {
  const clock = id === 'clock'
  const points = clock
    ? [
        [40, 145],
        [142, 145],
        [418, 117],
      ]
    : [
        [203, 58],
        [196, 170],
        [426, 116],
      ]
  const [x, y] = points[stage]!
  return (
    <g>
      <svg x="58" y="6" width="260" height="199" viewBox="550 26 860 660">
        <image href="/review/textbooks/vander-6-38.webp" width="1500" height="1090" />
      </svg>
      {clock ? (
        <>
          <circle cx="28" cy="145" r="16" fill="#f9f7ee" stroke={ink} strokeWidth="1.5" />
          <path d="M33 133 q13 12 0 24" fill="none" stroke={gold} strokeWidth="3" />
          {label(30, 181, 'Retina', ink, 12)}
          {stage === 1 && (
            <path d="M41 145 Q91 174 142 145" fill="none" stroke={teal} strokeWidth="2" strokeDasharray="4 3" />
          )}
          <circle cx="416" cy="110" r="33" fill="#f6f0de" stroke={gold} strokeWidth="3" />
          <path d="M416 88 v22 l14 8" fill="none" stroke={ink} strokeWidth="3" />
          {label(417, 169, 'Daily rhythms', ink, 15)}
        </>
      ) : (
        <>
          <circle cx="429" cy="105" r="23" fill="#e2ede4" stroke={teal} strokeWidth="2" />
          {dot(429, 105, 5, teal)}
          <path d="M331 150 Q377 109 446 81" fill="none" stroke={rose} strokeWidth="2.5" strokeDasharray="5 4" />
          {stage > 0 && (
            <>
              <path d="M446 81 L429 105" fill="none" stroke={gold} strokeWidth="2" />
              {label(443, 63, 'Overshoot', rose, 13)}
            </>
          )}
          {stage === 2 && (
            <>
              <path d="M331 150 Q379 122 429 105" fill="none" stroke={teal} strokeWidth="3" />
              {dot(mix(331, 429, progress), mix(150, 105, progress), 5, teal)}
            </>
          )}
          {label(412, 176, stage === 2 ? 'Adjusted reach' : 'Reach toward target', ink, 14)}
        </>
      )}
      {stage < 2 && <circle cx={x} cy={y} r={9 + 3 * progress} stroke={teal} fill="none" strokeWidth="2.5" />}
      <rect y="208" width="540" height="37" fill="#edf2eb" />
      {label(
        12,
        231,
        clock
          ? ['Retina detects light', 'Hypothalamic clock region', 'Timing signals align daily rhythms'][stage]!
          : [
              'Cerebral cortex initiates movement',
              'Cerebellum compares outcome with prediction',
              'Motor circuits correct the next reach',
            ][stage]!,
        ink,
        14,
        'start'
      )}
      {label(530, 231, 'Vander · Fig. 6.38', teal, 11, 'end')}
    </g>
  )
}

export function HormoneResponse({ id, stage, progress }: Scene) {
  const sugar = id === 'fast' || id === 'low-insulin'
  const calcium = id === 'calcium-low'
  const ventilating = id === 'carbon-dioxide'
  const compensating = ventilating && stage === 2
  const labels =
    id === 'fast'
      ? ['Pancreatic islet', 'Glucagon', 'Liver']
      : id === 'low-insulin'
        ? ['Adipose tissue', 'Fatty acids', 'Liver']
        : calcium
          ? ['Parathyroid', 'PTH', 'Kidney']
          : ['Blood', compensating ? 'Bicarbonate loss' : 'CO₂ leaves blood', compensating ? 'Kidney' : 'Lung']
  return (
    <>
      {label(
        270,
        31,
        sugar ? 'Fuel and hormone exchange' : calcium ? 'Control of blood calcium' : 'Carbon dioxide and blood pH'
      )}
      {id === 'fast' ? (
        <g>
          <path
            d="M50 108 q10 -37 49 -19 q42 -12 93 -4 q26 12 -28 23 q-45 6 -73 37 q-42 15 -41 -37Z"
            fill="#d89f71"
            stroke="#aa7753"
          />
          {series(6, (i) =>
            dot(75 + (i % 3) * 12, 104 + Math.floor(i / 3) * 10, 5, stage === 1 ? teal : '#c38b62')
          )}
        </g>
      ) : calcium ? (
        <g>
          <path d="M80 80 q-34 -19 -30 17 -4 50 37 24 l17 0 q48 21 36 -32 -5 -26 -36 4Z" fill="#d2a0a5" />
          {series(4, (i) => dot(69 + 49 * (i % 2), 96 + Math.floor(i / 2) * 18, 5, gold))}
        </g>
      ) : ventilating ? (
        <g>
          <rect x="48" y="87" width="90" height="50" rx="23" fill="#e4bbb4" />
          {series(3, (i) => (
            <ellipse cx={67 + i * 26} cy={108 + (i % 2) * 8} rx="8" ry="5" fill={rose} />
          ))}
        </g>
      ) : (
        series(6, (i) => dot(71 + (i % 3) * 20, 97 + Math.floor(i / 3) * 22, 12, '#e9bd8c'))
      )}
      {calcium || compensating ? (
        <path
          d="M402 80 q-38 5 -31 40 q8 39 42 21 q19 -10 -4 -23 q-14 -9 5 -15 q19 -19 -12 -23Z"
          fill="#b97e80"
          stroke={rose}
        />
      ) : id === 'carbon-dioxide' ? (
        <path
          d="M421 84 q-10 -17 -30 17 q-30 53 6 41 l23 -18 4 -23 6 24 23 19 q30 7 4 -42 q-20 -33 -28 -17Z"
          fill="#dca6ac"
          stroke={rose}
        />
      ) : (
        <path
          d="M377 103 q24 -26 63 -19 q41 4 52 44 q-39 12 -61 4 q-21 19 -58 11Z"
          fill="#b37c83"
          stroke="#925f66"
        />
      )}
      <path d="M153 114 Q262 63 382 117" fill="none" stroke="#d4a2a2" strokeWidth="16" />
      {series(4, (i) => {
        const t = (progress + i * 0.25) % 1
        return dot(mix(157, 379, t), 113 - 25 * Math.sin(t * Math.PI), 5, teal)
      })}
      {label(103, 178, labels[0]!)}
      {label(266, 65, labels[1]!, teal)}
      {ventilating && stage === 1 && label(273, 152, '[H⁺] ↓     pH ↑', rose, 14)}
      {label(432, 177, labels[2]!)}
      {stage === 2 && id !== 'carbon-dioxide' && series(5, (i) => dot(380 + i * 12, 152, 3, gold))}
      {label(
        270,
        219,
        (
          {
            fast: [
              'Circulating glucose falls',
              'Alpha cells release glucagon',
              'The liver adds glucose to the blood',
            ],
            'low-insulin': [
              'Glucose stays high despite low insulin',
              'Adipose tissue releases fatty acids',
              'The liver converts fatty acids into ketone bodies',
            ],
            'calcium-low': [
              'Free plasma calcium falls',
              'The parathyroid glands release PTH',
              'Renal calcium conservation helps restore plasma calcium',
            ],
            'carbon-dioxide': [
              'Hyperventilation lowers arterial CO₂',
              'CO₂ + H₂O ⇌ H⁺ + HCO₃⁻ shifts left',
              'Over time the kidneys excrete more bicarbonate',
            ],
          } as Record<string, string[]>
        )[id]![stage]!,
        ink,
        14
      )}
    </>
  )
}

export function CapillaryExchange({ id, stage, progress }: Scene) {
  if (id === 'exchange')
    return (
      <>
        {label(270, 31, 'Gill lamella · local oxygen gradients')}
        {series(2, (i) => (
          <g>
            <rect x="37" y={69 + 66 * i} width="462" height="39" rx="19" fill={i ? '#d89e9b' : '#a6d6df'} />
            {arrow(i ? 465 : 67, 88 + 66 * i, i ? 67 : 465, i ? rose : blue)}
          </g>
        ))}
        {series(stage === 0 ? 1 : 5, (i) => (
          <g>
            {dot(90 + i * 88, 104 + progress * 29, 4, blue)}
            {stage !== 1 && label(90 + i * 88, 62, String(100 - i * 15), blue, 13)}
            {stage !== 1 && label(90 + i * 88, 181, String(85 - i * 15), rose, 13)}
          </g>
        ))}
        {label(
          270,
          203,
          stage === 1 ? 'Water →                 ← Blood' : 'Illustrative oxygen partial pressures (mmHg)',
          ink,
          14
        )}
      </>
    )
  if (id === 'lipids') {
    const portal = stage === 2
    return (
      <g>
        {label(270, 30, 'Nutrient transport across an intestinal villus')}
        <rect x="28" y="71" width="110" height="103" rx="19" fill="#ecd7bc" stroke={gold} />
        {series(9, (i) => (
          <path d={`M32 ${79 + i * 10} h-8`} stroke={gold} strokeWidth="4" />
        ))}
        <path d="M143 102 Q273 63 451 91" fill="none" stroke="#a5ceb4" strokeWidth="20" />
        <path d="M143 151 Q267 182 451 151" fill="none" stroke="#dba4a0" strokeWidth="18" />
        {label(82, 197, 'Enterocyte', ink, 13)}
        {label(296, 66, 'Lacteal → larger lymphatics', teal, 13)}
        {label(296, 193, 'Intestinal capillary → portal vein', rose, 13)}
        {stage === 0
          ? series(5, (i) => dot(mix(44 + i * 9, 97, progress), mix(93 + i * 10, 103, progress), 4, gold))
          : dot(
              mix(100, 451, progress),
              portal
                ? 150 + 11 * Math.sin(Math.PI * progress)
                : 102 - 22 * Math.sin(Math.PI * progress) - 11 * progress,
              portal ? 4 : 8,
              portal ? blue : gold
            )}
        {label(
          270,
          230,
          [
            'Long-chain lipids are packaged in chylomicrons',
            'Chylomicrons reach the venous circulation through lymph',
            'Absorbed glucose reaches the liver through portal blood',
          ][stage]!,
          ink,
          14
        )}
      </g>
    )
  }
  return (
    <g>
      {label(270, 30, 'Capillary filtration and lymphatic return')}
      <rect x="44" y="74" width="450" height="42" rx="20" fill="#edc3bc" stroke={rose} />
      <path d="M67 178 Q233 154 453 178" stroke="#76b496" strokeWidth="16" fill="none" />
      {series(stage === 0 ? 6 - Math.floor(progress * 4) : 2, (i) => dot(80 + i * 59, 95, 6, rose))}
      {stage > 0 && series(9, (i) => dot(84 + i * 41, 104 + progress * 40, 3, blue))}
      {stage === 2 && (
        <>
          {series(9, (i) => dot(94 + i * 37, 143 + (i % 2) * 9, 4, blue))}
          {dot(mix(234, 422, progress), 169, 4, blue)}
        </>
      )}
      {label(269, 62, 'Plasma albumin', rose, 14)}
      {label(
        271,
        211,
        [
          'Fewer plasma proteins retain water',
          'Fluid moves from plasma into tissue',
          'Excess interstitial fluid can exceed lymphatic return',
        ][stage]!,
        teal,
        14
      )}
    </g>
  )
}
