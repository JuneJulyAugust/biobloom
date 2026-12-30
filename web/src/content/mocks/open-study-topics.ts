// References are classroom numbers. The student's answers never live in this file.
type Clip = [topic: string, video: string, start: string, end: string]
export type StudyTopic = {
  title: string
  questions: Record<number, number[]>
  rule: string
  example: string
  test: string
  answer: string
  reading: string
  clips: Clip[]
}

export const topics: StudyTopic[] = [
  {
    title: 'Immune recognition',
    questions: { 2018: [20, 24], 2019: [7, 10, 24], 2020: [6, 24, 29], 2021: [28], 2022: [3, 27, 28], 2023: [3, 25], 2024: [30], 2025: [22] },
    rule: 'Name the observer, the target and the signal. A CD8 T cell needs a particular peptide on class I MHC. Class I can also inhibit a natural killer (NK) cell. CD4 T cells recognize peptides on class II.',
    example: 'In 2025 Q22, distinguish a change in the peptide from losing the display molecule. In 2019 Q24, follow the receptor of one lymphocyte clone. A different receptor can change what it recognizes.',
    test: 'A cell displays the usual amount of class I but replaces the target peptide with an unrelated one. What changes?',
    answer: 'The original CD8 clone loses its matching signal. The class I inhibitory signal to an NK cell can remain. Loss of CD8 recognition alone does not predict NK killing.',
    reading: 'Vander Ch 18, pp. 658, 670–675 · Campbell Ch 43, pp. 953, 957, 963',
    clips: [['M07 · Antigen presentation', 'CM-F65jU3I4', '1:11:13', '1:19:45'], ['C12 · NK cells', 'G1kA8lEr2jU', '20:08', '22:20'], ['2025 Q22 · Immune signals', '3akDblMJIoM', '52:57', '55:07'], ['2019 Q24 · Match peptide and MHC', '3akDblMJIoM', '1:48:20', '1:53:42']],
  },
  {
    title: 'Molecular structure and charge',
    questions: { 2018: [3, 6, 30], 2019: [1, 3, 4, 8, 9], 2020: [1, 8, 10], 2021: [3], 2022: [2, 5, 8], 2023: [7, 8, 9, 10], 2024: [2, 4, 5, 9], 2025: [3, 4, 5], 2026: [14, 25, 29, 30, 31, 37] },
    rule: 'Label the group before assigning charge. Serine has a polar, usually neutral side chain. Aspartate is usually negative at physiological pH. A membrane helix may face lipid on one side and water in a pore on the other.',
    example: 'Write the requested order above the ratio. At pH 6.8 and pKₐ 4.76, a weak acid has about 100 deprotonated molecules per protonated molecule. If HA comes first, report 1 to 100.',
    test: 'At pH 4, what is the ratio HA to A⁻ for a weak acid with pKₐ 5?',
    answer: '10 to 1. A⁻/HA = 10 raised to (pH − pKₐ) = 0.1. Reverse it because the question put HA first.',
    reading: 'Vander Ch 2, pp. 27–38 · Campbell Ch 3, p. 51 and Ch 5, p. 75',
    clips: [['P07 · pH and net charge', '6FCLcRoqHvQ', '10:35', '22:50'], ['C03 · Amino acids', '5s6iPIC1tUA', '15:50', '23:53'], ['M02 · Protonation', 'rym_bzjRZkI', '37:45', '43:05']],
  },
  {
    title: 'Nerves and muscle',
    questions: { 2018: [23, 26], 2019: [20, 28, 29], 2020: [20, 22], 2021: [25, 29], 2022: [19, 22, 23, 25], 2023: [19, 29], 2024: [21, 23, 28, 29], 2025: [25, 26], 2026: [8, 16] },
    rule: 'Draw the order in skeletal muscle. Depolarization triggers calcium release. Calcium binds troponin C, tropomyosin moves and myosin can bind actin. ATP binding releases myosin.',
    example: 'In 2019 Q20, “does NOT distinguish” asks for a shared feature. Both cardiac and skeletal muscle use ryanodine receptors to release stored calcium. In 2024 Q28, locate the last requested event before picking a true statement.',
    test: 'Calcium release is normal, but troponin cannot bind it. Can the fiber develop normal active force?',
    answer: 'No. Without the change in troponin, tropomyosin continues to obstruct binding. Calcium release alone cannot expose the sites.',
    reading: 'Vander Ch 9, pp. 262–269 and Ch 6, pp. 158–170 · Campbell Ch 50, p. 1125 and Ch 48, pp. 1072, 1077',
    clips: [['P08 · Cross-bridge cycle', '1hJFixcwvVk', '1:26:40', '1:30:45'], ['P03 · Action potentials and release', '47wKoq74vsA', '1:35:05', '1:50:19']],
  },
  {
    title: 'Endocrine feedback and signaling',
    questions: { 2018: [28], 2019: [21, 27, 30], 2020: [23], 2021: [21], 2022: [4], 2024: [6, 27], 2025: [6, 9, 28], 2026: [6, 10, 44] },
    rule: 'Draw each arrow before changing a hormone. In the adrenal axis, CRH stimulates ACTH, which stimulates cortisol. Cortisol inhibits both upstream signals. External cortisol bypasses synthesis but still inhibits CRH and ACTH.',
    example: 'In 2025 Q9 the negative charge of aspartate can mimic one effect of phosphorylation on serine. It cannot reproduce every property of a phosphate. Discuss 2019 Q21 separately. The β₁ receptor can increase cAMP, so the posted key is questionable.',
    test: 'What happens to CRH and ACTH during sustained external cortisol exposure if feedback is intact?',
    answer: 'Both fall. Start at the increased cortisol signal and trace its two inhibitory paths upstream.',
    reading: 'Vander Ch 11, pp. 333–338 and Ch 5, pp. 125–128 · Campbell Ch 45, pp. 1004, 1011 and Ch 11, pp. 217, 221',
    clips: [['M07 · Pituitary feedback', 'CM-F65jU3I4', '1:44:11', '1:48:17'], ['P08 · Hormone receptors', '1hJFixcwvVk', '45:24', '55:30'], ['Dec 27 · Q9', '3akDblMJIoM', '15:50', '19:21']],
  },
  {
    title: 'Circulation and resistance',
    questions: { 2018: [25], 2019: [26], 2020: [25], 2021: [24, 26], 2022: [20, 30], 2023: [20, 21, 22, 23, 24], 2025: [30], 2026: [26] },
    rule: 'Circle the junctions. Parallel paths connecting the same two junctions share a pressure difference. Flow equals pressure difference divided by resistance. The parent flow is the sum of branch flows.',
    example: 'In 2025 Q30 set flow in branch Y to 1. The other branch has twice the resistance, so it carries ½. The incoming flow X is 1½. The ratio X to Y is 3 to 2.',
    test: 'Keep those two parallel paths but make their resistances equal. What is X divided by Y?',
    answer: '2. Each path carries Y, so X = Y + Y. The branch-to-branch ratio is 1, but X is the parent.',
    reading: 'Vander Ch 12, pp. 367–371, 405 · Campbell Ch 42, p. 929',
    clips: [['Dec 27 · Q30', '3akDblMJIoM', '2:06:40', '2:08:37'], ['C11 · Blood flow', 'zev9YW_F4-8', '23:20', '34:35'], ['C11 · Capillary exchange', 'zev9YW_F4-8', '58:30', '1:02:30']],
  },
  {
    title: 'Reading frames and chromosome counts',
    questions: { 2023: [34, 37], 2024: [1, 3, 10], 2025: [8, 23], 2026: [5, 32, 36] },
    rule: 'Write the unit next to every number. Draw vertical lines every three bases starting at the translation start. A stop codon occupies a triplet but adds no amino acid.',
    example: 'For 2024 Q3 distinguish replicated chromosomes from DNA molecules. Forty chromatids paired as sisters before separation represent twenty chromosomes. In anaphase each separated sister counts as a chromosome.',
    test: 'A cell has 12 unreplicated chromosomes. After S phase and before sister separation, how many chromosomes and chromatids are present?',
    answer: '12 chromosomes and 24 chromatids. Replication doubled DNA content. The sisters are still paired.',
    reading: 'Vander Ch 3, pp. 57–64 · Campbell Ch 17, pp. 340, 347 and Ch 12, p. 235',
    clips: [['C09 · Reading frames', 'zY-m6qsINFM', '45:05', '1:00:30'], ['C06 · Mitosis', 'PvMQbgBr1Bg', '1:38:10', '1:51:46']],
  },
  {
    title: 'Osmoregulation and acid balance',
    questions: { 2019: [22], 2020: [21, 31], 2021: [22], 2022: [21, 26, 29, 43], 2024: [19, 22], 2025: [21, 24], 2026: [13, 48] },
    rule: 'Start with the direction of movement. Freshwater fish take up ions at the gills. Marine bony fish secrete excess salt. In a kidney draw blood and tubule as separate spaces. Reabsorption returns material to blood. Secretion moves it into tubular fluid. Excreted amount equals filtered amount plus secretion minus reabsorption.',
    example: 'In 2025 Q21 follow the proton after secretion. NH₃ accepts H⁺ to form NH₄⁺. Binding keeps free proton concentration lower than it would be if all the acid remained free.',
    test: 'Can two urine samples of the same pH contain different amounts of excreted acid?',
    answer: 'Yes. pH reflects free hydrogen ion activity. The amounts carried by ammonium and other buffers can differ.',
    reading: 'Vander Ch 14, pp. 520–524 · Campbell Ch 44, pp. 978, 987, 994',
    clips: [['2025 Q21 · Acid balance', '3akDblMJIoM', '51:00', '52:57'], ['2019 Q22 · Sodium fraction', '3akDblMJIoM', '1:37:04', '1:41:44'], ['C13 · Nephron reabsorption', 'eC8ro2Lzy00', '1:09:48', '1:19:20']],
  },
  {
    title: 'Plant hormone pairs',
    questions: { 2018: [11, 12], 2020: [14], 2021: [15], 2024: [11], 2025: [15, 16], 2026: [46] },
    rule: 'Pair each signal with a prediction. Cytokinins promote cell division. Abscisic acid maintains seed dormancy. Gibberellins favor germination. Ethylene shortens and thickens a dark-grown seedling and exaggerates its hook.',
    example: 'Compare two seedlings with and without ethylene. An insensitive mutant fails to respond even with the signal. A constitutive mutant shows the response even without it. For an INCORRECT pair, cross out every working pair.',
    test: 'A seed is dormant. Which change is more likely to favor germination, more abscisic acid or more gibberellin?',
    answer: 'More gibberellin. Give both functions aloud, then reverse the question and choose the signal that would maintain dormancy.',
    reading: 'Campbell Ch 39 · Plant Responses to Internal and External Signals',
    clips: [['C15 · Plant hormones', 'QHL4DnZ_yhk', '2:24:00', '2:31:10']],
  },
  {
    title: 'Alleles and conditional probability',
    questions: { 2018: [36], 2019: [36], 2020: [35, 37], 2021: [34, 41, 42, 43], 2022: [35, 36, 39, 42], 2023: [36, 38, 40, 42], 2024: [37, 39, 40], 2026: [3, 7, 22, 23] },
    rule: 'Write the population that remains eligible. For an autosomal allele, count two copies per diploid individual. For a pedigree, discard impossible genotypes before dividing.',
    example: 'In 2019 Q36 and 2024 Q40 the unit is copies of A. Count two for AA and one for Aa. In 2018 Q36 an unaffected child of two carriers cannot be aa, so two of three surviving possibilities carry a.',
    test: 'Among 100 diploid individuals, 36 are AA and 48 are Aa. What fraction of all copies are A?',
    answer: '120 of 200, or 0.60. Direct counting works even without assuming Hardy–Weinberg equilibrium.',
    reading: 'Campbell Ch 14 · Mendel and the Gene Idea and Ch 23 · The Evolution of Populations',
    clips: [['C09 · Allele frequencies', 'zY-m6qsINFM', '1:39:08', '1:42:59']],
  },
  {
    title: 'Early development and tissue origins',
    questions: { 2018: [21, 22], 2019: [23], 2021: [20], 2025: [20] },
    rule: 'Separate an organ into tissues. Neural crest is ectodermal and contributes melanocytes and adrenal medulla. Mesoderm contributes adrenal cortex and muscle. Endoderm forms much of the respiratory and gut epithelium.',
    example: 'Compare 2025 Open Q20 with 2023 Semifinal Q26. One asks for an exception to an origin, the other asks for a match. A shared organ name cannot tell you which layer a tissue comes from.',
    test: 'Should cells in the adrenal medulla and adrenal cortex have the same germ-layer label?',
    answer: 'No. Medulla comes from neural crest. Cortex comes from mesoderm. Point to the tissue the stem actually names before checking the options.',
    reading: 'Campbell Ch 47 · Animal Development',
    clips: [['C15 · Gastrulation', 'QHL4DnZ_yhk', '1:29:59', '1:37:55']],
  },
]
