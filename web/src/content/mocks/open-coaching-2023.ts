import type { OpenCoaching } from './open-coaching'

export const coaching2023: Record<number, OpenCoaching> = {
  1: {
    aim: 'Identify what physically separates the daughter cells.',
    steps: [
      'Mitosis sorts chromosomes into two nuclei. At this point both nuclei can still share one cytoplasm.',
      'Cytokinesis divides that cytoplasm and separates the daughters. Animal cells pinch inward, while plants build a cell plate.',
    ],
    trap: 'Nuclear division and cell separation can occur independently.',
    check: 'If cytokinesis fails after mitosis, what can remain?',
    answer: 'One cell containing two nuclei.',
  },
  2: {
    focus: true,
    aim: 'Compare particles at equal molarity, pressure and temperature.',
    steps: [
      'Ideally CaCl₂ separates into three ions per unit. NaCl separates into two.',
      'More particles make solute potential more negative. The calcium chloride solution therefore has lower water potential.',
    ],
    trap: 'Equal numbers of formula units need not give equal particle counts.',
    check: 'Which way would water move across a membrane permeable only to water?',
    answer: 'Toward CaCl₂.',
  },
  3: {
    aim: 'Distinguish immune function from cell family.',
    steps: [
      'Mucus, phagocytes and interferons support rapid innate defenses. Natural killer cells also act in innate immunity.',
      'The key uses “lymphocytes” to mean adaptive B and T cells, which recognize specific antigens.',
    ],
    trap: 'Natural killer cells are themselves lymphocytes. The broad label overlaps both branches.',
    check: 'Is every lymphocyte adaptive?',
    answer: 'No. Natural killer cells provide a counterexample.',
  },
  4: {
    aim: 'Find the enzyme that keeps working after repeated heating.',
    steps: [
      'DNA amplification requires a polymerase that copies DNA. Separating the strands repeatedly exposes it to heat.',
      'Taq DNA polymerase comes from a heat-loving organism and retains activity after heating.',
    ],
    trap: 'Poly-A polymerase adds adenines to RNA, which is a different task.',
    check: 'What does thermostable mean here?',
    answer: 'The enzyme tolerates heat without permanently losing its function.',
  },
  5: {
    aim: 'Follow the electron into the reduced product.',
    steps: [
      'In lactic fermentation, pyruvate accepts electrons from NADH and becomes lactate. In alcoholic fermentation, ethanal (acetaldehyde) accepts them.',
      'Oxygen and sulfate can serve as respiratory acceptors. Lactate is the product in the pathway tested.',
    ],
    trap: 'The final product can have a different name from the accepting molecule.',
    check: 'What does acetaldehyde become?',
    answer: 'Ethanol.',
  },
  6: {
    aim: 'Identify the nucleotide formed directly in this version of the cycle.',
    steps: [
      'The cycle forms CO₂, NADH and FADH₂. Converting succinyl-CoA to succinate also releases free coenzyme A.',
      'With the GTP-forming enzyme, the phosphate goes to GDP. ATP can then form by a separate phosphate transfer.',
    ],
    trap: 'A transferable energy equivalent and a molecule of ATP are different things.',
    caution: 'The class key assumes GTP formation. Some tissues express an ATP-forming isoenzyme.',
    check: 'Which compound delivers the entering acetyl group?',
    answer: 'Acetyl-CoA.',
  },
  7: {
    aim: 'Count four positions back from the backbone N–H.',
    steps: [
      'In a regular α helix, the carbonyl at position i accepts a hydrogen bond from the N–H at i + 4.',
      'The donor at residue 10 therefore pairs with the carbonyl at residue 6.',
    ],
    trap: 'Helix ends can lack partners, so “each” is too strong.',
    check: 'Which donor pairs with carbonyl 8?',
    answer: 'Residue 12.',
  },
  8: {
    aim: 'Find the protein that helps a chain fold.',
    steps: [
      'An exposed chain can stick to other chains before it folds. Chaperonins give some proteins a protected space to fold.',
      'Among these options, chaperonins directly assist folding. Proteasomes degrade proteins.',
    ],
    trap: 'The sequence helps determine the native structure. Many proteins fold without chaperonins.',
    check: 'Does folding require sampling every possible shape?',
    answer: 'No. Favorable interactions guide folding.',
  },
  9: {
    aim: 'Use valence electrons as the clue to the intended ion.',
    steps: [
      'Phosphorus has five valence electrons. Gaining three completes an octet, giving phosphide a −3 charge.',
      'Calcium typically loses two electrons, and hydrogen commonly has oxidation number +1 or −1.',
    ],
    trap: 'Phosphorus can have several oxidation states. “Preferred” depends on the compound.',
    check: 'What is phosphorus’s oxidation number in phosphate, PO₄³⁻?',
    answer: '+5, balancing four oxygens at −2 each.',
  },
  10: {
    aim: 'Inspect carbon–carbon bonds within the fatty acid tails.',
    steps: [
      'The upper tails contain only carbon–carbon single bonds. They are saturated with hydrogen.',
      'The lower tails contain carbon–carbon double bonds, making them unsaturated. Cis double bonds introduce bends.',
    ],
    trap: 'The ester carbonyls appear in both molecules and do not determine tail saturation.',
    caution: 'The class key lists A, which reverses both definitions. The structures support B.',
    check: 'Which tails typically pack more tightly?',
    answer: 'Straight saturated tails.',
  },
  11: {
    aim: 'Find the plant that can rely on wind for pollen transfer.',
    steps: [
      'Sugar cane belongs to the grasses. Its flowers release pollen that air currents can carry.',
      'Compare that with clover attracting insects and corpse flowers attracting flies. Sugar cane is the exception.',
    ],
    trap: 'A plant’s edible or showy parts may have little to do with pollen transport.',
    check: 'Which flower feature helps intercept airborne pollen?',
    answer: 'A large, feathery stigma.',
  },
  12: {
    aim: 'Compare the surfaces where water leaves or enters.',
    steps: [
      'An exposed leaf benefits from a waxy cuticle that slows evaporation.',
      'Young absorbing roots need water to cross the surface readily, so they generally lack a thick waxy cuticle.',
    ],
    trap: 'Both organs have epidermis, cell walls, xylem and phloem.',
    check: 'Would a thick waterproof coating help a root hair absorb water?',
    answer: 'No. It would impede uptake.',
  },
  13: {
    aim: 'Find the function assigned to the wrong cell.',
    steps: [
      'Companion cells support phloem sieve tubes and help manage sugar transport.',
      'Formation of new secondary xylem and phloem requires dividing cells in the vascular cambium. That makes the companion-cell pairing incorrect.',
    ],
    trap: 'Supporting a transport cell differs from generating new vascular tissue.',
    check: 'Which side of the cambium produces secondary xylem?',
    answer: 'The inner side.',
  },
  14: {
    aim: 'Trace the pollen tube from its landing site.',
    steps: [
      'The stigma catches pollen. The tube grows down the style into the ovary and reaches an ovule.',
      'It usually enters through the micropyle and releases sperm near the egg in the embryo sac.',
    ],
    trap: 'The ovary encloses the ovules. The micropyle is an opening in an ovule.',
    check: 'What actually fuses with the egg?',
    answer: 'One sperm cell.',
  },
  15: {
    focus: true,
    aim: 'Connect sugar loading to the pressure that drives phloem flow.',
    steps: [
      'Sugar accumulates at a source, lowering water potential. Water enters by osmosis and raises turgor pressure.',
      'Unloading at a sink helps keep its pressure lower. Sap flows down the pressure gradient.',
    ],
    trap: 'Sugar loading can use energy. Water itself enters passively.',
    check: 'What if the two pressures become equal?',
    answer: 'Pressure-driven bulk flow stops.',
  },
  16: {
    aim: 'Identify where the sea slug gets its photosynthetic machinery.',
    steps: [
      'The slug eats algae and retains some chloroplasts inside its own cells.',
      'Keeping functional plastids taken from food is called kleptoplasty. Those chloroplasts can continue to capture light energy.',
    ],
    trap: 'Retaining organelles differs from housing whole photosynthetic microbes.',
    check: 'Does the slug need to inherit these chloroplasts from its mother?',
    answer: 'No. It acquires them through feeding.',
  },
  17: {
    aim: 'Trace a water molecule moving along root cell walls.',
    steps: [
      'The Casparian strip seals gaps along the walls between adjacent endodermal cells, blocking a continuous wall route.',
      'Water and minerals must cross a cell membrane somewhere before reaching the vascular tissue. Membrane transporters provide selectivity.',
    ],
    trap: 'The strip is a barrier. It supplies no transport energy.',
    check: 'What is the blocked wall route called?',
    answer: 'The apoplast.',
  },
  18: {
    aim: 'Ask which change draws more water into root xylem.',
    steps: [
      'Loading mineral ions lowers xylem solute potential. Water follows osmotically and can build root pressure.',
      'Of the listed changes, increased mineral transport supports water entry. Higher humidity reduces the evaporative pull from leaves.',
    ],
    trap: 'Narrowing vessels increases resistance to flow.',
    check: 'What drives most upward flow in a transpiring plant?',
    answer: 'Tension from evaporation at the leaves.',
  },
  19: {
    aim: 'Explain what changes length inside a contracting muscle.',
    steps: [
      'Myosin pulls thin actin filaments toward the sarcomere center. The filaments overlap more as the ends approach.',
      'Sliding therefore shortens the sarcomere without shortening either filament.',
    ],
    trap: 'The binding-change mechanism describes ATP synthase. Here the question asks how muscle filaments move.',
    check: 'Which band keeps its length as the sarcomere shortens?',
    answer: 'The A band, which spans the thick filaments.',
  },
  20: {
    aim: 'Use pressure to decide when the aortic valve opens.',
    steps: [
      'As the left ventricle contracts, pressure rises. Once it exceeds aortic pressure, blood flows into the aorta.',
      'Both patients show an ejection pulse after ventricular excitation, during systole.',
    ],
    trap: 'Deflection below zero describes direction relative to the probe. It still represents flow.',
    check: 'Is the valve open throughout systole?',
    answer: 'No. It stays closed during initial pressure buildup.',
  },
  21: {
    aim: 'Read the largest speed in patient A.',
    steps: [
      'Measure from the horizontal baseline to the bottom of the pulse. Its magnitude is about 2 m/s.',
      'The normal cutoff is below 2.6 m/s, so patient A falls in the normal range.',
    ],
    trap: 'The downward direction carries a sign. Compare the magnitude with the thresholds.',
    check: 'Where would 2.8 m/s fall?',
    answer: 'Mild stenosis by the supplied ranges.',
  },
  22: {
    aim: 'Compare patient B’s peak speed with the listed cutoffs.',
    steps: [
      'The deepest part of each pulse extends just beyond the 4 m/s mark below zero.',
      'This puts the peak speed above 4 m/s, which the question classifies as severe stenosis.',
    ],
    trap: 'Pulse width measures duration. The threshold uses the vertical distance from zero.',
    check: 'What would 3.5 m/s indicate?',
    answer: 'Moderate stenosis by the supplied ranges.',
  },
  23: {
    aim: 'Read patient C using the sign convention in the stem.',
    steps: [
      'The prompt explicitly assigns velocities above zero to movement toward the probe.',
      'Patient C has positive and negative portions. The positive portion therefore indicates flow toward the probe.',
    ],
    trap: 'Direction relative to the probe is separate from the cardiac phase.',
    check: 'What does the lower portion show?',
    answer: 'Flow away from the probe.',
  },
  24: {
    focus: true,
    aim: 'Match patient C’s positive segment to the timing of ejection.',
    steps: [
      'The negative pulses follow ventricular excitation and coincide with systolic ejection in the other panels.',
      'The positive flow between ejections occurs during diastole. A leaky valve can allow reverse flow as ventricular pressure falls.',
    ],
    trap: 'The sign alone cannot identify the cardiac phase.',
    check: 'What would a competent valve show between ejections?',
    answer: 'Essentially no sustained reverse flow.',
  },
  25: {
    aim: 'Distinguish a single antibody unit from its secreted assembly.',
    steps: [
      'One typical antibody monomer has two antigen-binding arms. The class key counts those two sites.',
      'Mucus is rich in secretory IgA. Two linked IgA monomers typically present four sites in all.',
    ],
    trap: 'A recent infection does not make IgM the dominant class in mucus.',
    caution: 'The two-site answer assumes a monomer. The usual secretory IgA dimer has no exact option.',
    check: 'Which class crosses the placenta?',
    answer: 'IgG.',
  },
  26: {
    focus: true,
    aim: 'Keep the two systems without opposing parallel flows.',
    steps: [
      'Fish gills use opposite water and blood flows. Penguin feet exchange heat between opposing arterial and venous flows.',
      'Mammalian alveoli use tidal ventilation. Bird parabronchi use crosscurrent gas exchange. Keep I and III.',
    ],
    trap: 'Unidirectional air flow alone does not establish countercurrent exchange.',
    check: 'How does blood pass the air stream in crosscurrent exchange?',
    answer: 'Across it, at an angle.',
  },
  27: {
    aim: 'Find the exception among the reported advantages.',
    steps: [
      'The rescuers described preserved spontaneous breathing as an advantage.',
      'They reported difficulty judging when anesthesia was complete. The claim that the endpoint was easy to determine is the exception.',
    ],
    trap: 'An advantage need not be guaranteed in every case.',
    check: 'What word reverses this question?',
    answer: '“Except” asks for the drawback.',
  },
  28: {
    aim: 'Translate the nutrient into its vitamin name.',
    steps: [
      'Niacin is vitamin B₃. Alkaline cooking makes more of the niacin in maize available for absorption.',
      'Greater availability helps prevent pellagra, the disease associated with niacin deficiency.',
    ],
    trap: 'Beriberi is also a B-vitamin deficiency, but it involves thiamine, vitamin B₁.',
    check: 'Which vitamin deficiency causes scurvy?',
    answer: 'Vitamin C deficiency.',
  },
  29: {
    aim: 'Locate the retinal region that cannot detect light.',
    steps: [
      'Axons from retinal ganglion cells converge at the optic disk and exit together as the optic nerve.',
      'The disk contains no rods or cones, leaving a blind spot in each eye’s visual field.',
    ],
    trap: 'The fovea is rich in cones and provides especially sharp vision.',
    check: 'Could better focusing by the lens remove the blind spot?',
    answer: 'No. The receptors are missing there.',
  },
  30: {
    aim: 'Find the group receiving the same procedure without the tested substance.',
    steps: [
      'Both groups experience injections, handling and the same diet. Only one receives vitamin D.',
      'The saline group supplies the comparison needed to isolate the effect of vitamin D.',
    ],
    trap: 'Weight gain is the outcome. Diet is a controlled condition.',
    check: 'What would skipping injections in the comparison group change?',
    answer: 'Injection effects could then confound the comparison.',
  },
  31: {
    aim: 'Look for evidence of learning from consequences.',
    steps: [
      'Polarized reflections can trigger egg laying on water. Asphalt mimics that cue.',
      'The description best fits an innate response to a sign stimulus. A fixed action pattern is the closest choice.',
    ],
    trap: 'An unsuccessful outcome alone does not establish learned avoidance or reinforcement.',
    check: 'What would support operant learning?',
    answer: 'Future behavior changing after a consequence.',
  },
  32: {
    aim: 'Separate finding your bearing from reaching a destination.',
    steps: [
      'The key treats locating yourself relative to the farm on a map as orientation.',
      'Following a local person’s sequence of turns to reach the farm illustrates navigation.',
    ],
    trap: 'A map can also guide navigation. The distinction depends on what you do with the information.',
    check: 'What if you only determine which way is north?',
    answer: 'That is orientation.',
  },
  33: {
    aim: 'Compare energy gained per unit of time.',
    steps: [
      'A 100-calorie item taking ten minutes yields 10 calories per minute. A 150-calorie item taking thirty yields only 5.',
      'If costs are equal, the smaller item gives the better rate.',
    ],
    trap: 'Energy content alone leaves out search, capture and handling time.',
    check: 'What if the larger item took ten minutes?',
    answer: 'Its rate would rise to 15 calories per minute.',
  },
  34: {
    aim: 'Compare the sizes of the chromosome changes.',
    steps: [
      'A standard karyotype shows whole chromosomes, so missing or extra chromosomes stand out.',
      'A microdeletion can be too small to see in chromosome bands. Fluorescence in situ hybridization can reveal a missing signal at a specific site.',
    ],
    trap: 'Large rearrangements may already be visible on a karyotype.',
    check: 'Which change affects an entire chromosome count?',
    answer: 'Monosomy or trisomy.',
  },
  35: {
    aim: 'Separate the initial X choice from later cell survival.',
    steps: [
      'An early cell may initially inactivate either X chromosome at random.',
      'Cells with the duplicated X active may have excess gene expression. Selection can then favor cells with that X inactive.',
    ],
    trap: 'Random choice need not produce a lasting 50–50 split.',
    caution: 'The class key predicts preferential inactivation of the abnormal X in the surviving cells.',
    check: 'Is just the duplicated segment silenced?',
    answer: 'Generally the inactivation affects most of one X.',
  },
  36: {
    aim: 'Treat each child as a separate inheritance event.',
    steps: [
      'For this rare dominant trait, assume the affected father carries one altered allele and the mother carries none.',
      'Each child has a ½ chance of inheriting the allele, regardless of sex. The daughter’s chance is 50%.',
    ],
    trap: 'The son’s experience does not use up a possible outcome.',
    check: 'Does inheriting susceptibility guarantee a reaction?',
    answer: 'No. Susceptibility and an observed reaction differ.',
  },
  37: {
    focus: true,
    aim: 'Ask who can provide two affected X copies.',
    steps: [
      'The exam assumes both X chromosomes in an affected XXY child carry the recessive allele. In I, the mother has no affected X to provide.',
      'In II and III, maternal nondisjunction can supply two altered copies. A normal X can pass to another son.',
    ],
    trap: 'The extra X need not come from the father.',
    check: 'Which pairing is impossible under this model?',
    answer: 'Only I.',
  },
  38: {
    focus: true,
    aim: 'Start with the recessive phenotype.',
    steps: [
      'Short ears require two recessive copies, so q² = 160/1,000 = 0.16. Taking the square root gives q = 0.4.',
      'The dominant allele frequency is 0.6. Heterozygotes make up 2 × 0.6 × 0.4 = 48%, unchanged under equilibrium.',
    ],
    trap: 'Long ears include both dominant genotypes.',
    check: 'What fraction is homozygous dominant?',
    answer: '0.6² = 36%.',
  },
  39: {
    aim: 'Distinguish loss of DNA from reversal of DNA.',
    steps: [
      'The repeated segments point in the same direction. In the standard one-molecule model, the interval between them can be lost.',
      'That turns a longer sequence into a shorter one, a deletion. An inversion keeps the interval but reverses it.',
    ],
    trap: 'A frameshift describes a possible effect on translation.',
    check: 'Must a deletion shift the reading frame?',
    answer: 'No. Losing a complete codon preserves it.',
  },
  40: {
    focus: true,
    aim: 'Add the risks from both inheritance outcomes.',
    steps: [
      'Two heterozygous parents produce a ¾ chance of inheriting the dominant condition. That contributes ¾ × 70% = 52.5 percentage points.',
      'The remaining ¼ contributes ¼ × 4% = 1 point. Total risk is 53.5% under the stated model.',
    ],
    trap: 'Stopping at 52.5% assumes zero background risk.',
    check: 'If the background risk doubled, what would change?',
    answer: 'The total would rise to 54.5%.',
  },
  41: {
    focus: true,
    aim: 'Match the child’s bands to each parent first.',
    steps: [
      'Chromosome 1 shows both parents. On chromosome 15 every band matches the mother, including both maternal variants.',
      'That supports maternal uniparental disomy. Missing paternal expression and persistent hunger fit Prader–Willi syndrome.',
    ],
    trap: 'A simple deletion would not give the child both maternal variants.',
    check: 'Which parent’s contribution is absent here?',
    answer: 'The father’s chromosome 15 markers.',
  },
  42: {
    aim: 'Trace one recessive allele back through the mother.',
    steps: [
      'An affected child inherits one altered copy from each parent. The unaffected mother therefore carries one.',
      'Assuming one carrier among her parents, either could have supplied it. The maternal grandmother’s probability is ½.',
    ],
    trap: 'The mother is the known carrier. Her mother is one possible source.',
    caution: 'The class key gives 67%. That familiar two-thirds rule applies to an unaffected sibling of an affected child with two carrier parents. It does not follow for this grandmother.',
    check: 'What if the maternal grandfather is confirmed to lack the allele?',
    answer: 'The grandmother must have supplied it, barring a new mutation.',
  },
  43: {
    aim: 'Identify the disadvantage of being rare.',
    steps: [
      'In a small population, relatives are more likely to mate. Their offspring more often inherit two copies of harmful recessive alleles.',
      'Reduced fitness at low population size can produce an Allee effect.',
    ],
    trap: 'Carrying capacity concerns limits on a large population, while this question describes a small one.',
    check: 'What other difficulty could cause an Allee effect?',
    answer: 'Finding a mate when individuals are scarce.',
  },
  44: {
    aim: 'Find the process that conflicts with dormancy.',
    steps: [
      'Anhydrobiosis greatly reduces metabolic activity as the organism dries. Protective sugars and stress proteins can help preserve cell structures.',
      'Accelerating the cell cycle would require active growth and energy use, making it the exception.',
    ],
    trap: 'Protective responses can begin during drying, before deep dormancy.',
    check: 'Would faster DNA replication fit deep dormancy?',
    answer: 'No. Replication requires substantial resources.',
  },
  45: {
    focus: true,
    aim: 'Separate the yearly oscillation from the long-term increase.',
    steps: [
      'Northern Hemisphere land plants remove large amounts of CO₂ during summer growth.',
      'In winter, photosynthesis slows while respiration releases carbon. This explains the seasonal rise and fall.',
    ],
    trap: 'Fossil fuels drive the long-term increase. Seasonal energy use alone misses the major biological cycle.',
    check: 'Which season has stronger plant uptake in Washington?',
    answer: 'Summer.',
  },
  46: {
    focus: true,
    aim: 'Hold temperature fixed and compare the winners.',
    steps: [
      'At 34 °C and 70% humidity, T. castaneum wins 100% of contests. At 30% humidity it wins only 10%.',
      'Changing conditions can reverse the advantage. Fluctuations might therefore let both species persist.',
    ],
    trap: 'Separate trials under constant conditions do not prove coexistence in a fluctuating environment.',
    check: 'Who wins most often at 34 °C in dry conditions?',
    answer: 'T. confusum, with 90% of wins.',
  },
  47: {
    aim: 'Track each species’ outcome separately.',
    steps: [
      'Amensalism means one species is harmed and the other is unaffected. Competition instead imposes costs on both.',
      'The class key assumes the biofilm harms the second species while the producer is unaffected.',
    ],
    trap: 'A difference in biofilm formation alone does not show how either species affects the other.',
    caution: 'The stem gives no evidence of either species’ outcome. The keyed interaction is a hypothesis.',
    check: 'What would strengthen the competition explanation?',
    answer: 'Each species doing worse when the other is present.',
  },
  48: {
    aim: 'Set the sample fraction equal to the population fraction.',
    steps: [
      'Of the 33 animals caught later, 5 were marked. In the full population, 25 of N were marked.',
      'Set 5/33 = 25/N. Multiplying gives N = 25 × 33/5 = 165.',
    ],
    trap: 'The estimate assumes the marked animals mix freely and keep their marks.',
    check: 'If some marks disappear, which way is the bias?',
    answer: 'Upward. Fewer recognized recaptures inflate the estimate.',
  },
  49: {
    aim: 'Find evidence that can compare several possible relatives.',
    steps: [
      'Compare corresponding DNA sequences in whales, hippos and other candidate relatives.',
      'Shared derived changes across many independent regions can support a recent common ancestor. DNA provides a broad set of such comparisons.',
    ],
    trap: 'Similarity in body shape can arise independently when species face similar environments.',
    check: 'Would studying a hippo alone establish its closest relative?',
    answer: 'No. Relatedness requires comparison across lineages.',
  },
  50: {
    aim: 'Look for a shared feeding structure in a living animal.',
    steps: [
      'A choanoflagellate beats a flagellum to draw water past a collar of microvilli that traps food.',
      'Sponge collar cells, or choanocytes, have a strikingly similar arrangement. This supports a shared ancestral feeding mechanism.',
    ],
    trap: 'Living choanoflagellates and animals each evolved from a common ancestor.',
    check: 'Which part generates the water current?',
    answer: 'The beating flagellum.',
  },
}
