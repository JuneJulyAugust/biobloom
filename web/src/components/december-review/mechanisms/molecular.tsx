import { type Scene, ink, teal, blue, gold, rose, mix, series, label, dot, arrow, bilayer } from './drawing'

export function Biochemistry({ id, stage, progress }: Scene) {
  if (id === 'codon' || id === 'code-change') {
    const triplets = id === 'codon' ? ['AUG', 'GCU', 'UGA'] : ['UUU', 'UUC', 'UUA']
    const products =
      id === 'codon' ? ['Methionine', 'Alanine', 'Stop'] : ['Phenylalanine', 'Phenylalanine', 'Leucine']
    return (
      <>
        {label(35, 33, 'mRNA · 5′ to 3′', ink, 16, 'start')}
        {series(3, (i) => (
          <g>
            <rect
              x={36 + 162 * i}
              y="95"
              width="142"
              height="53"
              rx="12"
              fill={i === stage ? '#d2eddd' : '#e5ebe4'}
              stroke={i === stage ? teal : '#acbcb4'}
            />
            {label(107 + 162 * i, 129, triplets[i], i === stage ? teal : ink, 25)}
            {id === 'code-change' && <path d={`M${116 + i*162} 137 h19`} stroke={rose} strokeWidth="3" />}
            {label(107 + 162 * i, 181, products[i])}
          </g>
        ))}
        {id === 'codon' ? (
          <g transform={`translate(${36 + stage * 162},${26 - 7 * progress})`}>
            <path d="M-6 62 q7 -47 51 -39 35 -22 80 3 26 15 24 37Z" fill="#765898" />
            {label(69, 50, 'Ribosome', '#fff', 13)}
            {stage === 2 && <path d="M94 64 q-7 -12 3 -17 q10 -5 12 6 l-4 12Z" fill={teal} />}
            {stage === 2 && (
              <g transform={`translate(0,${-progress * 16})`}>
                <path d="M28 21 l14 -7 13 5" fill="none" stroke={teal} strokeWidth="3" />
                {dot(28, 21, 4, rose)}
                {dot(53, 18, 4, gold)}
              </g>
            )}
          </g>
        ) : (
          label(272, 61, 'Same first two bases · inspect the third', teal)
        )}
        {label(
          272,
          225,
          id === 'codon'
            ? stage === 2
              ? 'A release factor at UGA frees the polypeptide'
              : 'One triplet advances at a time'
            : 'Synonymous and missense substitutions',
          ink,
          14
        )}
      </>
    )
  }
  if (id === 'histidine') {
    const total = stage === 1 ? 10 : 11,
      n = [10, 5, 1][stage]!
    return (
      <>
        {label(270, 33, 'An ionizable imidazole side chain')}
        {series(total, (i) => {
          const x = 35 + i * 46,
            y = 112,
            charged = i < n
          return (
            <g>
              <path
                d={`M${x} ${y - 20} l16 12 -6 20 -20 0 -6 -20Z`}
                fill={charged ? '#f8d9b4' : '#cce9da'}
                stroke={charged ? gold : teal}
                strokeWidth="2"
              />
              {label(x, y + 4, charged ? '+' : '0', ink, 14)}
            </g>
          )
        })}
        {label(
          270,
          184,
          ['pH 5.4 · ~91% protonated', 'pH 6.4 · equal concentrations', 'pH 7.4 · ~9% protonated'][stage]!
        )}
      </>
    )
  }
  if (id === 'dilution' || id === 'cell-size') {
    if (id === 'cell-size')
      return (
        <>
          {series(2, (i) => {
            const x = 70 + i * 224,
              w = 54 * (i + 1),
              y = 164 - w,
              d = w * 0.27
            return (
              <g>
                <rect x={x} y={y} width={w} height={w} fill="#9ecfc3" stroke={teal} />
                <path
                  d={`M${x} ${y} l${d} ${-d} h${w} l${-d} ${d}Z M${x + w} ${y} l${d} ${-d} v${w} l${-d} ${d}Z`}
                  fill="#76afa3"
                  stroke={teal}
                />
                {label(x + w * 0.55, 203, ['1 μm', '2 μm'][i]!)}
              </g>
            )
          })}
          {label(
            258,
            30,
            ['Surface areas · 6 and 24 μm²', 'Volumes · 1 and 8 μm³', 'Surface / volume · 6 and 3 μm⁻¹'][stage]!
          )}
        </>
      )
    const level = stage === 0 ? 158 : stage === 1 ? mix(158, 70, progress) : 70
    return (
      <>
        {label(270, 29, 'One millimole of dissolved solute')}
        <path d={`M174 ${level} H365 V183 H174Z`} fill="#b2d9e6" />
        <path
          d="M171 46 V185 Q171 191 177 191 H362 Q369 191 369 183 V46"
          fill="none"
          stroke={blue}
          strokeWidth="4"
        />
        {series(10, (i) =>
          dot(188 + ((i * 47) % 154), level + 7 + (((i * 29) % 67) / 68) * (176 - level), 4, rose)
        )}
        {series(5, (i) => (
          <path d={`M348 ${70 + 22 * i} h17`} stroke={blue} />
        ))}
        {label(388, 73, '50 mL', ink, 14, 'start')}
        {label(
          270,
          221,
          stage === 0 ? '5 mL of stock' : stage === 1 ? 'Add water to final volume' : '50 mL · 20 mM'
        )}
      </>
    )
  }
  if (id === 'cycle') {
    const names = ['Succinate', 'Fumarate', 'Malate', 'Oxaloacetate']
    const catalysts = ['Succinate dehydrogenase', 'Fumarase', 'Malate dehydrogenase']
    const acids = ['⁻OOC–CH₂–CH₂–COO⁻', '⁻OOC–CH=CH–COO⁻', '⁻OOC–CH₂–CHOH–COO⁻', '⁻OOC–CH₂–C(=O)–COO⁻']
    return (
      <>
        {label(270, 33, catalysts[stage]!, teal, 17)}
        {label(260, 78, names[stage]!, ink, 15)}
        {label(260, 104, acids[stage]!, ink, 21)}
        <path d="M266 114 v35 m-6 -7 6 7 6 -7" fill="none" stroke={teal} strokeWidth="2.5" />
        {dot(266, 117 + 26 * progress, 4, gold)}
        {label(364, 138, ['FAD accepts 2 e⁻', 'H₂O enters', 'NAD⁺ → NADH'][stage]!, teal, 13)}
        {label(260, 181, acids[stage + 1]!, ink, 21)}
        {label(260, 210, names[stage + 1]!, ink, 15)}
      </>
    )
  }
  return null
}

