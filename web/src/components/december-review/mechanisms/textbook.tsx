import { type Scene, blue, dot, gold, ink, label, mix, phase, series, teal } from './drawing'

// Positions are percentages of the cited figure, with the origin in its top left corner.
// An open ring guides the reader across a figure. A filled marker traces physical movement.
type Point = readonly [number, number]
type Figure = { src: string; width: number; height: number; credit: string }
type Frame = { figure?: Figure; center: Point; width: number; track: readonly Point[]; name: string }
type Plate = Figure & { movement?: boolean; frames: Frame[] }
const frame = (center: Point, width: number, name: string, ...track: Point[]): Frame => ({
  center,
  width,
  name,
  track,
})

const plates: Record<string, Plate> = {
  coupled: {
    src: '/review/textbooks/alberts-14-18.webp',
    width: 1397,
    height: 694,
    credit: 'Alberts · Fig. 14–18',
    movement: true,
    frames: [
      frame(
        [50, 43],
        111,
        'Electrons reach O₂ at complex IV',
        [16.7, 63],
        [21, 58],
        [24, 56],
        [25.5, 46],
        [31, 40],
        [39, 37],
        [49.8, 37],
        [66.2, 37],
        [67.1, 30],
        [73.6, 26.5],
        [80.6, 28],
        [85, 38.5],
        [88, 44],
        [92.5, 58]
      ),
      frame([60, 32], 95, 'H⁺ moves from matrix to crista space', [60.6, 60.8], [60.6, 38], [60.6, 6.6]),
      {
        ...frame(
          [50, 53],
          350,
          'H⁺ returns through ATP synthase',
          [71, 34.4],
          [62, 42],
          [58, 52.7],
          [59, 58],
          [66, 64],
          [75, 68]
        ),
        figure: {
          src: '/review/textbooks/alberts-14-3.webp',
          width: 837,
          height: 1798,
          credit: 'Alberts · Fig. 14–3',
        },
      },
    ],
  },
  leaf: {
    src: '/api/content-assets/raw/campbell-12e/figures/page_0771_fig_1.png',
    width: 2246,
    height: 1295,
    credit: 'Campbell · Fig. 35.18',
    frames: [
      frame([83, 49], 54, 'Upper epidermis over palisade cells', [84, 42], [84, 51]),
      frame([84, 69], 51, 'Air spaces between spongy cells', [85, 72], [82, 65]),
      frame([24, 70], 55, 'Leaf vein in cross-section', [22, 67], [22, 74]),
    ],
  },
  unload: {
    src: '/api/content-assets/raw/campbell-12e/figures/page_0948_fig_2.png',
    width: 1055,
    height: 754,
    credit: 'Campbell · Fig. 42.31b',
    frames: [
      frame([40, 59], 112, 'Hold oxygen pressure at 40 mmHg', [38.7, 82], [38.7, 35.7]),
      frame([40, 34], 90, 'At the same pressure, compare the two curves', [38.7, 29.2], [38.7, 36.1]),
      frame([36, 40], 105, 'Lower pH leaves fewer sites occupied', [38.7, 36.1], [15.1, 36.1]),
    ],
  },
  'meiosis-one': {
    src: '/review/textbooks/pierce-8-18.webp',
    width: 1501,
    height: 1118,
    credit: 'Pierce · Fig. 8.18',
    frames: [
      frame([12, 26], 66, 'One pair of replicated homologs', [6.1, 29]),
      frame([19, 24], 77, 'Both homologs enter one daughter cell', [19, 20]),
      frame([30.5, 30], 79, 'Two disomic and two nullisomic gametes', [30, 14], [30, 23], [30, 35], [30, 44]),
    ],
  },
  'meiosis-two': {
    src: '/review/textbooks/pierce-8-18.webp',
    width: 1501,
    height: 1118,
    credit: 'Pierce · Fig. 8.18',
    frames: [
      frame([15, 79], 87, 'Homologs segregate at the first division', [6, 80], [19, 70]),
      frame([26, 70], 79, 'Sisters enter the same gamete', [19, 70], [30.5, 65]),
      frame([30, 83], 84, 'Two normal gametes in the other branch', [30, 85], [30, 95]),
    ],
  },
  'cortisol-high': {
    src: '/review/textbooks/vander-11-25.webp',
    width: 1009,
    height: 1441,
    credit: 'Adapted · Vander Fig. 11.25',
    frames: [
      frame([52, 74], 103, 'Adrenal cortex releases cortisol', [52, 69], [52, 80]),
      frame([24, 49], 175, 'Cortisol inhibits upstream secretion', [19, 81], [9, 81], [9, 41], [9, 13], [14, 13]),
      frame([51, 47], 109, 'Pituitary ACTH output falls', [53, 42], [53, 55]),
    ],
  },
  meal: {
    src: '/review/textbooks/vander-16-9.webp',
    width: 1061,
    height: 1002,
    credit: 'Vander · Fig. 16.9',
    frames: [
      frame([48, 19], 99, 'Glucose rises after absorption', [48, 14]),
      frame([48, 37], 110, 'Beta cells secrete insulin', [48, 30], [48, 46]),
      frame(
        [50, 77],
        114,
        'Muscle, fat and liver restore glucose balance',
        [24, 67],
        [25, 80],
        [43, 81],
        [43, 89]
      ),
    ],
  },
  pore: {
    movement: true,
    src: '/review/textbooks/alberts-24-8.webp',
    width: 1303,
    height: 627,
    credit: 'Alberts · Fig. 24–8',
    frames: [
      frame([38, 42], 75, 'C5b–7 anchors to the membrane', [37.5, 35], [44, 43]),
      frame([63, 51], 82, 'C9 joins membrane-bound C5b–8', [63.8, 16], [64.1, 38.5], [68.2, 53], [70.5, 74]),
      frame([66, 68], 63, 'Solute crosses the channel', [67, 54], [67, 87]),
    ],
  },
  photosystem: {
    movement: true,
    src: '/api/content-assets/raw/campbell-12e/figures/page_0196_fig_1.png',
    width: 1074,
    height: 1365,
    credit: 'Campbell · Fig. 10.12',
    frames: [
      frame([38, 43], 94, 'Photon reaches an antenna pigment', [18, 29], [24, 34], [29, 39], [34, 43], [42, 49]),
      frame(
        [49, 60],
        87,
        'Excitation reaches the special pair',
        [42, 49],
        [37, 57],
        [44, 62],
        [37, 68],
        [44, 71],
        [55, 70]
      ),
      frame([57, 61], 78, 'An electron reaches the acceptor', [57, 70], [57, 54]),
    ],
  },
  smear: {
    src: '/review/textbooks/vander-18-1.webp',
    width: 1087,
    height: 877,
    credit: 'Vander · Fig. 18.1',
    frames: [
      frame([34, 40], 100, 'Erythrocyte · central pallor', [15, 36]),
      frame([58, 35], 66, 'Neutrophil · segmented nucleus', [62, 34]),
      frame([70, 42], 57, 'Lymphocyte · dense nucleus', [74, 40]),
    ],
  },
  recruit: {
    movement: true,
    src: '/review/textbooks/vander-18-2.webp',
    width: 1501,
    height: 785,
    credit: 'Vander · Fig. 18.2',
    frames: [
      frame([14, 25], 65, 'Injured tissue releases local signals', [13.7, 22]),
      frame([39, 45], 55, 'Neutrophil contacts endothelium', [41, 44]),
      frame([63, 34], 60, 'Neutrophil crosses into tissue', [69, 44], [67, 41], [62, 36], [62, 30]),
    ],
  },
  interferon: {
    movement: true,
    src: '/review/textbooks/vander-18-8.webp',
    width: 1501,
    height: 526,
    credit: 'Vander · Fig. 18.8',
    frames: [
      frame([24, 46], 51, 'A cell releases type I interferon', [26, 37], [32.8, 44]),
      frame([43, 55], 51, 'Interferon binds a neighboring cell', [32.7, 49], [37.3, 61]),
      frame([64, 52], 59, 'The responding cell makes antiviral proteins', [60, 59]),
    ],
  },
  detachment: {
    src: '/review/textbooks/vander-9-15.webp',
    width: 1501,
    height: 1125,
    credit: 'Vander · Fig. 9.15',
    frames: [
      frame([52, 71], 56, 'Myosin remains attached after the stroke', [55.8, 65]),
      frame([81, 71], 49, 'Rigor · the head stays bound', [87, 65.4]),
      frame([20, 70], 51, 'ATP-bound myosin detaches', [24.5, 67.8]),
    ],
  },
  'water-channel': {
    movement: true,
    src: '/review/textbooks/vander-14-16.webp',
    width: 1087,
    height: 846,
    credit: 'Vander · Fig. 14.16',
    frames: [
      frame([59, 44], 97, 'Vasopressin binds on the blood-facing side', [83, 35], [74, 35]),
      frame([30, 65], 82, 'Water enters through apical aquaporin 2', [8, 68.4], [17, 68.4], [24, 68.4]),
      frame([60, 69], 89, 'Water leaves into the interstitium', [37, 67.5], [61, 67.5], [70.2, 67.5], [78, 67.5]),
    ],
  },
  glycolysis: {
    src: '/review/textbooks/alberts-2-46.webp',
    width: 1159,
    height: 1755,
    credit: 'Alberts · Fig. 2–46',
    frames: [
      frame([46, 24], 110, 'Two ATP investments per glucose', [36, 19], [36, 29]),
      frame([48, 62], 106, 'One NADH forms on each triose branch', [34, 67], [24, 67]),
      frame([48, 79], 114, 'Two ATP-forming steps per branch', [34, 71.8], [34, 84.7]),
    ],
  },
  calvin: {
    src: '/review/textbooks/alberts-14-41.webp',
    width: 1280,
    height: 1442,
    credit: 'Alberts · Fig. 14–41',
    frames: [
      frame([51, 17], 109, 'CO₂ enters through Rubisco', [50, 5], [50, 15], [63, 18]),
      frame([74, 45], 97, 'ATP and NADPH support reduction', [74, 26], [80, 37], [81, 46], [78, 56], [71, 62]),
      frame(
        [28, 46],
        118,
        'Five triose phosphates regenerate RuBP',
        [29, 64],
        [22, 56],
        [18, 44],
        [19, 34],
        [24, 26]
      ),
    ],
  },
  'source-load': {
    movement: true,
    src: '/api/content-assets/raw/campbell-12e/figures/page_0801_fig_1.png',
    width: 602,
    height: 1214,
    credit: 'Campbell · Fig. 36.17',
    frames: [
      frame([60, 19], 112, 'Sucrose enters the sieve tube', [87, 20], [70, 20], [56, 20]),
      frame([41, 22], 115, 'Water crosses from xylem into phloem', [16, 21.5], [34, 21.5], [52, 21.5]),
      frame([58, 53], 250, 'Pressure drives sap from source to sink', [59, 27], [59, 48], [59, 68], [59, 87]),
    ],
  },
}

