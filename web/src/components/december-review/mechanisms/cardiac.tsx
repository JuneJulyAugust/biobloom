import { useId } from 'react'
import { type Scene, blue, ink, label, mix, phase, rose, teal } from './drawing'

type Point = readonly [number, number]
type Stop = { name: string; point: Point }
const stop = (name: string, x: number, y: number): Stop => ({ name, point: [x, y] })
// Coordinates are percentages of Vander Figure 12.9. The inset below shows its central cutaway.
const heart = (name: string, x: number, y: number) => stop(name, 138 + (x - 30) * 4, 5 + y * 2.16)
const cava = heart('Inferior vena cava', 38.2, 82)
const atrium = heart('Right atrium', 39.4, 48)
const ventricle = heart('Right ventricle', 46.7, 71.9)
const leftAtrium = heart('Left atrium', 55.8, 41.7)
const leftVentricle = heart('Left ventricle', 61.1, 68.4)
const aorticValve = heart('Aortic valve', 50.7, 45.7)
const aorticRoot = heart('Aortic root', 45.9, 42)
const lungIn = stop('Pulmonary capillaries', 404, 64)
const lungOut = stop('Oxygenated blood', 442, 102)
const bodyIn = stop('Systemic arteries', 90, 74)
const bodyOut = stop('Systemic veins', 65, 140)

const pulmonaryRoute: Stop[][] = [
  [cava, heart('Inferior vena cava', 37.5, 63), atrium, heart('Tricuspid valve', 41, 55.3), ventricle],
  [
    ventricle,
    heart('Right ventricular outflow', 46.2, 60.3),
    heart('Pulmonary valve', 45.6, 51.9),
    heart('Pulmonary trunk', 49.2, 37),
    heart('Pulmonary artery', 59.4, 28.6),
    lungIn,
  ],
  [
    lungIn,
    stop('Lung gas exchange', 429, 56),
    stop('Lung gas exchange', 454, 75),
    lungOut,
    heart('Pulmonary veins', 61.5, 34.7),
    leftAtrium,
  ],
  [leftAtrium, heart('Mitral valve', 56.6, 46.3), leftVentricle],
  [
    leftVentricle,
    heart('Left ventricular outflow', 57, 58),
    aorticValve,
    aorticRoot,
    heart('Ascending aorta', 44.3, 29),
    heart('Aortic arch', 49.6, 21.8),
    stop('Aorta to body', 156, 36),
    stop('Aorta to body', 109, 42),
    bodyIn,
  ],
  [
    bodyIn,
    stop('Systemic capillaries', 62, 83),
    stop('Tissue gas exchange', 49, 106),
    bodyOut,
    stop('Systemic veins', 103, 177),
    cava,
  ],
]
const pulmonaryOnly = [
  [atrium, heart('Tricuspid valve', 41, 55.3), ventricle],
  pulmonaryRoute[1]!,
  pulmonaryRoute[2]!,
]
const wall = heart('Myocardial capillaries', 67.5, 70)
const coronaryRoute = [
  [
    aorticRoot,
    heart('Coronary ostium', 46.2, 42.6),
    heart('Coronary artery', 56.5, 40.4),
    heart('Coronary arteriole', 65.3, 56),
  ],
  [heart('Coronary arteriole', 65.3, 56), heart('Myocardial capillaries', 67.3, 65.5), wall],
  [wall, heart('Cardiac vein', 63.1, 73), heart('Coronary sinus (posterior)', 48.4, 52), atrium],
]

function positionOnRoute(stops: Stop[], progress: number) {
  const lengths = stops
    .slice(1)
    .map(({ point }, i) => Math.hypot(point[0] - stops[i]!.point[0], point[1] - stops[i]!.point[1]))
  let distance = phase((progress - 0.04) / 0.84) * lengths.reduce((sum, length) => sum + length, 0)
  let segment = 0
  while (segment < lengths.length - 1 && distance > lengths[segment]!) distance -= lengths[segment++]!
  const from = stops[segment]!,
    to = stops[segment + 1]!
  const fraction = phase(distance / lengths[segment]!)
  return {
    x: mix(from.point[0], to.point[0], fraction),
    y: mix(from.point[1], to.point[1], fraction),
    landmark: fraction < 0.5 ? from.name : to.name,
  }
}