export function MembraneEnergy({ id, stage, progress }: Scene) {
  const chloroplast = id === 'light-block',
    leak = id === 'leak',
    blocked = chloroplast && stage > 0
  return (
    <>
      {label(16, 28, chloroplast ? 'Thylakoid lumen' : 'Intermembrane space', ink, 15, 'start')}
      {dot(358, 23, 6, gold)}{label(380, 28, 'H⁺', ink, 14)}
      {leak && <>{dot(444, 23, 6, blue)}{label(467, 28, 'e⁻', ink, 14)}</>}
      {bilayer(113)}
      {series(3, (i) => (
        <g>
          <rect
            x={58 + i * 85}
            y="89"
            width="42"
            height="93"
            rx="15"
            fill={['#725b8b', '#924e3f', '#32626e'][i]}
          />
          {label(79 + i * 85, 143, (chloroplast ? ['PSII', 'b₆f', 'PSI'] : ['I', 'III', 'IV'])[i]!, '#fff', 14)}
        </g>
      ))}
      {label(17, 224, chloroplast ? 'Stroma' : 'Matrix', ink, 15, 'start')}
      {series(
        blocked || (leak && stage > 0) ? (stage === 1 ? 5 : 3) : !chloroplast && stage === 0 ? 4 : 9,
        (i) => {
          const p = (progress + i * 0.17) % 1
          return (
            <g>
              {dot(31 + i * 46, 57 + (i % 2) * 12, 7, '#dca244')}
              {i < 3 && !blocked && (!chloroplast || i === 1) && dot(78 + i * 85, 190 - p * 115, 4, gold)}
            </g>
          )
        }
      )}
      <path d="M397 100 v73 l-10 9 h29 l-10 -9 v-73Z" fill={teal} />
      <ellipse cx="402" cy="188" rx="31" ry="17" fill={teal} />
      {label(407, 223, 'ATP synthase', teal, 13)}
      {(stage === 0 || progress < 0.5) && dot(403, 66 + (stage === 0 ? progress : progress * 2) * 112, 5, gold)}
      {leak && (
        <>
          {dot(mix(85, 248, progress), 99, 5, blue)}
          {label(260, 203, 'O₂ → H₂O', teal, 13)}
        </>
      )}
      {leak && stage === 2 && label(519, 73, 'Lower ATP yield', teal, 13, 'end')}
      {blocked && stage === 2 && label(275, 205, 'Smaller lumen–stroma pH difference', ink, 13)}
      {leak && stage > 0 && (
        <>
          <path d="M337 102 v72" stroke="#f9faf0" strokeWidth="15" />
          {dot(337, 70 + progress * 114, 5, gold)}
          {label(335, 205, 'H⁺ leak', rose, 13)}
        </>
      )}
      {chloroplast && !blocked && label(69, 85, 'H₂O → O₂ + H⁺', teal, 12)}
      {blocked && label(80, 76, 'Linear flow blocked', rose, 12)}
    </>
  )
}

