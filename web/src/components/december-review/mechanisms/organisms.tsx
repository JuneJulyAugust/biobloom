import { type Scene, ink, teal, blue, gold, rose, mix, phase, series, label, dot, arrow } from './drawing'

export function Chromosomes({ id, stage }: Scene) {
  if (id === 'map') {
    const exchanged = stage === 2
    return (
      <g>
        {label(270, 31, 'A double crossover between two chromatids')}
        {series(2, (i) => {
          const y = 88 + 66 * i,
            otherY = 154 - 66 * i,
            parent = i ? blue : rose,
            donor = i ? rose : blue
          return (
            <g>
              <path d={`M65 ${y} H155`} stroke={parent} strokeWidth="6" />
              {stage === 1 ? (
                <path
                  d={`M155 ${y} C194 ${y} 199 ${otherY} 234 ${otherY} H300 C344 ${otherY} 343 ${y} 388 ${y}`}
                  fill="none"
                  stroke={parent}
                  strokeWidth="6"
                />
              ) : (
                <path d={`M154 ${y} H388`} stroke={exchanged ? donor : parent} strokeWidth="6" />
              )}
              <path d={`M388 ${y} h84`} stroke={parent} strokeWidth="6" />
              {[i ? 'a' : 'A', exchanged || stage === 1 ? (i ? 'B' : 'b') : i ? 'b' : 'B', i ? 'c' : 'C'].map(
                (a, j) => (
                  <g key={j}>{label(91 + j * 178, y - 12, a, ink, 20)}</g>
                )
              )}
            </g>
          )
        })}
        {label(
          270,
          218,
          [
            'Parental phases ABC and abc',
            'One exchange in each flanking interval',
            'Products AbC and aBc retain their outer markers',
          ][stage]!,
          ink,
          15
        )}
      </g>
    )
  }
  if (['unaffected', 'viability', 'penetrance'].includes(id)) {
    const penetrance = id === 'penetrance',
      values = penetrance
        ? ['Carrier · expresses', 'Carrier · silent', 'Other genotype', 'Other genotype']
        : ['AA', 'Aa', 'Aa', 'aa']
    return (
      <>
        {label(
          270,
          30,
          penetrance ? 'Four equally weighted probability branches' : 'Four equally likely zygotes · Aa × Aa'
        )}
        {series(4, (i) => {
          const x = 65 + i * 135,
            removed = !penetrance && stage > 0 && i === 3
          return (
            <g opacity={removed || (penetrance && stage === 2 && i === 0) ? 0.28 : 1}>
              {stage === 2 && (penetrance ? i === 1 : i === 1 || i === 2) && (
                <circle cx={x} cy="109" r="38" fill="none" stroke={gold} strokeWidth="3" />
              )}
              {dot(x, 109, 32, i === 3 ? rose : i === 0 ? blue : teal)}
              {label(x, 115, penetrance ? (i < 2 ? 'Aa' : 'aa') : values[i]!, 'white', 18)}
              {removed && <path d={`M${x - 29} 83 l58 54`} stroke={ink} strokeWidth="4" />}
              {penetrance && stage > 0 && label(x, 164, values[i]!, ink, 12)}
            </g>
          )
        })}
        {label(
          270,
          219,
          penetrance
            ? [
                'Two of four offspring inherit the allele',
                'One of the two carriers expresses the phenotype',
                'Of three unaffected offspring, one carries the allele',
              ][stage]!
            : stage === 0
              ? 'Start with all four outcomes'
              : 'Two heterozygous outcomes among three eligible'
        )}
      </>
    )
  }
  return (
    <>
      {label(270, 32, 'Chromosome 15 · neuronal UBE3A expression')}
      {series(2, (i) => {
        const cx = 165 + i * 203
        return (
          <g opacity={stage === 2 && !i ? 0.2 : 1}>
            <path
              d={`M${cx - 18} 65 Q${cx - 16} 90 ${cx} 112 T${cx + 20} 165 M${cx + 18} 65 Q${cx + 17} 91 ${cx} 112 T${cx - 20} 165`}
              stroke={i ? blue : rose}
              fill="none"
              strokeWidth="11"
              strokeLinecap="round"
            />
            {dot(cx, 113, 6, ink)}
            {label(
              cx,
              192,
              i ? 'Paternal · silent' : stage === 2 ? 'Maternal · lost' : 'Maternal · active',
              ink,
              14
            )}
          </g>
        )
      })}
      {label(
        270,
        227,
        ['Mark the homologs', 'Read the active neuronal allele', 'Maternal loss lowers UBE3A'][stage]!,
        ink,
        14
      )}
    </>
  )
}

