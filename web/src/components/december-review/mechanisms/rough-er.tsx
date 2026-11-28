import { type Scene, phase, mix } from './drawing'

function callout(x: number, y: number, w: number, text: string, toX: number, toY: number) {
  return (
    <g>
      <path d={`M${x + w / 2} ${y + 10} L${toX} ${toY}`} stroke="white" fill="none" strokeWidth="1.6" />
      <circle cx={toX} cy={toY} r="3" stroke="white" fill="#275254" />
      <rect x={x} y={y} width={w} height="22" rx="5" fill="#102631" fillOpacity=".9" />
      <text x={x + w / 2} y={y + 15.5} fill="#fff9e9" fontSize="13" textAnchor="middle">
        {text}
      </text>
    </g>
  )
}
export function RoughER({ stage, progress }: Scene) {
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const zoom =
    stage === 0 ? mix(1, 1.16, smooth(progress)) : stage === 1 ? mix(1.16, 2.35, smooth(progress)) : 2.35
  const transition = stage < 2 ? 0 : stage === 2 ? smooth(phase(progress / 0.33)) : 1
  const length =
    stage < 2 ? 0 : stage === 2 ? phase((progress - 0.33) / 0.67) * 0.52 : mix(0.52, 1, phase(progress / 0.76))
  const release = stage === 3 ? smooth(phase((progress - 0.76) / 0.24)) : 0
  // Ribosome coordinates refer to the chosen particle on the wide illustrated plate.
  const target = [369, 121]
  const peptide = 'M263 134 C259 146 271 158 264 177 S258 199 274 205 S301 194 305 211 S323 229 335 213'
  return (
    <g>
      {transition < 1 && (
        <g
          transform={`translate(${target[0]} ${target[1]}) scale(${zoom}) translate(${-target[0]} ${-target[1]})`}
        >
          <image href="/review/labs/rough-er-cisternae.webp" width="540" height="245" preserveAspectRatio="none" />
        </g>
      )}
      {stage === 0 && callout(13, 13, 112, 'Nuclear envelope', 118, 108)}
      {stage === 1 && callout(218, 25, 122, 'Bound ribosomes', target[0]!, target[1]!)}
      {stage >= 2 && (
        <g opacity={transition}>
          <image href="/review/labs/rough-er-ribosome.webp" width="540" height="245" preserveAspectRatio="none" />
          {callout(13, 15, 72, 'Cytosol', 119, 75)}
          {callout(382, 100, 127, 'Protein channel', 281, 164)}
          <path d="M53 94 C105 60 138 134 184 106 S223 92 233 91" stroke="#87bbf6" strokeWidth="3.5" fill="none" />
          {Array.from({ length: 9 }, (_, i) => (
            <circle
              key={i}
              cx={60 + ((i * 17 + progress * 17) % 153)}
              cy={97 - 8 * Math.cos((i + progress) * 0.68)}
              r="2.4"
              fill="#a5cff9"
            />
          ))}
          <text x="52" y="70" fill="white" fontSize="13">
            mRNA
          </text>
          <path
            d={peptide}
            transform={`translate(0 ${release * 14})`}
            pathLength="1"
            stroke="#f9e9a1"
            strokeWidth="4.2"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`0 ${release * 0.39} ${Math.max(0, length - release * 0.39)} 2`}
          />
          <text x="20" y="223" fill="white" fontSize="15" fontWeight="600">
            ER lumen
          </text>
          {stage === 3 && (
            <text x="362" y="213" fill="white" fontSize="13">
              {release > 0.7 ? 'Released protein' : 'Growing chain'}
            </text>
          )}
        </g>
      )}
    </g>
  )
}