export function Cargo({ id, stage, progress }: Scene) {
  const retained = id === 'quality-control'
  const sorting = id === 'sorting'
  const x = retained
    ? mix(58, 97, stage === 0 ? progress : 1)
    : stage === 0
      ? mix(60, 121, progress)
      : stage === 1
        ? mix(121, 261, progress)
        : mix(261, 484, progress)
  return (
    <g>
      {label(270, 32, 'Protein traffic in a secretory cell')}
      {series(4, (i) => (
        <path d={`M32 ${81 + i * 18} q25 -17 52 0 t55 0`} fill="none" stroke="#7799b4" strokeWidth="9" />
      ))}
      {series(4, (i) => (
        <path d={`M225 ${78 + i * 15} q27 17 67 -1`} fill="none" stroke="#bd9583" strokeWidth="8" />
      ))}
      <path d="M440 48 Q414 119 448 180" stroke={teal} strokeWidth="7" fill="none" />
      {stage === 1 && sorting && (
        <>
          <path d="M278 119 q0 -15 14 -12" stroke={teal} strokeWidth="4" fill="none" />
          {label(285, 153, 'Unbound receptor', teal, 12)}
        </>
      )}
      {retained && stage > 0 ? (
        <>
          <path d="M79 111 q-7 -21 2 -8 t8 13 t11 -3 t11 6" stroke={rose} strokeWidth="4" fill="none" />
          <path d="M78 106 q-12 37 34 22" stroke={gold} strokeWidth="6" fill="none" />
          {stage === 2 && (
            <>
              <path d="M139 112 h40 m-4 -7 10 14 m0 -14 -10 14" stroke={rose} fill="none" strokeWidth="2.5" />
              {label(182, 157, 'Export limited', rose, 13)}
            </>
          )}
        </>
      ) : (
        <>
          {!retained && x > 137 && x < 424 && (
            <circle cx={x} cy="115" r="14" fill="#dee7d9" stroke={teal} strokeWidth="2" />
          )}
          {dot(x, 115, 6, rose)}
        </>
      )}
      {label(86, 190, 'Rough ER')}
      {label(262, 190, 'Golgi stack')}
      {label(438, 190, 'Cell surface')}
      {label(
        270,
        224,
        retained
          ? [
              'New cargo enters the ER lumen',
              'A chaperone binds an incompletely folded chain',
              'Unfolded cargo is withheld from forward transport',
            ][stage]!
          : sorting
            ? [
                'Lysosomal enzyme enters the secretory pathway',
                'Failure to capture the enzyme in the Golgi',
                'Missorted enzyme can be secreted outside the cell',
              ][stage]!
            : [
                'The growing chain enters the ER lumen',
                'A transport carrier delivers cargo to the Golgi',
                'Fusion releases soluble cargo outside the cell',
              ][stage]!,
        ink,
        14
      )}
    </g>
  )
}