// During manual stepping the camera and marker settle on the endpoint. Pausing freezes both.
function pointAlong(track: readonly Point[], t: number): Point {
  if (track.length === 1) return track[0]!
  const step = t * (track.length - 1),
    i = Math.min(Math.floor(step), track.length - 2)
  return [mix(track[i]![0], track[i + 1]![0], step - i), mix(track[i]![1], track[i + 1]![1], step - i)]
}

// Vander shows the normal response to stress. This case changes the independent variable
// to adrenal cortisol secretion, so the upstream signs drawn on the plate must change too.
function CortisolFeedbackLabels({ stage }: { stage: number }) {
  const rows = [
    {
      y: 14.8,
      h: 6.3,
      title: 'Hypothalamus',
      value: stage ? '↓ CRH secretion' : 'CRH secretion',
      color: '#dcdaed',
    },
    { y: 29, h: 6.3, title: 'Portal circulation', value: stage ? '↓ CRH' : 'CRH', color: '#fce2c5' },
    {
      y: 42.9,
      h: 6.3,
      title: 'Anterior pituitary',
      value: stage === 2 ? '↓ ACTH secretion' : 'ACTH secretion',
      color: '#dcdaed',
    },
    { y: 55.7, h: 4, title: '', value: stage === 2 ? '↓ Plasma ACTH' : 'Plasma ACTH', color: '#fce2c5' },
  ]
  return (
    <g>
      {rows.map(({ y, h, title, value, color }) => {
        const cy = y * 14.41
        return (
          <g key={y}>
            <rect x="210" y={cy - h * 7.205} width="662" height={h * 14.41} fill={color} />
            {title && label(534, cy - 4, title, ink, 29)}
            {label(534, cy + (title ? 29 : 9), value, teal, 30)}
          </g>
        )
      })}
    </g>
  )
}

