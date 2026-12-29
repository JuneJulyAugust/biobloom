import type { MockQuestion, OriginalLesson } from '@/lib/study/open-mock'

// Keep the words attached to an earlier timed answer, including when the
// current solution needs to explain an ambiguity in the original wording.
const earlier: Record<string, {
  promptMarkdown?: string
  options?: Record<string, string>
  explanation?: string
  lesson?: Partial<OriginalLesson>
}> = {
  'original-d-Q31': {
    promptMarkdown: "A wasp normally searches at its nest entrance in the center of a ring of pinecones. On separate trials, either the pinecones are replaced with an equal-sized ring of stones in the same position or the pinecone ring radius is doubled. After replacement, search remains centered. After enlargement, the wasp searches farther from the center but at the same distance from the new perimeter as before. Which cue best accounts for both findings?",
  },
  'original-e-Q07': {
    promptMarkdown: "At time zero, a neuron becomes permeable to a single additional ion. Its membrane potential changes as shown. Suppose the permeability to that ion becomes overwhelmingly dominant. Which ion fits the trace and the listed equilibrium potentials?\n\n![Response to a change in membrane permeability](/mocks/fresh-animal-e.svg)",
  },
  'original-f-Q10': {
    promptMarkdown: "Two newly synthesized enzymes appear outside a cell. One is secreted in normal amounts. The other should enter lysosomes but lacks its usual sorting tag. Which proposed defect is **NOT** ruled out by the secretion pattern and the missing tag?",
    options: {"e": "Loss of nuclear export of messenger RNA"},
  },
  'original-f-Q15': {
    promptMarkdown: "A cereal embryo signals the surrounding aleurone layer to release enzymes that mobilize stored starch. What change would most directly compensate for failure of the embryo to produce this hormonal signal, assuming the aleurone remains responsive?",
  },
  'original-f-Q47': {
    promptMarkdown: "A carbon isotope pulse first appears in grasses, then in mice, then in owls. What can these observations alone establish most directly?",
  },
  'original-g-Q34': {
    promptMarkdown: "A museum group includes all descendants of the most recent common ancestor of crocodilians, turtles and lizards except birds. How should the group be classified?",
  },
  'original-g-Q46': {
    options: {"b": "The enclosed cargo originated in the cytoplasm"},
  },
  'original-h-Q31': {
    promptMarkdown: "A pigeon learns that a tone predicts grain. Later, tone and light occur together before grain. The light alone elicits little response, although a control group trained only with light and grain responds strongly. What best explains the difference?",
    explanation: "The tone already predicts grain, so learning little about a new light is consistent with blocking. A light-only control shows that the light can be learned. To isolate prior learning from competition between simultaneous cues, both groups would also need identical tone-plus-light training.",
  },
  'original-h-Q33': {
    promptMarkdown: "A forager spends 2 min traveling between identical patches. The graph starts when the animal arrives at each patch. Ignoring other costs, which residence time maximizes its average energy intake over repeated visits?\n\n![Total energy collected after 1, 2, 3, 4 and 5 minutes is 6, 10, 13, 15 and 16 kJ, respectively.](/mocks/evidence-animal-h.svg)",
  },
  'original-i-Q25': {
    promptMarkdown: "A beetle makes pigment only if it inherits B. A separate gene produces an inhibitor whenever A is present. The loci assort independently. What fraction of offspring from AaBb × Aabb should make pigment?",
  },
  'original-i-Q45': {
    options: {"a": "Deflection of hair bundles by water"},
  },
  'original-j-Q36': {
    promptMarkdown: "In a crop with red and yellow seed lines, seed color always matches the plant that bore the seeds. Reversing which line supplies pollen reverses the color. In both crosses embryos are genetically identical at the color locus. Which tissue could explain the difference through its own nuclear genotype alone?",
  },
  'original-j-Q49': {
    options: {"e": "A kelp-eating sea otter and a yeast"},
    explanation: "A sea otter is an animal. Yeast is a fungus. Both have cells with nuclei, placing them in the same domain. The older option mistakenly calls the otter a kelp eater. That detail is irrelevant to its classification.",
  },
  'original-l-Q43': {
    promptMarkdown: "The shaded regions show the distribution of a plant at three elevations before and after warming. Which conclusion is most defensible?\n\n![Before warming from 500 to 1,500 m. After warming from 900 to 1,500 m.](/mocks/fresh-genetics-l.svg)",
  },
  'original-m-Q06': {
    promptMarkdown: "Two inbred strains differ by 10 cm in mean stem height. Under a model with five equal additive loci, each tall-parent allele adds the same amount. How much shorter than the tall parent is a plant with three short-parent alleles?",
  },
  'original-m-Q38': {
    options: {"a": "Quaternary"},
  },
  'original-n-Q43': {
    promptMarkdown: "A fungal partner obtains sugar from a plant while increasing plant phosphorus uptake and growth in poor soil. In phosphate-rich soil, plant growth is lower with the fungus than without it, but the fungus still gains sugar. What changed in the net interaction?",
    explanation: "The plant grows better with the fungus in poor soil and worse with it in rich soil. The fungus still receives sugar. The key assumes this is a benefit. To test its net effect on the fungus, compare fungal growth with and without the plant in each soil.",
    lesson: {"reasons": ["Sugar transfer continues and the plant now pays a net cost.", null, "The fungus continues to obtain sugar from its partner.", "Paying sugar can outweigh the value of additional phosphorus.", "The plant loses growth while the fungus still gains sugar."], "bridge": "Keep separate accounts for sugar and phosphorus. Does the fungus stop receiving sugar when the plant's need for extra minerals falls?"},
  },
  'original-o-Q12': {
    options: {"b": "Only the ligand-evoked response drops"},
    explanation: "Both values fall, so read the keyed choice as a large drop. Fresh ligand gives 8 instead of 100 units. Direct enzyme activation still gives 95 of 96. The major loss lies upstream of enzyme activity, where the receptor and its coupling steps act.",
  },
  'original-o-Q33': {
    options: {"b": "Variant mitochondrial DNA fractions differ by tissue"},
  },
  'original-o-Q36': {
    options: {"a": "Whether rotating a branch changes relatedness"},
    explanation: "The branching order places the X–Y split after their split from Z. It supplies no scale for converting either event to years. The rotation option concerns the drawing itself. Rotating descendants around a node leaves the ancestral relationships intact.",
    lesson: {"reasons": ["Rotation preserves connections between all ancestors and their descendants.", "Relative recency follows from the shared node without a numerical date.", "Nested branching establishes which ancestral split happened first.", "The junction of the sister branches directly identifies their shared ancestor.", null]},
  },
}

export function previousOriginal(question: MockQuestion): MockQuestion {
  const original = earlier[question.id]
  if (!original || !question.lesson?.reasons) return question
  const { options, lesson, ...text } = original
  const choices = question.choices.map(choice => {
    const markdown = options?.[choice.id]
    return markdown ? { ...choice, text: markdown, markdown } : choice
  })
  return { ...question, ...text, choices, lesson: { ...question.lesson, ...lesson } }
}
