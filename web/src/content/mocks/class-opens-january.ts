import type { MockQuestion } from '@/lib/study/open-mock'
import { coaching2021 } from './open-coaching-2021'
import { coaching2022 } from './open-coaching-2022'
import { coaching2023 } from './open-coaching-2023'

function figure(number: number, alt: string) {
  return '\n\n![' + alt + '](/mocks/class-2021/q' + String(number).padStart(2, '0') + '.png)'
}

function choices(options: string[]) {
  return options.map((markdown, index) => ({
    id: 'abcde'[index]!, label: 'ABCDE'[index]!, text: markdown, markdown,
  }))
}

function replaceChoice(question: MockQuestion, id: string, text: string, replacementId = id) {
  return question.choices.map(choice => choice.id === id ? { ...choice, id: replacementId, text, markdown: text } : choice)
}

// The Adobe classroom paper is a different form from the ASDAN paper in the
// chapter bank. These are working solutions for the classroom form.
const classroom2021: Record<number, { prompt: string; options: string[]; key: string }> = {
  1: {
    prompt: 'A sequencing method tags genomic DNA wherever a transposase can access it. Which region would be sequenced LEAST effectively?',
    options: ['A region with a high spontaneous mutation rate.', 'A coding region of a highly transcribed gene.', 'A noncoding region of a highly transcribed gene.', 'DNA near many acetylated histones.', 'DNA near many deacetylated histones.'],
    key: 'e',
  },
  2: {
    prompt: 'Rha5 binds double-stranded DNA. In the lower panels the vertical axis counts unwound base pairs of a DNA hairpin over time. Which protein type and assembly best explain extensive unwinding?' + figure(2, 'DNA hairpin and unwinding traces for two Rha5 assemblies'),
    options: ['Topoisomerase II monomer.', 'Topoisomerase II dimer.', 'Helicase monomer.', 'Helicase dimer.', 'DNA polymerase monomer.'],
    key: 'd',
  },
  3: {
    prompt: 'Which change to an amino acid side chain is INCORRECTLY paired with its predicted effect?' + figure(3, 'Five amino acid structures, proposed changes and predicted effects'),
    options: ['Replacing the threonine hydroxyl with ethyl impairs phosphorylation.', 'Closing the indicated ring in isoleucine impairs α-helix formation.', 'Replacing the indicated methyl in methionine with hydrogen permits disulfide formation.', 'Esterifying aspartate favors burial in a globular protein.', 'Adding a carboxyl group to tyrosine raises the isoelectric point.'],
    key: 'e',
  },
  4: {
    prompt: 'Which errors could explain a Western blot with no detectable fluorescence on the membrane?\n\nI. Excessive acrylamide concentration.\n\nII. No nonspecific blocking protein.\n\nIII. No primary antibody.\n\nIV. Insufficient transfer time.',
    options: ['I and II.', 'I and III.', 'II and III.', 'II and IV.', 'III and IV.'],
    key: 'e',
  },
  5: {
    prompt: 'A proposed bacterial sensor would fluoresce in the presence of a metabolic toxin. Which statement correctly identifies an issue with this idea?',
    options: ['Energy depletion could suppress fluorescence and cause a false negative.', 'A lack of rough endoplasmic reticulum rules out expression of eukaryotic proteins.', 'Constant high fluorescence would be ideal for detecting the toxin.', 'Gram-negative status alone predicts inefficient uptake of foreign DNA.', 'A repressible promoter with a toxin-dependent corepressor would switch fluorescence on in response to the toxin.'],
    key: 'a',
  },
  6: {
    prompt: 'The black curve represents an uncatalyzed reaction. The red curve shows the same reaction with an enzyme. Which description of the arrows is FALSE?' + figure(6, 'Gibbs free energy along a reaction coordinate with arrows A through E'),
    options: ['A measures the overall forward activation energy with the enzyme.', 'B measures forward activation energy without the enzyme.', 'C measures reverse activation energy without the enzyme.', 'D measures overall reverse activation energy with the enzyme.', 'E measures the overall forward ΔG with or without the enzyme.'],
    key: 'a',
  },
  7: {
    prompt: 'Which statement about telomeres is FALSE?',
    options: ['Telomeres generally shorten over successive generations of cultured somatic cells.', 'Most vertebrate tumors lose the genes needed to elongate telomeres.', 'Telomerase is active in germ cells and low in most somatic cells.', 'Telomere protection prevents normal chromosome ends from triggering a DNA break response.', 'Telomerase contains an RNA template.'],
    key: 'b',
  },
  8: {
    prompt: 'A linear pathway produces essential compound G through intermediates D, E and F. Each row represents a different missing step. A plus sign means that the column compound bypasses that block. In what order do the four genes act?' + figure(8, 'Results for four mutants and compounds D through G'),
    options: ['1 → 3 → 2 → 4', '3 → 1 → 2 → 4', '3 → 4 → 1 → 2', '4 → 2 → 1 → 3', '4 → 3 → 2 → 1'],
    key: 'd',
  },
  9: {
    prompt: 'Cytochrome c carries electrons from complex III to complex IV. Which changes would leave more cytochrome c oxidized?\n\nI. More oxygen and less NADH.\n\nII. Inhibition of complex IV.\n\nIII. Inhibition of ATP synthase.',
    options: ['I only.', 'III only.', 'I and II.', 'I and III.', 'II and III.'],
    key: 'a',
  },
  10: {
    prompt: 'The pathway has two essential products, D and F. Which pairing of a missing enzyme and an available compound leaves both products accessible?' + figure(10, 'Five numbered enzymes in a branching metabolic pathway'),
    options: ['Enzyme 1 missing, C available.', 'Enzyme 2 missing, E available.', 'Enzyme 3 missing, F available.', 'Enzyme 4 missing, B available.', 'Enzyme 5 missing, D available.'],
    key: 'c',
  },
  11: {
    prompt: 'During germination the glyoxylate cycle allows carbon from stored lipid to enter sugars. In the seed shown, which pair best identifies the storage site and likely destination of that carbon as the embryo grows?' + figure(11, 'Seed section with structures A through E'),
    options: ['A → C', 'B → D', 'B → E', 'C → D', 'C → E'],
    key: 'd',
  },
  15: {
    prompt: 'One hormone cannot move past the arrow. Below the block, wounds heal and form new vascular tissue more slowly and fewer fruits form. Cells just above it also grow more slowly. Which hormone best fits?' + figure(15, 'Plant with a transport block marked by an arrow'),
    options: ['Auxin.', 'Cytokinin.', 'Gibberellin.', 'Strigolactone.', 'Ethylene.'],
    key: 'a',
  },
  16: {
    prompt: 'These views come from the same plant. Which claims do they support?' + figure(16, 'Leaf surface and cross section showing cell group A') + '\n\nI. The plant is a monocot.\n\nII. It uses C₄ photosynthesis.\n\nIII. Its thick cuticle shows adaptation to arid habitats.\n\nIV. The thin-walled parenchyma cells at A lose turgor when external water potential falls below theirs.',
    options: ['I and III.', 'I, II and III.', 'I, II and IV.', 'II, III and IV.', 'I, II, III and IV.'],
    key: 'c',
  },
  17: {
    prompt: 'The graph shows tissue age with increasing distance from the center of a young woody stem undergoing secondary growth. Which tissue lies in the circled interval?' + figure(17, 'Stem tissue age against distance from the center'),
    options: ['Cork.', 'Cork cambium.', 'Secondary xylem.', 'Secondary phloem.', 'Phelloderm.'],
    key: 'e',
  },
  18: {
    prompt: 'Each row describes a different plant tissue. The sugars column measures mono- and disaccharides. Which tissue is II?\n\n| Tissue | Pressure | Water potential | Sugars | Starch | O₂ production |\n| --- | --- | --- | --- | --- | --- |\n| I | Positive | Negative | Moderate | High | High |\n| II | Positive | Negative | Moderate | Low | Moderate |\n| III | Negative | Negative | Low | Low | None |\n| IV | Positive | Negative | High | Low | Minimal |\n| V | Zero | Zero | None | Low | None |',
    options: ['Xylem.', 'Phloem.', 'Parenchyma.', 'Sclerenchyma.', 'Collenchyma.'],
    key: 'e',
  },
  20: {
    prompt: 'In a frog egg, vegetal vesicles move after sperm entry and release an inhibitor of GSK3. This kinase marks β-catenin for destruction. High β-catenin promotes dorsal development. Where does release occur and what fate follows?',
    options: ['Sperm entry side, dorsal.', 'Sperm entry side, ventral.', 'Opposite sperm entry, dorsal.', 'Opposite sperm entry, ventral.', 'Kinase activity at the animal pole specifies dorsal fate independently of entry.'],
    key: 'c',
  },
  21: {
    prompt: 'Low blood pressure, sodium and glucose accompany fatigue and depressed mood. Reduced secretion of all hormones from which gland best fits?',
    options: ['Thyroid.', 'Adrenal cortex.', 'Adrenal medulla.', 'Posterior pituitary.', 'Pancreas.'],
    key: 'b',
  },
  23: {
    prompt: 'In multiple myeloma, abnormal plasma cells accumulate in marrow and promote bone destruction. Which complication is most likely?',
    options: ['Elevated blood calcium.', 'More circulating red blood cells.', 'More healthy white blood cells.', 'Decreased total plasma protein.', 'Reduced susceptibility to infections.'],
    key: 'a',
  },
  24: {
    prompt: 'Which animal is INCORRECTLY matched with its number of heart chambers and its mechanism of lung ventilation?',
    options: ['Garter snake, three, negative pressure.', 'Blue jay, four, negative pressure.', 'Crocodile, four, negative pressure.', 'Toad, four, positive pressure.', 'Panda, four, negative pressure.'],
    key: 'd',
  },
  25: {
    prompt: 'For a neuron with chloride equilibrium potential −40 mV, which statement is TRUE? Use E = RT/(zF) × ln([Cl⁻]out/[Cl⁻]in), with z = −1.',
    options: ['Chloride concentration is higher inside than outside.', 'At +40 mV there is no net chloride flux.', 'At rest chloride necessarily flows inward.', 'With equal external chloride, this neuron has more intracellular chloride than a neuron with ECl = −90 mV.', 'Activating GABA receptors necessarily causes an inhibitory postsynaptic potential.'],
    key: 'd',
  },
  26: {
    prompt: 'Which general statement about congestive heart failure is FALSE?',
    options: ['Rapid ventricular filling can produce a low-frequency diastolic sound.', 'Fluid in the lungs can cause crackles and breathlessness.', 'Initial evaluation commonly includes echocardiography.', 'The role of diuretics and vasodilators depends on the pattern of congestion.', 'Calcium channel blockers are routinely used to prevent rehospitalization for heart failure.'],
    key: 'e',
  },
  27: {
    prompt: 'The graph tracks the fraction of each nutrient remaining undigested after entering the digestive tract. Which order identifies A (green), B (orange) and C (blue)?' + figure(27, 'Fraction undigested for three nutrient groups over time'),
    options: ['Carbohydrates, lipids, proteins.', 'Carbohydrates, proteins, lipids.', 'Proteins, carbohydrates, lipids.', 'Proteins, lipids, carbohydrates.', 'Lipids, proteins, carbohydrates.'],
    key: 'b',
  },
  29: {
    prompt: 'In a single skeletal muscle twitch, a brief latent interval follows the stimulus. Tension then rises to a peak and falls during relaxation. Which prediction is TRUE?',
    options: ['A wider synaptic cleft shortens the latent interval.', 'Inhibiting acetylcholinesterase lowers peak tension.', 'Wider transverse tubules lengthen the latent interval.', 'Preventing calcium binding to troponin raises peak tension.', 'Inhibiting sarcoplasmic reticulum calcium pumps delays relaxation.'],
    key: 'e',
  },
  30: {
    prompt: 'The middle element of a first-, second- or third-class lever is respectively the pivot, load or effort. Which statement about muscle levers is TRUE?' + figure(30, 'Pivot, load and effort in three lever classes'),
    options: ['A long effort arm and short load arm maximize output speed in a first-class lever.', 'At equal effort a third-class lever can lift more than a second-class lever.', 'The quadriceps and knee act as a second-class lever during a kick.', 'The triceps and elbow act as a third-class lever during a throw.', 'The biceps and elbow act as a third-class lever in arm wrestling.'],
    key: 'e',
  },
  35: {
    prompt: 'In a chromosome of six million base pairs, bases occur independently with 80% GC content and equal frequencies of complementary bases. About how many HindIII recognition sites (5′-AAGCTT-3′) are expected?',
    options: ['1', '10', '100', '1,000', '10,000'],
    key: 'c',
  },
  36: {
    prompt: 'A new dominant allele FISH1 appears at low frequency in a population previously fixed for FISH2. Fish expressing FISH1 outcompete the others for food. Which graph best shows the change in FISH1 frequency over time under selection?' + figure(36, 'Five possible trajectories for FISH1 frequency'),
    options: ['Graph A.', 'Graph B.', 'Graph C.', 'Graph D.', 'Graph E.'],
    key: 'b',
  },
  40: {
    prompt: 'Which process can produce a gene duplication that contributes to evolution over generations in a diploid population?',
    options: ['Unequal crossing over between misaligned chromosomes in germ cells.', 'Epigenetic changes in germ cells.', 'Epigenetic changes in somatic cells.', 'Telomere shortening in somatic cells.', 'Translocation between nonhomologous chromosomes in somatic cells.'],
    key: 'a',
  },
  42: {
    prompt: 'Assuming complete penetrance, which rare disorder fits this family tree?' + figure(42, 'Three generations with affected family members shaded') + '\n\nI. Tay-Sachs disease.\n\nII. Duchenne muscular dystrophy.\n\nIII. Achondroplasia.',
    options: ['I only.', 'II only.', 'I or II.', 'I or III.', 'II or III.'],
    key: 'a',
  },
  45: {
    prompt: 'A rainstorm washes large amounts of nitrogen and phosphorus fertilizer into a freshwater ecosystem. Which quantities would you expect to have increased one month later?\n\nI. Dissolved oxygen.\n\nII. Turbidity.\n\nIII. Net primary productivity.\n\nIV. Biodiversity.',
    options: ['I and II.', 'II and III.', 'III and IV.', 'I, II and III.', 'I, II, III and IV.'],
    key: 'b',
  },
  46: {
    prompt: 'The map includes every tree on the plot. Which changes, considered separately, increase the Shannon diversity index H′ = −Σ pᵢ ln pᵢ, where pᵢ is the share of trees of species i?' + figure(46, 'Map of poplar, birch, oak, fig and pine trees') + '\n\nI. Half the pines die.\n\nII. Five fig trees are added.\n\nIII. Four poplars are removed.',
    options: ['II only.', 'III only.', 'I and II.', 'I and III.', 'II and III.'],
    key: 'c',
  },
  48: {
    prompt: 'An animal has a relatively large, compact body, short limbs and hemoglobin with high oxygen affinity. Which habitat best explains these features together?',
    options: ['Temperate broadleaf forest.', 'Chaparral.', 'Tropical rainforest.', 'Alpine tundra.', 'Freshwater lake.'],
    key: 'd',
  },
  49: {
    prompt: 'The tree shows five relatives. In the table, 1 means the trait is present and 0 means absent. Which traits should species C have under maximum parsimony?' + figure(49, 'Phylogeny with known traits for A, B, D and E'),
    options: ['I only.', 'I and II.', 'I and III.', 'II and III.', 'I, II and III.'],
    key: 'b',
  },
  50: {
    prompt: 'Which animal belongs to the deuterostomes?',
    options: ['a', 'b', 'c', 'd', 'e'].map((id) => '![Specimen ' + id.toUpperCase() + '](/mocks/class-2021/q50-' + id + '.png)'),
    key: 'a',
  },
}