export function TextbookSequence({ id, stage, progress }: Scene) {
  const sequence = plates[id]!
  const current = sequence.frames[stage]!
  const plate = current.figure ?? sequence
  const last = sequence.frames[Math.max(0, stage - 1)]!
  const previous = current.figure === last.figure ? last : current
  const time = phase(progress / 0.33),
    ease = time * time * (3 - 2 * time)
  const pore = id === 'pore'
  const synthase = id === 'coupled' && stage === 2
  const displayWidth = pore || synthase ? 365 : 540,
    displayHeight = 207
  const width = (mix(previous.width, current.width, ease) * plate.width) / 100
  const height = (width * displayHeight) / displayWidth
  const [px, py] = pointAlong(current.track, phase((progress - 0.22) / 0.63))
  const x = (px * plate.width) / 100,
    y = (py * plate.height) / 100,
    r = width * 0.027
  // Keep the tracked landmark inside the camera while following long vertical pathways.
  const follow = (center: number, point: number, span: number) =>
    Math.min(Math.max(center, point - span * 0.37), point + span * 0.37)
  const cx = follow((mix(previous.center[0], current.center[0], ease) * plate.width) / 100, x, width)
  const cy = follow((mix(previous.center[1], current.center[1], ease) * plate.height) / 100, y, height)
  const tracking = sequence.movement && current.track.length > 1
  return (
    <g data-textbook={plate.src}>
      <rect width="540" height="245" fill="white" />
      <svg
        width={displayWidth}
        height={displayHeight}
        viewBox={`${cx - width / 2} ${cy - height / 2} ${width} ${height}`}
      >
        <image href={plate.src} width={plate.width} height={plate.height} />
        {id === 'cortisol-high' && <CortisolFeedbackLabels stage={stage} />}
        <g opacity={stage === 0 ? 1 : phase(progress / 0.22)}>
          <circle cx={x} cy={y} r={r} fill="none" stroke="white" strokeWidth={r * 0.32} />
          <circle cx={x} cy={y} r={r} fill="none" stroke={tracking ? '#a45311' : teal} strokeWidth={r * 0.14} />
          {tracking &&
            dot(
              x,
              y,
              r * 0.38,
              (id === 'photosystem' && stage === 2) || (id === 'coupled' && stage === 0) ? blue : gold
            )}
        </g>
      </svg>
      {synthase && (
        <g>
          <rect x="365" width="175" height={displayHeight} fill="#edf3e7" />
          {label(452, 35, 'Matrix side', ink, 16)}
          {label(452, 72, 'ADP + phosphate', teal, 15)}
          <path d="M452 86 v45 m-6 -7 6 7 6 -7" fill="none" stroke={teal} strokeWidth="2.5" />
          {label(452, 159, 'ATP', teal, 22)}
          {label(452, 187, 'Catalytic head', ink, 13)}
        </g>
      )}
      {pore && (
        <g>
          <rect x="365" width="175" height={displayHeight} fill="#edf3e7" />
          {label(450, 28, 'Pore from above', ink, 15)}
          <ellipse cx="451" cy="108" rx="59" ry="54" fill="#d7e4ca" />
          {series(21, (i) => {
            const start = stage === 0 ? -3 : stage === 1 ? 3 : 21
            const count =
              stage === 0 ? Math.max(0, start + 6 * progress) : stage === 1 ? start + 18 * progress : start
            if (i >= count) return null
            const angle = (2 * Math.PI * i) / 21
            return dot(451 + 39 * Math.cos(angle), 108 + 34 * Math.sin(angle), 6.4, i < 3 ? '#526a3f' : '#87a64e')
          })}
          {stage === 2 && series(3, (i) => dot(441 + i * 9, 98 + ((progress + i / 3) % 1) * 17, 3, blue))}
          {label(451, 181, ['Anchor', 'C9 joins the arc', 'Open channel'][stage]!, teal, 14)}
        </g>
      )}
      <rect y="207" width="540" height="38" fill="#edf2eb" />
      {label(12, 230, current.name, ink, 14, 'start')}
      {label(530, 230, plate.credit, teal, 11, 'end')}
    </g>
  )
}