export function Ecology({ id, stage, progress }: Scene) {
  const fish = (x: number, y: number, c: string) => (
    <g transform={`translate(${x},${y})`}>
      <ellipse rx="11" ry="5.3" fill={c} />
      <path d="M-8 0 l-8 -6 v12Z" fill={c} />
      {dot(6, -1, 1.3, '#fff')}
    </g>
  )
  if (id === 'inverted')
    return (
      <g>
        {label(270, 31, 'One snapshot of an aquatic food chain')}
        {series(6, (i) => dot(91 + (i % 3) * 15, 105 + Math.floor(i / 3) * 15, 6, teal))}
        {series(4, (i) => fish(336 + i * 22, 114 + (i % 2) * 12, blue))}
        {label(117, 165, 'Phytoplankton')}
        {label(373, 165, 'Grazers')}
        {stage === 1 && series(4, (i) => dot(99 + i * 10, 78 + progress * 10, 4 + progress * 2, teal))}
        {stage === 2 && (
          <>
            {arrow(166, 117, 289, gold)}
            {dot(mix(168, 280, progress), 117, 4, gold)}
            {label(253, 92, 'Food energy', ink, 13)}
          </>
        )}
        {label(
          270,
          217,
          [
            'Small producer stock · larger grazer stock',
            'Rapid growth replenishes the producer stock',
            'Only part of ingested energy becomes grazer biomass',
          ][stage]!,
          ink,
          14
        )}
      </g>
    )
  if (id === 'budget') {
    const vals = [600, 240, 360],
      names = ['Gross fixation', 'Respiration', 'Net production']
    return (
      <>
        {label(270, 26, 'Energy units in one week')}
        {series(3, (i) => {
          const h = (vals[i]! / 600) * 113
          return (
            <g>
              {stage === i && <rect x={44 + i*155} width="120" y="37" height="172" rx="12" fill="#e1eee9" />}
              <rect x={76 + i * 155} y={175 - h} width="56" height={h} fill={[teal, rose, blue][i]} />
              {label(104 + i * 155, 164 - h, String(vals[i]), ink, 15)}
              {label(104 + i * 155, 198, names[i]!, ink, 13)}
            </g>
          )
        })}
        {label(270, 229, '600 − 240 = 360 available for growth and export', ink, 13)}
      </>
    )
  }
  if (id === 'two-effects')
    return (
      <g>
        {label(270, 34, 'Does shelter change survival?')}
        {series(2, (i) => (
          <g>
            {(stage === 2 || stage === i) && <rect x={38+i*252} y="47" width="202" height="152" rx="10" fill="#e1eee9" />}
            {label(142 + 252 * i, 72, i ? 'Shelter provider' : 'Shelter user')}
            {series(2, (j) => {
              const h = i ? 57 : j ? 83 : 45
              return (
                <g>
                  <rect x={72 + 252 * i + j * 72} y={166 - h} width="51" height={h} fill={j ? teal : '#a1b3ae'} />
                  {label(98 + 252 * i + j * 72, 187, j ? 'Together' : 'Alone', ink, 12)}
                </g>
              )
            })}
          </g>
        ))}
        {label(
          270,
          222,
          [
            'Shelter users survive better when paired',
            'No difference detected for the provider',
            'Observed effects (+, 0) support commensalism',
          ][stage]!,
          teal
        )}
      </g>
    )
  if (id === 'rock-shore')
    return (
      <g>
        {label(270, 30, 'Matched lower-shore plots')}
        {series(2, (i) => (
          <g>
            <path d={`M${29 + i * 265} 167 q68 -76 203 -41 l22 42Z`} fill="#adaea5" />
            {series(8, (j) => {
              const x = 53 + i * 266 + j * 22,
                y = 140 + (j % 2) * 6
              const colonist = j === 0 || (i === 1 && stage === 2)
              if (i === 1 && stage === 1 && j > 0) return null
              return (
                <g opacity={colonist && j > 0 ? progress : 1}>
                  <path d={`M${x} ${y} l4 -14 9 -2 5 16Z`} fill={colonist ? teal : gold} />
                  {dot(x + 9, y - 12, 2, ink)}
                </g>
              )
            })}
            {label(136 + i * 265, 187, i && stage > 0 ? 'Competitor removed' : 'Competitor present', ink, 13)}
          </g>
        ))}
        {label(270, 222, 'Teal: focal barnacle     Gold: competitor', ink, 14)}
      </g>
    )
  if (id === 'tutor') {
    return (
      <>
        {label(270, 32, 'Two tutor groups · otherwise comparable rearing')}
        {series(2, (i) => (
          <g>
            <path
              d={`M${43 + i * 262} 130 q22 -43 49 -23 q4 -26 28 -19 l15 8 -12 5 q-5 46 -49 42 l-20 12 7 -21Z`}
              fill={i ? blue : teal}
            />
            {stage > 0 &&
              series(9, (j) => {
                const h = i ? 9 + (j % 3) * 11 : 7 + (j % 2) * 22
                return (
                  <rect
                    x={146 + i * 252 + j * 10}
                    y={112 - h}
                    width="5"
                    height={h * 2}
                    rx="2"
                    opacity={0.5 + 0.5 * phase(progress * 10 - j)}
                    fill={i ? blue : teal}
                  />
                )
              })}
            {label(
              138 + i * 256,
              193,
              (stage === 2 ? 'Adult song ' : stage === 1 ? 'Tutor song ' : 'Rearing group ') + (i ? 'B' : 'A')
            )}
          </g>
        ))}
      </>
    )
  }
  if (['founders', 'migration', 'selection'].includes(id)) {
    const counts = id === 'founders' ? [10, 3, 3] : id === 'migration' ? [2, 5, 5] : [5, 7, 10],
      totals = id === 'founders' ? [20, 4, 4] : id === 'migration' ? [20, 23, 23] : [20, 20, 20]
    return (
      <>
        {label(270, 35, 'Illustrative allele sample · one mark per gene copy')}
        {series(totals[stage]!, (i) =>
          dot(86 + (i % 12) * 33, 90 + Math.floor(i / 12) * 34, 10, i < counts[stage]! ? rose : teal)
        )}
        {label(270, 188, `${counts[stage]} of ${totals[stage]} copies carry the highlighted allele`)}
        {stage === 2 &&
          label(270, 221, `Allele frequency = ${((100 * counts[stage]!) / totals[stage]!).toFixed(1)}%`, teal)}
      </>
    )
  }
  const capture = id === 'capture',
    diverse = id === 'diversity',
    school = id === 'school',
    n = capture ? 40 : diverse ? 40 : school ? 18 : [40, 54, 49][stage]!
  return (
    <>
      {label(
        270,
        31,
        capture
          ? 'Second catch · count marked fish'
          : diverse
            ? 'Compare the species represented'
            : school
              ? 'Two food patches in one pond'
              : 'Local pond census · one icon per fish'
      )}
      {school && series(8, (i) => dot((i < 4 ? 97 : 420) + (i % 4) * 7, 72 + 5 * (i % 2), 3, gold))}
      {school && stage === 2 && (
        <path
          d="M230 131 Q184 109 99 101 M270 144 Q344 146 413 125"
          stroke={teal}
          fill="none"
          strokeDasharray="4 4"
        />
      )}
      {series(n, (i) => {
        const split = school && stage > 0 ? (i % 2 ? 1 : -1) * (stage === 1 ? progress : 1) : 0
        return fish(
          school
            ? mix(260 + ((i % 6) - 3) * 12, (split < 0 ? 105 : 420) + ((i % 6) - 3) * 14, Math.abs(split))
            : 45 + (i % 10) * 49,
          school ? 100 + Math.floor(i / 6) * 20 : 68 + Math.floor(i / 10) * 21,
          capture
            ? i < (stage === 0 ? 10 : 5)
              ? rose
              : blue
            : diverse
              ? [teal, blue, rose, gold][stage === 0 ? Math.floor(i / 10) : i < 37 ? 0 : i - 36]!
              : teal
        )
      })}
      {label(
        270,
        219,
        capture
          ? stage === 0
            ? '10 marks in 40 fish · estimate 200'
            : stage === 1
              ? 'Trap avoidance · 5 marked fish in the second catch'
              : '50 originally marked × 40 caught ÷ 5 = 400 estimated'
          : diverse
            ? stage === 0
              ? '10 · 10 · 10 · 10'
              : stage === 1
                ? '37 · 1 · 1 · 1'
                : 'Both sites have four species. Their evenness differs.'
            : school
              ? 'Group positions alone cannot identify a leader'
              : `${n} fish in the pond`
      )}
    </>
  )
}

export function Plant({ stage, progress }: Scene) {
  return (
    <>
      {label(270, 35, 'Stoma viewed from the leaf surface')}
      {series(2, (i) => (
        <path
          d={`M270 68 q${(i ? 1 : -1) * 117} 7 ${(i ? 1 : -1) * 75} 93 q${(i ? -1 : 1) * 24} 38 ${(i ? -1 : 1) * 75} 12 q${(i ? 1 : -1) * (stage === 0 ? mix(62, 6, progress) : 6)} -56 0 -105Z`}
          fill="#90be7f"
          stroke={teal}
          strokeWidth="3"
        />
      ))}
      {stage > 0 && series(stage === 1 ? 3 : 1, (i) => dot(260 + i * 8, 92 - (progress + i / 4) * 35, 3, blue))}
      {label(
        270,
        221,
        [
          'Loss of guard-cell turgor narrows the pore',
          'Fewer water molecules escape',
          'Lower transpiration weakens the pull on xylem water',
        ][stage]!,
        ink,
        14
      )}
    </>
  )
}