function classQuestion2021(question: MockQuestion): MockQuestion {
  const { number } = question
  const variant = classroom2021[number]
  return {
    id: variant ? '2021-paper-Q' + String(number).padStart(2, '0') : question.id,
    number,
    format: 'single',
    promptMarkdown: variant?.prompt ?? question.promptMarkdown,
    choices: variant ? choices(variant.options) : question.choices,
    correctChoiceIds: variant ? [variant.key] : question.correctChoiceIds,
    hints: [],
    explanation: coaching2021[number]!.steps.join(' '),
  }
}

// The class key differs from the chapter bank at these positions. The
// corresponding coaching explains ambiguous or biologically disputed entries.
const classKeys2023: Record<number, string> = {
  6: 'a', 10: 'a', 23: 'c', 25: 'e', 27: 'c', 31: 'e',
  35: 'c', 41: 'b', 42: 'b', 45: 'a', 47: 'e',
}

function classQuestion2023(question: MockQuestion): MockQuestion {
  const { number } = question
  const key = classKeys2023[number]
  if (!key && number !== 5 && number !== 19) return question
  const lesson = coaching2023[number]!
  return {
    ...question,
    ...(key && { correctChoiceIds: [key] }),
    ...(number === 25 && { promptMarkdown: question.promptMarkdown.replace('the most common class of antibodies', 'antibodies') }),
    ...(number === 5 && { choices: replaceChoice(question, 'c', 'Ethanal.') }),
    ...(number === 19 && { choices: replaceChoice(question, 'e', 'Binding change.', 'classE') }),
    explanation: [...lesson.steps, lesson.caution].filter(Boolean).join(' '),
  }
}

// In these rows a page reference was read as part of the last option.
const lastChoice2022: Record<number, string> = {
  10: 'Iatrogenic mutation.',
  12: 'Wind movement around the leaf results in a more saturated air close to the leaf.',
  16: 'ATP is formed in the interior of the thylakoids.',
}

export function januaryClassQuestions(year: string, questions: MockQuestion[]): MockQuestion[] {
  if (year === '2021') return questions.map(classQuestion2021)
  if (year === '2023') return questions.map(classQuestion2023)
  if (year !== '2022') return questions

  // Paper pp. 13–19 omit the ant question and jump from 47 to 49.
  // Keep bank numbers for saved answers and lessons, display printed numbers.
  return questions.filter(q => q.number !== 31).map(question => {
    const { number } = question
    const printedNumber = String(number >= 32 && number <= 48 ? number - 1 : number)
    const key = number === 32 ? 'd' : number === 33 ? 'a' : null
    const last = lastChoice2022[number]
    return {
      ...question,
      printedNumber,
      ...(last && { choices: replaceChoice(question, 'e', last) }),
      ...(key && { correctChoiceIds: [key], explanation: coaching2022[number]!.steps.join(' ') }),
    }
  })
}
