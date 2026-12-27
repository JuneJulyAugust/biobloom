import type { OpenCoaching } from './open-coaching'

export const coaching2020: Record<number, OpenCoaching> = {
  1: {
    aim: 'Read the two arrows as hydrogen bond acceptors.',
    steps: [
      'The carbonyl oxygen and ring nitrogen each have an available electron pair.',
      'Arginine has a positively charged side chain with several N–H groups that can donate hydrogen bonds to both sites.',
    ],
    trap: 'Leucine lacks a polar side chain.',
    check: 'Which partner supplies the hydrogens?',
    answer: 'The amino acid does.',
  },
  2: {
    aim: 'Identify the structure that physically pinches an animal cell.',
    steps: [
      'During cytokinesis, actin filaments and myosin form a ring just beneath the plasma membrane.',
      'As the ring contracts, it draws the membrane inward to form a cleavage furrow.',
    ],
    trap: 'The spindle moves chromosomes using microtubules.',
    check: 'Can nuclei divide without the cell splitting?',
    answer: 'Yes. One cell can retain two nuclei.',
  },
  3: {
    aim: 'Compare the pattern of DNA fragment sizes.',
    steps: [
      'The treated sample contains several distinct bands while untreated DNA remains near the top.',
      'During apoptosis, cutting between nucleosomes produces fragments of recurring lengths.',
    ],
    trap: 'Random breakdown tends to produce a smear.',
    check: 'What repeats along chromatin?',
    answer: 'DNA wrapped around histones, separated by short stretches of linker DNA.',
  },
  4: {
    aim: 'Separate DNA shape from the ability to copy it.',
    steps: [
      'A circular molecule can remain intact without ever being duplicated.',
      'Replication begins at an origin recognized by the cell’s replication machinery. The general requirement is an origin of replication.',
    ],
    trap: 'The name oriC refers specifically to a bacterial chromosome’s origin.',
    check: 'Does a selectable trait initiate copying?',
    answer: 'No. Selection and replication serve different functions.',
  },
  5: {
    aim: 'Choose the structure visible from the outside.',
    steps: [
      'A scanning electron microscope reveals the contours of exposed surfaces.',
      'A flagellum projects from a cell, making its shape accessible in an external view.',
    ],
    trap: 'Rough endoplasmic reticulum and lysosomes lie inside the cell.',
    check: 'Which view would reveal a flagellum’s internal microtubule arrangement?',
    answer: 'A thin cross section viewed by transmission electron microscopy.',
  },
  6: {
    aim: 'Ask which immune cell permanently rearranges its DNA.',
    steps: [
      'A developing B lymphocyte recombines segments of its immunoglobulin genes to make a distinct receptor.',
      'Those DNA changes remain in its nucleus and can limit the receptor diversity of descendants.',
    ],
    trap: 'Natural killer cells use a different recognition system.',
    check: 'Would switching gene expression alone restore deleted segments?',
    answer: 'No. The DNA sequence itself changed.',
  },
  7: {
    aim: 'Locate where the protein is made.',
    steps: [
      'Nutrient absorption and waste removal involve exchange across the cell surface. Long axons also need extensive plasma membrane.',
      'Secreted proteins are synthesized by ribosomes associated with rough endoplasmic reticulum.',
    ],
    trap: 'Export eventually uses the cell surface, but production happens internally.',
    check: 'Which membrane expands in antibody-producing plasma cells?',
    answer: 'Rough endoplasmic reticulum.',
  },
  8: {
    aim: 'Use charge at cytosolic pH to compare peptides.',
    steps: [
      'Negatively charged partners favor a positively charged binding surface. Count lysine and arginine against aspartate and glutamate.',
      'GPFMILKCRYTK has two lysines, one arginine and no acidic side chains.',
    ],
    trap: 'Most histidine side chains are neutral near pH 7.',
    check: 'Why can you ignore the two peptide ends here?',
    answer: 'Their charges approximately cancel.',
  },
  9: {
    aim: 'Identify which parts must move relative to each other.',
    steps: [
      'Proton flow turns the rotor and central shaft. The stator holds the catalytic head steady.',
      'Without that support, the head can turn with the shaft, reducing useful relative rotation.',
    ],
    trap: 'Reduced ATP synthesis follows the mechanical defect.',
    check: 'What drives catalytic shape changes?',
    answer: 'Rotation of the shaft relative to the head.',
  },
  10: {
    aim: 'Name the charge held by the resin.',
    steps: [
      'A cation exchanger has negative groups that attract positively charged proteins.',
      'Lowering pH generally adds positive charge to the protein, strengthening attraction if the resin remains ionized.',
    ],
    trap: 'The word cation names the captured ion, not the resin’s charge.',
    check: 'What happens as the pH rises toward the protein’s isoelectric point?',
    answer: 'Its net positive charge decreases.',
  },
  11: {
    aim: 'Ask whether the linked rings remain connected.',
    steps: [
      'The untreated network barely moves. The treated sample shows two mobile forms distinct from the linear reference.',
      'A type II topoisomerase can separate linked circles. Gyrase is the listed member of that family.',
    ],
    trap: 'Helicase separates paired strands within a duplex.',
    check: 'Can mobility identify a unique enzyme here?',
    answer: 'No. It provides evidence about topology.',
  },
  12: {
    aim: 'Trace the route through root cell walls.',
    steps: [
      'The dark belt marks the Casparian strip, a seal in the endodermal walls.',
      'It blocks the wall route toward the stele. Water and ions following that route must cross a selectively permeable membrane.',
    ],
    trap: 'Material already in the symplast has crossed a membrane earlier.',
    check: 'Where do lateral roots arise?',
    answer: 'In the pericycle.',
  },
  13: {
    aim: 'Locate synergids in the reproductive sequence.',
    steps: [
      'Synergids in the embryo sac help attract and receive the pollen tube.',
      'Losing them early can disrupt sperm delivery and double fertilization. A missing seed cannot later germinate.',
    ],
    trap: 'Pollen formation happens elsewhere, in the anther.',
    check: 'Which event fails first?',
    answer: 'Pollen tube guidance or reception.',
    caution: 'The key names germination, a downstream consequence. Double fertilization is the closer choice.',
  },
  14: {
    aim: 'Separate hormone actions from claims about transport.',
    steps: [
      'Auxin affects branching and gravity responses. Water stress stimulates abscisic acid production.',
      'In germinating cereals, gibberellin stimulates amylase secretion. Some hormones also move locally, ruling out universal vascular transport.',
    ],
    trap: 'Callus responses depend on the balance of hormones.',
    check: 'When does stored starch supply sugars?',
    answer: 'During germination.',
    caution: 'The key assumes cytokinin alone has no effect here. That is context dependent.',
  },
  15: {
    aim: 'Distinguish widening a ring from adding wood.',
    steps: [
      'An anticlinal division can produce two cambial initials side by side, increasing circumference.',
      'Periclinal divisions then add secondary xylem inward or secondary phloem outward while maintaining initials.',
    ],
    trap: 'Only cells retaining initial identity keep expressing the marker.',
    check: 'Which division adds thickness?',
    answer: 'A periclinal division, parallel to the stem surface.',
  },
  16: {
    aim: 'Explain why a root nodule needs an oxygen carrier.',
    steps: [
      'Nitrogen fixation depends on oxygen-sensitive nitrogenase, yet aerobic respiration supplies energy.',
      'Leghemoglobin binds oxygen reversibly, maintaining low free oxygen while supporting respiration. Its pigment gives active nodules a reddish tint.',
    ],
    trap: 'Low free oxygen differs from complete oxygen exclusion.',
    check: 'What does the heme group contain?',
    answer: 'Iron, which binds oxygen reversibly.',
  },
  17: {
    aim: 'Check both sides of each nutrient comparison.',
    steps: [
      'Boron contributes to plant cell wall structure. Mammals have no established equivalent requirement.',
      'Molybdenum supports enzymes in both plants and mammals, including mammalian sulfite oxidase.',
    ],
    trap: 'Magnesium is a plant macronutrient.',
    check: 'Which nutrient best fits the stated contrast?',
    answer: 'Boron alone.',
    caution: 'The key includes molybdenum. No listed combination cleanly satisfies the question.',
  },
  18: {
    aim: 'Trace charge first, then water.',
    steps: [
      'Pumping protons out makes the guard cell interior more negative. This favors potassium entry through channels.',
      'As solutes accumulate, water enters by osmosis. Rising turgor and uneven wall stiffness bow the cells apart.',
    ],
    trap: 'The potassium direction must agree with the voltage.',
    check: 'What happens if the cells lose water?',
    answer: 'Turgor falls and the pore narrows.',
  },
  19: {
    aim: 'Draw the two cell layers around a vein.',
    steps: [
      'In typical C4 anatomy, bundle sheath cells surround the vein and mesophyll lies outside them.',
      'Closely spaced veins shorten transport distances. Many C4 grasses also lack separate palisade and spongy layers.',
    ],
    trap: 'The first statement reverses the layers.',
    check: 'Where does Rubisco usually operate here?',
    answer: 'In the bundle sheath.',
    caution: 'The key includes succulence, which C4 photosynthesis does not require.',
  },
  20: {
    aim: 'Mark the full length of a thick filament.',
    steps: [
      'The A band includes the thick filament and regions where thin filaments overlap it.',
      'Alpha-actinin anchors thin filaments at the Z disc, outside the A band.',
    ],
    trap: 'Thin-filament proteins can occupy the overlap region even in relaxed muscle.',
    check: 'Which band keeps its width during contraction?',
    answer: 'The A band, because thick filament length stays constant.',
  },
  21: {
    aim: 'Explain the large volume and low concentration together.',
    steps: [
      'Very dilute urine suggests water is escaping instead of being reclaimed.',
      'Vasopressin normally increases collecting duct water permeability by promoting aquaporin insertion. Reduced signaling can leave a large volume of dilute urine.',
    ],
    trap: 'Renin primarily initiates a pressure and salt response.',
    check: 'What happens when water reabsorption increases?',
    answer: 'Urine volume falls and concentration rises.',
  },
  22: {
    aim: 'Follow the electrical signal between nodes.',
    steps: [
      'Myelin raises membrane resistance and lowers capacitance. Less local current leaks across the insulated membrane.',
      'Depolarization reaches the next node quickly, where voltage-gated sodium channels regenerate the impulse.',
    ],
    trap: 'Insulation does not enlarge the action potential.',
    check: 'Why does demyelination slow conduction?',
    answer: 'More current escapes before reaching the next node.',
    caution: 'The key’s sodium-gradient wording simplifies electrical current loss.',
  },
  23: {
    aim: 'Connect the fracture to the systemic clues.',
    steps: [
      'A fracture after a minor fall raises the possibility of unusually fragile bone.',
      'Excess parathyroid hormone can increase bone resorption and blood calcium. Elevated calcium can also explain thirst, nausea and sluggishness.',
    ],
    trap: 'Fatigue alone points to many organs.',
    check: 'Which observation links the clues most directly?',
    answer: 'Blood calcium would be informative in this example.',
  },
  24: {
    aim: 'Find the antigen that can activate B cells without conventional T cell help.',
    steps: [
      'Repetitive capsular sugars can cross-link many B cell receptors.',
      'Splenic marginal zone B cells respond rapidly to these bloodborne antigens. Losing that response particularly affects defense against encapsulated bacteria.',
    ],
    trap: 'An RNA genome says little about surface sugars.',
    check: 'What do conventional helper T cells recognize?',
    answer: 'Peptides displayed by MHC class II.',
  },
  25: {
    aim: 'Read one complete beat before comparing intervals.',
    steps: [
      'Look for a small P wave before each narrow QRS complex, then a broader T wave.',
      'The first tracing repeats that sequence with evenly spaced tall peaks and a consistent delay after each P wave.',
    ],
    trap: 'A regular rhythm alone is insufficient.',
    check: 'Which event produces the T wave?',
    answer: 'Ventricular repolarization.',
  },
  26: {
    aim: 'Compare production with time in circulation.',
    steps: [
      'The blood contains roughly a thousand red cells per white cell, yet the marrow has many neutrophil precursors.',
      'Red cells circulate for months. Neutrophils spend much less time in blood and require frequent replacement.',
    ],
    trap: 'A precursor count measures a stage of production.',
    check: 'What determines the steady circulating count?',
    answer: 'Entry rate multiplied by average residence time.',
  },
  27: {
    aim: 'Explain what residual uptake can tell you.',
    steps: [
      'A reduced signal suggests that actin contributes to uptake. A remaining signal has more than one possible explanation.',
      'Soluble material can enter with extracellular fluid during pinocytosis. The question proposes this as another route.',
    ],
    trap: 'Partial inhibition could also leave activity.',
    check: 'Does the observation prove a second pathway?',
    answer: 'No. The evidence is compatible with either explanation.',
  },
  28: {
    aim: 'Locate the mismatched protein in a skin layer.',
    steps: [
      'The epidermis is a sheet of epithelial cells rich in keratin.',
      'Elastin gives connective tissue the ability to recoil after stretching. In skin, that tissue lies mainly in the underlying dermis.',
    ],
    trap: 'A protein found in skin need not occur in both layers.',
    check: 'What supports a red cell’s flexible membrane?',
    answer: 'A spectrin network.',
  },
  29: {
    aim: 'Distinguish a pore from a signal for engulfment.',
    steps: [
      'Antibody binding can activate complement. Its terminal proteins assemble a membrane attack complex that forms a pore.',
      'The susceptible target here is a Gram-negative bacterial membrane.',
    ],
    trap: 'Opsonization tags a surface for phagocytes. It does not itself form the pore.',
    check: 'Which complement components form the complex?',
    answer: 'C5b, C6, C7, C8 and several C9 molecules.',
  },
  30: {
    aim: 'Separate the route of entry from patient behavior.',
    steps: [
      'Intravenous delivery reaches blood directly and bypasses initial absorption through the intestine.',
      'That changes bioavailability. Nothing about this route guarantees better adherence.',
    ],
    trap: 'Skipping the initial liver pass does not prevent later metabolism.',
    check: 'Which claim requires behavioral evidence?',
    answer: 'The claim of improved adherence.',
    caution: 'The claim that all oral drugs are small molecules is also too broad.',
  },
  31: {
    aim: 'Predict which way salt must move overall.',
    steps: [
      'Seawater is more concentrated than the body fluids of a marine bony fish. Water tends to leave the fish.',
      'Drinking replaces water but introduces salts. Specialized gill cells export excess salt through coordinated transport.',
    ],
    trap: 'A single pump direction cannot describe the entire epithelium.',
    check: 'Where does excess sodium chloride go?',
    answer: 'From blood into seawater.',
  },
  32: {
    aim: 'Classify the consequence along two axes.',
    steps: [
      'Punishment aims to reduce a behavior. Negative means removing a stimulus.',
      'Taking away access to a valued game removes something desirable after the unwanted outcome.',
    ],
    trap: 'An electric shock adds a stimulus, even though it feels unpleasant.',
    check: 'What if removing an unpleasant sound increases lever pressing?',
    answer: 'That is negative reinforcement.',
  },
  33: {
    aim: 'Ask how a bird can benefit through relatives.',
    steps: [
      'Helping parents raise siblings can increase indirect fitness in a monogamous family.',
      'If helpers later disperse to breed, the original cooperative group can dissolve. Extra local food need not prompt departure.',
    ],
    trap: 'Observation alone cannot establish the helpers’ future behavior.',
    check: 'Why does relatedness matter?',
    answer: 'Siblings can carry copies of the helper’s alleles.',
    caution: 'The key assumes eventual dispersal.',
  },
  34: {
    aim: 'Consider the number of active copies of FMR1.',
    steps: [
      'Methylation can silence the affected gene and reduce production of its protein.',
      'A male with one affected X lacks another copy. In a heterozygous female, some cells express the unaffected X.',
    ],
    trap: 'Dominance does not guarantee equal severity.',
    check: 'Why might two heterozygous females differ?',
    answer: 'Their patterns of X inactivation can differ.',
  },
  35: {
    aim: 'Trace the grandfather’s X chromosome to his daughter.',
    steps: [
      'The grandfather’s tremor syndrome suggests a premutation. He passes his X to every daughter.',
      'His daughter can carry that premutation and appear healthy at thirty because symptoms may begin much later.',
    ],
    trap: 'A son receives his father’s Y chromosome.',
    check: 'How can the grandson have a full mutation?',
    answer: 'The repeat can expand during maternal transmission.',
  },
  36: {
    aim: 'Separate advantages of recombination from the cost of finding mates.',
    steps: [
      'Recombination can unite favorable alleles and recreate genomes with fewer harmful mutations.',
      'At low density, potential mates may rarely encounter each other. This makes the proposed general advantage in sparse populations suspect.',
    ],
    trap: 'An example of a sexual species does not establish a trend.',
    check: 'Which cost rises with distance?',
    answer: 'The cost of locating a mate.',
  },
  37: {
    aim: 'Compare transmission by affected fathers and mothers.',
    steps: [
      'The affected father has three unaffected children. Both affected daughters pass the trait to all their children shown.',
      'This pattern fits mitochondrial inheritance because the egg supplies nearly all offspring mitochondria.',
    ],
    trap: 'Affected males can occur without passing on the trait.',
    check: 'What would challenge this explanation?',
    answer: 'Consistent transmission from affected fathers to their children.',
  },
  38: {
    aim: 'Convert two generations of growth into one generation of fitness.',
    steps: [
      'Divide each final count by its starting count. The two-generation ratio for C relative to A is (115/50) ÷ (105/33) ≈ 0.723.',
      'With constant relative fitness, take the square root to get 0.85.',
    ],
    trap: 'Stopping at 0.72 combines two generations.',
    check: 'How would three generations change the calculation?',
    answer: 'Take a cube root.',
  },
  39: {
    aim: 'Separate measurement cost from predictive accuracy.',
    steps: [
      'Measuring a few dozen known compounds generally requires less data analysis than interpreting whole genomes.',
      'That practical comparison holds even when the measurements cannot predict future cancer. Inherited susceptibility interacts with later changes and exposures.',
    ],
    trap: 'Sensitivity alone cannot prove predictive value.',
    check: 'What evidence would link a measurement to later disease?',
    answer: 'Follow-up comparing predictions with outcomes.',
  },
  40: {
    aim: 'Find the product of one process that disrupts the other.',
    steps: [
      'Oxygenic photosynthesis releases oxygen when water is split.',
      'Nitrogenase, the enzyme responsible for nitrogen fixation, is sensitive to oxygen. Different cell types can therefore carry out complementary tasks within one filament.',
    ],
    trap: 'Having both gene sets does not guarantee simultaneous activity.',
    check: 'Which process needs protection from oxygen?',
    answer: 'Nitrogen fixation.',
  },
  41: {
    aim: 'Ask whether the advantage fades as the trait spreads.',
    steps: [
      'Rare harmless mimics benefit when predators mostly meet genuinely defended models.',
      'As mimics become common, predators encounter more edible prey bearing the warning pattern. Avoidance can weaken.',
    ],
    trap: 'A trait spreading rapidly need not enjoy a rarity advantage.',
    check: 'Which example fits directly?',
    answer: 'Batesian mimicry.',
    caution: 'The keyed resistance outbreak gives no evidence of frequency dependence.',
  },
  42: {
    aim: 'Read the mother’s genotype one generation back.',
    steps: [
      'Egg contents reflect the mother’s genotype and direct early shell coiling.',
      'The first generation has genotype Dd but coils left because its mother was dd. A Dd mother produces right-coiling offspring regardless of their genotype.',
    ],
    trap: 'A 1:1 genotype ratio can accompany one phenotype.',
    check: 'Which mothers produce only left-coiling offspring?',
    answer: 'Those with genotype dd.',
  },
  43: {
    aim: 'Write down the outcome for each partner.',
    steps: [
      'A legitimate visitor receives nectar while delivering pollen. Both benefit.',
      'A robber obtains nectar while damaging the flower and withholding pollination. That gives one benefit and one cost.',
    ],
    trap: 'Amensalism requires an unaffected partner alongside the harmed one.',
    check: 'How could tougher sepals change the decision?',
    answer: 'Piercing them could cost more than a legitimate visit.',
  },
  44: {
    aim: 'Count reproductive episodes across a lifetime.',
    steps: [
      'Semelparity means allocating reproduction to a single episode.',
      'The salmon produces many eggs in one spawning period and then dies. The turtle returns to reproduce in multiple seasons.',
    ],
    trap: 'Producing only one sex says nothing about the number of episodes.',
    check: 'Could a semelparous species produce few offspring?',
    answer: 'Yes. The defining feature is timing.',
  },
  45: {
    aim: 'Predict the limit as prey become abundant.',
    steps: [
      'At low density, more prey reduce the time spent searching, so capture rate rises.',
      'When prey are plentiful, processing each meal still takes time. The rate approaches a ceiling, giving a hyperbolic curve.',
    ],
    trap: 'A linear curve has no ceiling.',
    check: 'What sets the ceiling in this model?',
    answer: 'The reciprocal of handling time per prey.',
  },
  46: {
    aim: 'Express five years as part of a doubling.',
    steps: [
      'Seventy years gives a growth factor of two. Five years is one fourteenth of that interval.',
      'With steady exponential growth, multiply 100 by 2^(5/70), giving about 105 deer.',
    ],
    trap: 'Adding five seventieths of 100 assumes linear growth.',
    check: 'How many deer after two full doublings?',
    answer: 'Four hundred, assuming the same growth rate.',
  },
  47: {
    aim: 'Give reproductive output a reference point.',
    steps: [
      'A bird’s offspring count tells you its output. To find relative fitness, compare that output with the population average.',
      'Four offspring against a mean of two gives relative fitness two.',
    ],
    trap: 'Flight endurance may influence reproduction but measures a different trait.',
    check: 'What would four offspring mean against a mean of eight?',
    answer: 'Relative fitness of 0.5.',
  },
  48: {
    aim: 'Track what remains after repeated meals.',
    steps: [
      'A predator eats many prey. A persistent compound can accumulate when uptake exceeds clearance.',
      'If its concentration rises from prey to predator, the food chain shows biomagnification.',
    ],
    trap: 'The key overstates retention. Some substances clear readily, and even persistent compounds can be partly eliminated.',
    check: 'What would weaken magnification?',
    answer: 'Rapid metabolism or excretion.',
  },
  49: {
    aim: 'Separate a visible pattern from its evolutionary origin.',
    steps: [
      'Phloem on both sides of xylem resembles an amphiphloic arrangement, even when seen in individual bundles.',
      'If the two arrangements evolved independently, their resemblance is homoplasy.',
    ],
    trap: 'A similar cross section alone cannot establish common ancestry or independent origin.',
    check: 'What further evidence would help?',
    answer: 'Map the anatomy onto a phylogeny and compare close relatives.',
  },
  50: {
    aim: 'Check the direction of nitrogen’s oxidation state change.',
    steps: [
      'In ammonium, nitrogen has oxidation state −3. In nitrite it is +3.',
      'The increase means oxidation. Nitrosomonas carries out this change during nitrification, making the proposed reduction incorrect.',
    ],
    trap: 'The organism’s energy source and the direction of electron transfer are separate questions.',
    check: 'What happens to nitrogen’s electrons?',
    answer: 'Nitrogen loses electrons in the oxidation.',
  },
}
