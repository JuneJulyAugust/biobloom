import { classOrder2025 } from '@/content/mocks/open-class-order-2025'
import type { MockQuestion } from './open-mock'

// February 6 paper and accompanying key from the course schedule. Reuse identical bank content.
const classKey = 'EBCBDEDCDBCCDBBCECDDAAEADBBCBBDACBAACECBBABACBBBAE'

const variants: Record<number, { prompt?: string; choices?: string[] }> = {
  1: {
    prompt: 'Which enzyme in the Krebs cycle directly catalyzes the step that generates GTP?',
    choices: ['Pyruvate dehydrogenase.', 'Pyruvate carboxylase.', 'Malate dehydrogenase.', 'Isocitrate dehydrogenase.', 'Succinyl-CoA synthetase.'],
  },
  3: {
    prompt: 'Zhu wants to replace leucine at position 39 in the GG transporter. Which amino acid is charged at physiological pH while remaining as similar as possible to leucine in size and shape?',
    choices: ['Serine.', 'Cysteine.', 'Asparagine Aspartic acid.', 'Glutamic acid.', 'Proline.'],
  },
  5: { choices: ['2.', '4.', '8.', '16.', '32.'] },
  7: {
    prompt: 'For the peptide PERCHANCE, consider the RNA pattern below. N stands for any nucleotide, R for a purine and Y for a pyrimidine. How many different sequences fit this pattern?\n\n**CCN GAR CGN UGY CAY GCN AAY UGY GAR**',
    choices: ['512.', '1,024.', '2,048.', '4,096.', '8,192.'],
  },
  9: {
    prompt: 'In the Capybanana pathway, the Capybara ligand binds the Banana receptor. A kinase cascade then moves the transcription factor Orange from the cytoplasm into the nucleus. Richard makes a phosphomimetic by replacing every serine on Orange with aspartic acid. Where should Orange be found without and with Capybara?',
    choices: ['Cytoplasm in both conditions.', 'Cytoplasm without Capybara and nucleus with it.', 'Nucleus without Capybara and cytoplasm with it.', 'Nucleus in both conditions.', 'Uniform throughout the cell in both conditions.'],
  },
  10: {
    prompt: 'Which changes increase the oxygen affinity of hemoglobin?\n\nI. Blood CO₂ concentration increases.\n\nII. Altitude increases.\n\nIII. Fetal hemoglobin is present.\n\nIV. Fe²⁺ in hemoglobin is replaced by Fe³⁺.',
    choices: ['I, II.', 'II, III.', 'I, II, III.', 'I, II, IV.', 'II, III, IV.'],
  },
  11: {
    prompt: 'Which Everything Bagel ingredient does NOT come from a monocot?',
    choices: ['Garlic flakes.', 'Onion flakes.', 'Poppy seeds.', 'Cornmeal.', 'Wheat flour.'],
  },
  14: {
    prompt: 'An oak has a circumference of 282.6 cm near its base. Its annual rings average 0.5 cm wide and its bark is 2 cm thick. Which statement is correct?\n\n![Oak trunk cross section](/mocks/class-2025-14.jpeg)\n\n*Figure 14. Oak tree trunk cross section. Atahan Durbas.*',
    choices: ['All annual rings might have the same width over the years.', 'The lighter portions correspond to wide vessels formed during spring and summer growth.', 'Bark forms from each year’s new xylem.', 'The tree is approximately 90 years old.', 'Annual rings do not vary in width during a year.'],
  },
  18: {
    prompt: 'A plant flowers when its light period exceeds 13 hours. Which statements are TRUE?\n\nI. During a 12-hour night, a flash of red light followed by far-red light will cause flowering.\n\nII. Removing the chromophore from the phytochrome apoprotein means the plant will never flower.\n\nIII. The Pr form of phytochrome absorbs maximally near 480 nm.\n\nIV. The flowering signal likely moves through plasmodesmata.',
    choices: ['I, II.', 'I, II, III.', 'II, IV.', 'II, III, IV.', 'I, II, III, IV.'],
  },
  19: { choices: ['Barnacle.', 'Cuttlefish.', 'Foram.', 'Radiolarian.', 'Oyster.'] },
  29: { choices: ['Increased vaccination rates.', 'Expansion of mosquito habitats due to climate change.', 'Higher person-to-person transmission rates.', 'Improved diagnostic tools leading to better detection.', 'Mosquitoes carrying the most virus in late summer and early fall.'] },
  31: {
    prompt: 'For short DNA primers, the Wallace rule estimates the melting temperature in °C as 2(A + T) + 4(G + C), counting the bases in each sequence. Which estimate is greater than 50°C?',
    choices: ['ATTATTAGTTGGCC', 'TGTAAAGCCCCCGG', 'ATAGGTACTTGTGC', 'GGCGCGCTGCAGGC', 'TAAGCACCCACTTC'],
  },
  32: {
    prompt: 'Chef Grace is making a pizza for a client who wants food with a high DNA content per cell. Which ingredient should she choose?',
    choices: ['Strawberries.', 'Portobello mushrooms.', 'Ground beef.', 'Fiddlehead ferns.', 'Anchovies.'],
  },
  33: {
    prompt: 'Cells express the genes of the hypothetical lmf operon when starved of starch. Which pair best describes the type of operon and the regulatory role of starch?',
    choices: ['Inducible, inducer.', 'Inducible, corepressor.', 'Repressible, inducer.', 'Repressible, corepressor.', 'Repressible, operator.'],
  },
  40: {
    prompt: 'A lake contains blue and yellow fish. A small group becomes isolated in a separate pond. After several generations the yellow allele is much more common in the pond, with no apparent selective advantage. What best explains this change?',
    choices: ['Gene flow.', 'Genetic drift through the founder effect.', 'Selection for yellow coloration.', 'Genetic drift through a bottleneck.', 'Mutation introducing new alleles.'],
  },
  43: { choices: ['A few birds colonize an island with a different sample of allele frequencies.', 'A sudden flood drastically reduces beetle numbers, changing allele frequencies by chance.', 'Pollen transfer brings new alleles into a neighboring population.', 'Predators target one phenotype, increasing the frequency of a beneficial allele.', 'A new mutation slowly becomes more frequent over generations.'] },
  44: {
    prompt: 'Which biome occurs at both the northern and southern extremes of mainland Africa?',
    choices: ['Chaparral.', 'High mountains.', 'Temperate broadleaf forest.', 'Tropical forest.', 'Savanna.'],
  },
  45: { prompt: 'The basket fern *Aglaomorpha rigidula* grows on trees without obtaining nutrients from them. How would you classify its relationship with the tree and the fern itself?' },
  47: { prompt: 'Several groups of animals contain species that reproduce solely through asexual reproduction. Which group is NOT among them?' },
  49: { choices: ['Black truffle, Ascomycota.', 'Corn smut, Ascomycota.', 'Maitake, Basidiomycota.', 'Morel, Basidiomycota.', 'White mushroom, Basidiomycota.'] },
  50: {
    prompt: 'Order these animals from most closely to least closely related to planarians.\n\nI. Schistosoma (blood fluke)\n\nII. Caenorhabditis (roundworm)\n\nIII. Octopus (octopus)\n\nIV. Holothuria (sea cucumber)',
    choices: ['II, I, IV, III.', 'II, I, III, IV.', 'I, II, III, IV.', 'I, III, IV, II.', 'I, III, II, IV.'],
  },
}

export function inClassOrder2025(questions: MockQuestion[]): MockQuestion[] {
  return [...classKey].map((key, index) => {
    const number = index + 1
    const match = classOrder2025[number]
    const source = match && questions.find(q => q.number === match[0])
    const variant = variants[number]
    const promptMarkdown = variant?.prompt ?? source?.promptMarkdown
    if (!promptMarkdown) throw new Error(`Missing 2025 class question ${number}`)
    const choices = [...'ABCDE'].map((label, i) => {
      const oldId = match?.[1][i]?.toLowerCase()
      const original = source?.choices.find(c => c.id === oldId)
      const markdown = variant?.choices?.[i] ?? original?.markdown
      if (!markdown) throw new Error(`Missing 2025 class question ${number} option ${label}`)
      // Stable IDs preserve meaning even when a statement or an option moves.
      const id = original?.id ?? (source ? 'class' + label : label.toLowerCase())
      return { id, label, markdown, text: markdown }
    })
    return {
      id: source?.id ?? `2025-paper-Q${number}`, number, promptMarkdown, choices, format: 'single',
      correctChoiceIds: [choices.find(c => c.label === key)!.id], hints: [], explanation: '',
    }
  })
}