export function Heart({ id, stage, progress }: Scene) {
  const paint = useId()
  const coronary = id === 'coronary'
  const short = id === 'heart'
  const route = coronary ? coronaryRoute : short ? pulmonaryOnly : pulmonaryRoute
  const stops = route[stage]!
  const parcel = positionOnRoute(stops, progress)
  const oxygen = coronary
    ? stage === 0
      ? 1
      : stage === 1
        ? 1 - progress
        : 0
    : stage < 2
      ? 0
      : stage === 2
        ? phase(progress * 2.4 - 0.14)
        : stage === 5
          ? 1 - phase(progress * 2.4 - 0.18)
          : 1
  const cellPaint = `rgb(${Math.round(119 + oxygen * 99)},${Math.round(41 + oxygen * 24)},${Math.round(67 - oxygen * 10)})`
  return (
    <g>
      <defs>
        <radialGradient id={paint}>
          <stop stopColor={cellPaint} />
          <stop offset=".37" stopColor={cellPaint} />
          <stop offset=".7" stopColor={oxygen > 0.5 ? '#fb9584' : '#d58b99'} />
          <stop offset="1" stopColor={cellPaint} />
        </radialGradient>
      </defs>
      <rect width="540" height="245" fill="#fffefa" />
      <svg x="138" y="5" width="180" height="202" viewBox="30 0 45 93.5185" preserveAspectRatio="none">
        <image href="/review/textbooks/vander-12-9.webp" width="100" height="100" preserveAspectRatio="none" />
      </svg>
      {!coronary && (
        <>
          <path
            d="M425 35 Q407 16 393 48 Q374 77 385 112 Q398 129 422 108 L432 71 Q433 114 448 120 Q477 136 475 107 Q471 66 446 42 Q434 26 432 50Z"
            fill="#f7e2df"
            stroke="#d2a5a8"
          />
          <path d="M431 32 V59 l-22 24 m22 -24 22 28" fill="none" stroke="#c6aaa4" strokeWidth="5" />
          {label(430, 21, 'Lungs', ink, 15)}
          {!short && (
            <>
              <path
                d="M35 80 Q55 60 101 71 Q124 95 110 137 Q78 162 38 138 Q27 120 35 80Z"
                fill="#f5ebd8"
                stroke="#d5c3a1"
              />
              {label(72, 58, 'Body tissues', ink, 14)}
            </>
          )}
        </>
      )}
      {route.map((leg, i) => (
        <polyline
          key={i}
          points={leg.map((s) => s.point.join(',')).join(' ')}
          fill="none"
          stroke={coronary ? (i === 2 ? blue : rose) : i < 2 ? blue : i === 5 ? teal : rose}
          strokeWidth={i === stage ? 4 : 1.6}
          opacity={i === stage ? 0.7 : 0.28}
          strokeDasharray={i === stage ? undefined : '3 3'}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      <g data-parcel={parcel.landmark} transform={`translate(${parcel.x} ${parcel.y})`}>
        <circle r="10" fill="#fff" opacity=".85" />
        <ellipse
          rx="8"
          ry="5.7"
          fill={`url(#${paint})`}
          stroke="#7c3846"
          strokeWidth="1.15"
          transform="rotate(-24)"
        />
      </g>
      {coronary && (
        <>
          {label(418, 62, 'Heart muscle', rose, 15)}
          {label(418, 85, 'Coronary circulation', ink, 12)}
          {label(418, 111, 'Coronary route shown', ink, 12)}
          {label(418, 127, 'in projection', ink, 12)}
        </>
      )}
      {!coronary && (
        <>
          {label(426, 158, oxygen > 0.5 ? 'O₂-rich blood' : 'O₂-poor blood', rose, 13)}
          {label(426, 177, 'Track the red cell', ink, 12)}
        </>
      )}
      <rect y="214" width="540" height="31" fill="#e3efe9" />
      {label(12, 235, parcel.landmark, ink, 15, 'start')}
      {label(527, 235, 'Vander · Fig. 12.9', ink, 12, 'end')}
    </g>
  )
}

const excitationPanels = [
  { x: 261, width: 514, name: 'SA node fires', wave: 'P wave begins' },
  { x: 836, width: 515, name: 'Atria depolarize', wave: 'P wave ends · AV nodal delay' },
  { x: 1422, width: 525, name: 'Ventricular activation begins', wave: 'QRS complex begins' },
  { x: 2005, width: 520, name: 'Ventricles depolarize', wave: 'QRS complex ends' },
  { x: 2597, width: 518, name: 'Ventricles repolarize', wave: 'T wave' },
]
export function Excitation({ stage, progress }: Scene) {
  const frame = excitationPanels[stage]!
  const waves = [
    'M24 191 H68 Q75 191 83 180',
    'M83 180 Q91 168 100 184 Q105 191 116 191 H190',
    'M190 191 L197 198 L207 149',
    'M207 149 L215 210 L225 191',
    'M225 191 H334 Q348 191 359 176 Q371 158 387 175 Q399 191 416 191 H518',
  ]
  const panel = (i: number, opacity: number) => (
    <svg
      x={112 - (excitationPanels[i]!.width * 145) / (2 * 568)}
      y="6"
      width={(excitationPanels[i]!.width * 145) / 568}
      height="145"
      viewBox={`${excitationPanels[i]!.x} 545 ${excitationPanels[i]!.width} 568`}
      opacity={opacity}
    >
      <image
        href="/review/physiology/vander-12-14-cardiac-excitation.webp"
        x="0"
        y="0"
        width="3332"
        height="2086"
      />
    </svg>
  )
  return (
    <g>
      <rect width="540" height="245" fill="white" />
      {stage > 0 && progress < 1 / 3 && panel(stage - 1, 1 - phase(progress * 3))}
      {panel(stage, stage ? phase(progress * 3) : 1)}
      {label(211, 51, frame.name, ink, 17, 'start')}
      {label(211, 81, frame.wave, teal, 15, 'start')}
      {label(211, 111, 'Yellow tissue is depolarized.', ink, 13, 'start')}
      {waves.map((shape, i) => (
        <g key={shape}>
          <path d={shape} stroke="#d7dfda" strokeWidth="3" fill="none" />
          {i <= stage && (
            <path
              d={shape}
              pathLength="1"
              strokeDasharray={i === stage ? `${phase(progress / 0.85)} 2` : undefined}
              stroke={teal}
              strokeWidth="4"
              fill="none"
            />
          )}
        </g>
      ))}
      {label(270, 231, 'Electrical activity over one heartbeat', ink, 14)}
    </g>
  )
}
