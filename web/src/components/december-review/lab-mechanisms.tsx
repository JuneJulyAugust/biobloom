import type { ComponentType } from 'react'
import type { Scene } from './mechanisms/drawing'
import { Biochemistry, MembraneEnergy, MolecularCase, Cargo } from './mechanisms/molecular'
import {
  Neural,
  Kidney,
  Sarcomere,
  ImmuneResponse,
  Brain,
  HormoneResponse,
  CapillaryExchange,
} from './mechanisms/physiology'
import { Heart, Excitation } from './mechanisms/cardiac'
import { Ecology, Chromosomes, Plant } from './mechanisms/organisms'

import { TextbookSequence } from './mechanisms/textbook'
import { RoughER } from './mechanisms/rough-er'

const illustrations: Record<string, ComponentType<Scene>> = {
  pore: TextbookSequence,
  photosystem: TextbookSequence,
  startle: Neural,
  adrenal: Neural,
  smear: TextbookSequence,
  leaf: TextbookSequence,
  heart: Heart,
  coronary: Heart,
  excitation: Excitation,
  'rough-er': RoughER,
  pulmonary: Heart,
  glycolysis: TextbookSequence,
  cycle: Biochemistry,
  calvin: TextbookSequence,
  histidine: Biochemistry,
  codon: Biochemistry,
  'code-change': Biochemistry,
  dilution: Biochemistry,
  'cell-size': Biochemistry,
  'salt-loss': Kidney,
  'adrenal-source': Kidney,
  'water-channel': TextbookSequence,
  sliding: Sarcomere,
  detachment: TextbookSequence,
  'z-disc': Sarcomere,
  'meiosis-one': TextbookSequence,
  'meiosis-two': TextbookSequence,
  map: Chromosomes,
  unaffected: Chromosomes,
  viability: Chromosomes,
  penetrance: Chromosomes,
  imprint: Chromosomes,
  coupled: TextbookSequence,
  leak: MembraneEnergy,
  'light-block': MembraneEnergy,
  clock: Brain,
  cerebellum: Brain,
  meal: TextbookSequence,
  fast: HormoneResponse,
  'low-insulin': HormoneResponse,
  'cortisol-high': TextbookSequence,
  'calcium-low': HormoneResponse,
  'carbon-dioxide': HormoneResponse,
  secretion: Cargo,
  sorting: Cargo,
  'quality-control': Cargo,
  'source-load': TextbookSequence,
  'close-stomata': Plant,
  sickle: MolecularCase,
  salvage: MolecularCase,
  'rna-stability': MolecularCase,
  activity: MolecularCase,
  fluid: CapillaryExchange,
  lipids: CapillaryExchange,
  exchange: CapillaryExchange,
  unload: TextbookSequence,
  tag: ImmuneResponse,
  signal: ImmuneResponse,
  'class-switch': ImmuneResponse,
  neutrophil: ImmuneResponse,
  'natural-killer': ImmuneResponse,
  presentation: ImmuneResponse,
  interferon: TextbookSequence,
  recruit: TextbookSequence,
  drain: ImmuneResponse,
  clot: ImmuneResponse,
  budget: Ecology,
  inverted: Ecology,
  tutor: Ecology,
  school: Ecology,
  'rock-shore': Ecology,
  'two-effects': Ecology,
  'population-gain': Ecology,
  capture: Ecology,
  diversity: Ecology,
  founders: Ecology,
  migration: Ecology,
  selection: Ecology,
}

export function MechanismScene({ id, stage, progress, title }: Scene & { title: string }) {
  const Illustration = illustrations[id]
  if (!Illustration) throw new Error(`Missing lab illustration for ${id}`)
  return (
    <svg
      className="labMechanismScene"
      viewBox="0 0 540 245"
      role="img"
      aria-label={title}
      data-scene={id}
      data-stage={stage}
    >
      <title>{title}</title>
      <Illustration id={id} stage={stage} progress={progress} />
    </svg>
  )
}