export function MolecularCase({ id, stage, progress }: Scene) {
  if (id === 'sickle') {
    return (
      <>
        {label(270, 31, 'Beta-globin · surface contact')}
        {series(stage === 2 ? 6 : 2, (i) => {
          const x = stage === 2 ? mix(42 + i * 86, 130 + i * 46, progress) : 120 + i * 230,
            y = stage === 2 ? mix(76 + (i % 2) * 67, 111 + (i % 2) * 8, progress) : 115
          return (
            <g>
              {series(4, (j) =>
                dot(x + 17 * (j % 2), y + 15 * Math.floor(j / 2), 14, j < 2 ? '#bd8596' : '#9d92b7')
              )}
              {dot(x + 32, y + 8, 5, stage ? gold : blue)}
            </g>
          )
        })}
        {label(
          270,
          221,
          [
            'Glutamate · charged carboxylate',
            'Valine · exposed hydrophobic patch',
            'Deoxygenated HbS can associate in fibers',
          ][stage]!
        )}
      </>
    )
  }
  if (id === 'salvage')
    return (
      <>
        {label(270, 39, 'Alternative fates of a free purine base')}
        {label(92, 108, 'Hypoxanthine')}
        {arrow(156, 101, 286, stage ? '#9aa5a2' : teal)}
        {label(220, 79, 'HGPRT + PRPP', teal, 13)}
        {label(330, 106, 'IMP')}
        {label(335, 175, 'Uric acid', rose)}
        {stage === 2 && series(7, (i) => dot(403 + (i % 4) * 17, 142 + Math.floor(i / 4) * 19, 6, gold))}
        <path d="M141 118 Q205 170 278 166" stroke={rose} strokeWidth="3" fill="none" />
        {dot(mix(154, 274, progress), stage ? 139 + 29 * progress : 101, 5, gold)}
        {label(
          270,
          219,
          stage ? 'Less salvage leaves more purine for catabolism' : 'Salvage returns bases to the nucleotide pool'
        )}
      </>
    )
  const rna = id === 'rna-stability'
  return (
    <>
      {label(270, 34, rna ? 'Transcript pool at equal synthesis rates' : 'Cofactor-dependent enzyme activity')}
      {series(rna ? (stage === 2 ? 10 : 5) : 4, (i) => {
        const x = 65 + (i % 5) * 91,
          y = 87 + Math.floor(i / 5) * 52
        return rna ? (
          <path
            d={`M${x} ${y} q8 -14 16 0 t16 0 t16 0`}
            fill="none"
            stroke={teal}
            strokeWidth="4"
            opacity={stage === 0 && i === 4 ? 1 - progress * 0.8 : 1}
          />
        ) : (
          <g>
            <path d={`M${x} ${y} q22 -22 40 0 l-14 10 14 8 q-10 27 -35 10Z`} fill="#94b8ba" stroke={teal} />
            {stage > 0 && dot(x + 38 + 7 * (1 - progress), y + 8, 6, gold)}
            {stage === 2 && (
              <>
                {dot(x + 40 + 18 * progress, y + 14 + 36 * progress, 5, rose)}
                {dot(x + 35 - 10 * progress, y + 17 + 34 * progress, 4, blue)}
              </>
            )}
          </g>
        )
      })}
      {label(
        270,
        205,
        rna ? 'Slower loss permits accumulation' : 'Same enzyme abundance · different active fraction'
      )}
    </>
  )
}
