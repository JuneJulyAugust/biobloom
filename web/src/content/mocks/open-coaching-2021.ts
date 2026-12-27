import type { OpenCoaching } from './open-coaching'

export const coaching2021: Record<number, OpenCoaching> = {
  1: {
    aim: 'Find the DNA least accessible to tagging.',
    steps: [
      'A DNA segment must be physically exposed before a protein can reach it.',
      'Deacetylated histones retain positively charged lysines. Nearby DNA tends to be more tightly packed, reducing access.',
    ],
    trap: 'Noncoding DNA can lie in an actively transcribed region.',
    check: 'Which modification generally favors more accessible chromatin?',
    answer: 'Histone acetylation, which neutralizes lysine charges.',
  },
  2: {
    aim: 'Read the extent of unwinding in each trace.',
    steps: [
      'Breaking base pairs along a duplex describes helicase activity.',
      'The two-protein assembly makes much larger excursions than the single protein. This favors a helicase dimer for sustained unwinding.',
    ],
    trap: 'The horizontal axis is time. A long recording alone tells you little about the amount unwound.',
    check: 'What would a falling trace mean?',
    answer: 'Previously separated bases are pairing again.',
  },
  3: {
    aim: 'Look for an effect with the wrong direction.',
    steps: [
      'An extra carboxyl group can lose a proton, adding negative charge at a given pH.',
      'Reaching zero net charge then requires a lower pH. The predicted rise for tyrosine is backwards.',
    ],
    trap: 'Removing a methyl group from methionine really can expose a thiol.',
    check: 'What happens if you neutralize an acidic group instead?',
    answer: 'The isoelectric point tends to rise.',
  },
  4: {
    aim: 'Distinguish missing signal from excess background.',
    steps: [
      'Without the primary antibody the target loses specific recognition. With insufficient transfer too little target reaches the membrane.',
      'These two direct explanations are III and IV.',
    ],
    trap: 'Omitting the blocking protein generally increases background.',
    check: 'Does background establish that the target is missing?',
    answer: 'No. It can obscure a real signal.',
  },
  5: {
    aim: 'Ask whether a dark sensor rules out a toxin.',
    steps: [
      'Making fluorescent protein takes energy. A toxin that impairs energy production can suppress the signal.',
      'The toxin could be present even when the reporter stays dark. That is a false negative.',
    ],
    trap: 'Constant fluorescence gives no way to distinguish the two conditions.',
    check: 'What would a false positive look like?',
    answer: 'Light in the absence of toxin.',
  },
  6: {
    focus: true,
    aim: 'Compare the heights of both red peaks.',
    steps: [
      'Start at the reactants for the forward direction. Arrow A reaches only the first red peak.',
      'The second peak is higher. In this diagram the first arrow therefore understates the overall barrier.',
    ],
    trap: 'The energy difference between reactants and products is unchanged by catalysis.',
    check: 'Where do you start measuring the reverse barrier?',
    answer: 'At the product energy level.',
  },
  7: {
    aim: 'Find the claim that conflicts with continued division.',
    steps: [
      'Repeated replication tends to shorten the ends of linear chromosomes.',
      'Most tumors that sustain proliferation maintain those ends, often through telomerase. General loss of elongation capacity would undermine continued division.',
    ],
    trap: 'Telomerase uses its own RNA as the template.',
    check: 'Which normal lineage needs long-term telomere maintenance?',
    answer: 'The germ line.',
  },
  8: {
    focus: true,
    aim: 'Count the plus signs in each row.',
    steps: [
      'An early block leaves more downstream compounds that can bypass it. A last-step block leaves only the final product.',
      'Rows 4, 2, 1 and 3 have four, three, two and one plus signs respectively. That gives the order.',
    ],
    trap: 'The table columns need not appear in pathway order.',
    check: 'Which row identifies the last step?',
    answer: 'Row 3, since only G bypasses the block.',
  },
  9: {
    focus: true,
    aim: 'Track electrons entering and leaving cytochrome c.',
    steps: [
      'With less NADH supplying electrons and oxygen available to accept them, cytochrome c is more likely to lose electrons.',
      'Blocking complex IV traps electrons upstream. Blocking ATP synthase builds a proton gradient that slows flow. Only I fits.',
    ],
    trap: 'An electron carrier gains electrons when reduced.',
    check: 'What comes immediately beyond cytochrome c?',
    answer: 'Complex IV.',
  },
  10: {
    aim: 'Check both branch endpoints for every proposal.',
    steps: [
      'Without enzyme 3 the branch to F fails. The route to D still works.',
      'If F is already available, both essential products are accounted for. An intermediate upstream of a block cannot bypass it.',
    ],
    trap: 'A solution that restores just one product fails if the other branch is also blocked.',
    check: 'If the shared first step fails, is a single branch product enough?',
    answer: 'No. The other branch still lacks its input.',
  },
  11: {
    aim: 'Follow stored carbon into a growing seedling.',
    steps: [
      'In a maize grain the scutellum stores oil. Its carbon can enter sugars through the glyoxylate cycle and gluconeogenesis.',
      'The growing embryo axis consumes those sugars. The intended route appears to be C to D.',
    ],
    trap: 'The carbon can travel in a different molecule after conversion.',
    caution: 'The label endpoints are faint. Confirm the scutellum and embryo axis with the instructor.',
    check: 'Why use reserves early in germination?',
    answer: 'The seedling cannot yet photosynthesize enough to fuel growth.',
  },
  12: {
    aim: 'Follow protons as the light-driven gradient weakens.',
    steps: [
      'Light normally concentrates protons in the thylakoid lumen. Blocking electron flow reduces that input.',
      'Protons continue to return to the stroma. Lumen pH rises and stromal pH falls.',
    ],
    trap: 'A rise in proton concentration means a fall in pH.',
    check: 'Which side starts more acidic in the light?',
    answer: 'The lumen, where protons accumulate.',
  },
  13: {
    focus: true,
    aim: 'Write the four whorls before changing any gene.',
    steps: [
      'Sepal, petal, petal, sepal means A, AB, AB, A. Replace every A with C.',
      'The pattern becomes C, BC, BC, C, giving carpels and stamens throughout. Only III works.',
    ],
    trap: 'Removing A only where B acts leaves the outer sepal intact.',
    check: 'What organ forms with B and C together?',
    answer: 'A stamen.',
  },
  14: {
    aim: 'Ask which flash interrupts a long night.',
    steps: [
      'Red light at 660 nm raises active phytochrome and mimics a night break. This favors the long-day plant.',
      'Far-red light at 750 nm lowers active phytochrome, favoring the short-day plant. Choose II and III.',
    ],
    trap: 'Short-day plants need a sufficiently long uninterrupted night.',
    check: 'Which flash can reverse a red night break?',
    answer: 'A subsequent far-red flash.',
  },
  15: {
    aim: 'Read the changes on opposite sides of the block.',
    steps: [
      'Auxin moving down the shoot supports vascular differentiation and fruit development. Both slow when less hormone reaches the lower region.',
      'Auxin can accumulate above the block, where very high concentrations can also reduce growth.',
    ],
    trap: 'The effect of a growth hormone depends on dose and tissue.',
    check: 'Where should the hormone accumulate first?',
    answer: 'Immediately above the block.',
  },
  16: {
    aim: 'Match each image to the claim it supports.',
    steps: [
      'Rows of stomata suggest a monocot. Prominent rings of bundle sheath cells suggest C₄ anatomy.',
      'The large thin-walled cells lose water and turgor when external water potential falls below theirs. Keep I, II and IV.',
    ],
    trap: 'The images give little evidence of a thick cuticle.',
    check: 'What can loss of turgor in these cells cause?',
    answer: 'Leaf rolling that reduces exposed area.',
  },
  17: {
    aim: 'Locate the second region of young dividing cells.',
    steps: [
      'Moving outward, the first cambium produces vascular tissues. The second is the cork cambium.',
      'The circled ages decline as you approach this second cambium from inside. Its inner product is phelloderm.',
    ],
    trap: 'Cork forms on the outer side. Secondary phloem forms outside the first cambium.',
    check: 'Which cells are youngest in a new layer?',
    answer: 'Those next to the cambium that produced them.',
  },
  18: {
    focus: true,
    aim: 'Identify the most distinctive rows first.',
    steps: [
      'Tension marks xylem in III. High sugar marks phloem in IV. The dead tissue in V fits mature sclerenchyma.',
      'High starch and oxygen production suggest photosynthetic parenchyma in I. Living support tissue, collenchyma, fits II by elimination.',
    ],
    trap: 'Positive pressure alone fits several living tissues.',
    check: 'Which tissue conducts sugar?',
    answer: 'Phloem in IV.',
  },
  19: {
    aim: 'Predict oxygen binding and sickling separately.',
    steps: [
      'Fetal hemoglobin holds oxygen more tightly, reaching the same saturation at lower oxygen pressure. Its curve shifts left.',
      'It also interferes with sickle hemoglobin polymerization, reducing sickling and symptoms.',
    ],
    trap: 'Higher oxygen affinity alone does not explain protection from sickling.',
    check: 'How does the pressure at half saturation change?',
    answer: 'It falls as affinity rises.',
  },
  20: {
    focus: true,
    aim: 'Follow two successive inhibitory effects.',
    steps: [
      'After sperm entry, cortical rotation moves dorsal determinants toward the opposite side. The released inhibitor reduces GSK3 activity there.',
      'Less β-catenin is marked for destruction. Its concentration rises and dorsal development follows opposite sperm entry.',
    ],
    trap: 'The vesicles carry the inhibitor. The kinase itself originally occurs throughout the egg.',
    check: 'Where would active GSK3 keep β-catenin low?',
    answer: 'On the side with less inhibitor.',
  },
  21: {
    aim: 'Find one gland that links salt balance to glucose.',
    steps: [
      'Reduced aldosterone lowers sodium retention and can lower blood volume and pressure.',
      'Reduced cortisol weakens support for blood glucose during fasting. The adrenal cortex produces both hormones.',
    ],
    trap: 'The adrenal medulla produces catecholamines. It cannot account for a loss of aldosterone.',
    check: 'Which hormone acts directly on kidney sodium recovery?',
    answer: 'Aldosterone.',
  },
  22: {
    focus: true,
    aim: 'Convert every rate to minutes before dividing.',
    steps: [
      'Plasma has 3 mg/mL. Filtration delivers 3 × 140 = 420 mg/min. Reabsorption removes 375, leaving 45 mg/min.',
      'Urine flow is 1,800/1,440 = 1.25 mL/min. Divide 45 by 1.25 to get 36 mg/mL.',
    ],
    trap: 'The excreted rate still needs a volume denominator.',
    check: 'If urine flow doubled at unchanged excretion, what concentration would result?',
    answer: '18 mg/mL.',
  },
  23: {
    aim: 'Follow a mineral released from damaged bone.',
    steps: [
      'Bone stores large quantities of calcium. Increased breakdown can raise calcium in blood.',
      'Abnormal plasma cells can crowd out healthy marrow cells, making higher red cell counts unlikely.',
    ],
    trap: 'Abundant abnormal antibody does not imply better infection protection.',
    check: 'What happens if red cell production falls?',
    answer: 'Anemia can develop.',
  },
  24: {
    aim: 'Check the heart and ventilation claims independently.',
    steps: [
      'A toad pushes air into the lungs by raising pressure in its mouth.',
      'The heart has two atria and one ventricle. The four-chamber claim makes the pair incorrect.',
    ],
    trap: 'Crocodilians are an exception among living nonavian reptiles. They have four chambers.',
    check: 'How many ventricles does the toad have?',
    answer: 'One.',
  },
  25: {
    focus: true,
    aim: 'Keep the negative sign of chloride in the equation.',
    steps: [
      'For an anion, making the outside-to-inside ratio smaller makes the equilibrium potential less negative.',
      'At equal outside concentrations, the neuron at −40 mV therefore contains more chloride than one at −90 mV.',
    ],
    trap: 'Net flux depends on the difference between membrane voltage and equilibrium potential. The resting voltage is unspecified.',
    check: 'At what voltage is net chloride flux zero here?',
    answer: '−40 mV.',
  },
  26: {
    aim: 'Separate signs of congestion from a claim about prevention.',
    steps: [
      'Elevated filling pressures can promote fluid accumulation in the lungs. Pulmonary crackles and breathlessness fit that mechanism.',
      'Routine calcium channel blockade is not an established strategy for preventing heart failure readmissions. That general claim is false.',
    ],
    trap: 'A medicine used for another cardiovascular condition need not improve heart failure outcomes.',
    check: 'Which test can show ventricular motion and pumping function?',
    answer: 'Echocardiography.',
  },
  27: {
    aim: 'Locate the first major decline in each curve.',
    steps: [
      'Salivary amylase starts carbohydrate digestion in the mouth. Pepsin begins substantial protein digestion in the stomach.',
      'Most fat digestion occurs in the small intestine. A, B and C therefore represent carbohydrates, proteins and lipids.',
    ],
    trap: 'The graph measures material remaining. A steep drop means rapid digestion.',
    check: 'Which curve starts falling during stomach digestion?',
    answer: 'B, the protein curve.',
  },
  28: {
    aim: 'Find the incorrect pairing of T cell and display molecule.',
    steps: [
      'Infected cells typically display internal viral peptides on MHC I. Cytotoxic CD8 T cells recognize them and kill the cell.',
      'The option pairing that killing response with MHC II switches pathways.',
    ],
    trap: 'MHC II normally presents peptides to CD4 helper T cells.',
    check: 'Which innate cell can kill infected cells early?',
    answer: 'A natural killer cell.',
  },
  29: {
    aim: 'Ask what lets a muscle fiber relax.',
    steps: [
      'Calcium binding to troponin permits contraction. Pumps then return calcium to the sarcoplasmic reticulum.',
      'Slower removal leaves more calcium near troponin and prolongs relaxation.',
    ],
    trap: 'Preventing calcium from binding troponin would reduce peak tension.',
    check: 'What rises first during activation, calcium or force?',
    answer: 'Cytosolic calcium rises before force.',
  },
  30: {
    aim: 'Put the pivot, effort and load in order.',
    steps: [
      'The elbow is the pivot. The biceps pulls on the forearm close to the elbow, while resistance acts at the hand.',
      'Effort between pivot and load identifies a third-class lever.',
    ],
    trap: 'A long effort arm gives a force advantage. A long load arm favors speed and range.',
    check: 'What sits in the middle of a second-class lever?',
    answer: 'The load.',
  },
  31: {
    aim: 'Find a benefit that bypasses kin selection.',
    steps: [
      'Helping relatives raise more chicks can pass on alleles the helper shares with them.',
      'Laying her own eggs in the nest gives a female direct reproductive success, an alternative explanation.',
    ],
    trap: 'A behavior can provide both kinds of benefit.',
    check: 'Which observation would strengthen the kin explanation?',
    answer: 'Helpers preferentially raising close relatives’ chicks.',
  },
  32: {
    aim: 'Compare the direction of the arrows before and after feeding.',
    steps: [
      'Initially the fish scatter or circle. After food appears, they align toward a food location.',
      'A coordinated group decision fits collective cognition.',
    ],
    trap: 'The images show no repeated reinforcement history to establish operant conditioning.',
    check: 'What would habituation look like?',
    answer: 'A weaker response after repeated harmless stimulation.',
  },
  33: {
    focus: true,
    aim: 'Compare calories per minute including time spent searching.',
    steps: [
      'Food 1 gives 100/30 = 3.33. Expected search time for food 2 is 0.8 × 80 + 0.2 × 150 = 94 minutes.',
      'Food 2 gives 1,000/274 ≈ 3.65, so leave. The worst case yields 1,000/330 ≈ 3.03.',
    ],
    trap: 'One slow search can reverse the ranking.',
    check: 'What search time gives a tie?',
    answer: '120 minutes, making 300 minutes total.',
  },
  34: {
    focus: true,
    aim: 'Explain why only 3 of 16 offspring lack the response.',
    steps: [
      'A Ww × Ww cross gives 4/16 ww. One of those four must regain the response.',
      'Independent recessive suppression rescues ww ss, leaving ww S_ at ¼ × ¾ = 3/16. That predicts 300.',
    ],
    trap: 'A dominant rescue would leave only 1/16 unaffected by rescue.',
    check: 'How many ww ss animals are expected?',
    answer: '100 of 1,600.',
  },
  35: {
    focus: true,
    aim: 'Compute the probability of the entire six-base pattern.',
    steps: [
      'With 80% GC, each G or C has probability 0.4 and each A or T has probability 0.1. The pattern has four AT bases and two GC bases.',
      'Multiply 0.1⁴ × 0.4² by six million to get about 96 sites. Choose 100.',
    ],
    trap: 'The reverse complement is identical, so counting both strands doubles the same sites.',
    check: 'How likely is one specified A?',
    answer: '0.1.',
  },
  36: {
    focus: true,
    aim: 'Ask when selection can see the new allele.',
    steps: [
      'Even as a rare heterozygote, a fish carrying FISH1 has the advantage. That allows early expansion.',
      'Later most remaining FISH2 copies hide in heterozygotes, slowing their removal. Graph B shows this prolonged approach to fixation.',
    ],
    trap: 'A dominant allele can be rare. Dominance describes expression.',
    check: 'What would delay the initial spread?',
    answer: 'An advantage expressed only in homozygotes.',
  },
  37: {
    aim: 'Distinguish inheritance of DNA from expression of each gene.',
    steps: [
      'A DNA segment can remain present even when one of its genes has lost function.',
      'A local interruption can affect a single trait while neighboring genes continue to function.',
    ],
    trap: 'Treating linked traits as one indivisible unit hides that distinction.',
    check: 'Does a missing trait prove the whole DNA segment is absent?',
    answer: 'No. Gene function and physical presence are separate questions.',
  },
  38: {
    aim: 'Find the event mislabeled as disruptive selection.',
    steps: [
      'Disruptive selection favors both extremes over intermediates of a trait.',
      'An eruption killing most mice describes a population bottleneck. No survival advantage for both color extremes is given.',
    ],
    trap: 'A changed color frequency can arise from chance survival.',
    check: 'What evidence would support disruption?',
    answer: 'Both light and dark mice surviving better than intermediate mice.',
  },
  39: {
    focus: true,
    aim: 'Place the outermost pair on a number line.',
    steps: [
      'Set C at 0 and D at 23. B lies 17 units from C, leaving 6 to D.',
      'A is 11 units from D, placing it at 12. The order C–A–B–D gives AB = 5.',
    ],
    trap: 'Check every supplied distance before accepting a map.',
    check: 'What is the predicted AC distance?',
    answer: 'About 12 map units.',
  },
  40: {
    aim: 'Require both extra DNA and inheritance.',
    steps: [
      'Misaligned homologs can exchange unequal segments during crossing over. One resulting chromosome carries a duplication.',
      'A germline duplication can pass to offspring, where the extra copy can diverge.',
    ],
    trap: 'Changing gene expression alone creates no extra DNA copy.',
    check: 'What happens to the reciprocal chromosome?',
    answer: 'It loses the corresponding segment.',
  },
  41: {
    aim: 'Include the chance that the mother carries the allele.',
    steps: [
      'Her affected brother implies their mother is a carrier under the usual assumptions. The woman’s carrier chance is ½.',
      'Multiply ½ carrier × ½ son × ½ transmission = ⅛, or 12.5%.',
    ],
    trap: 'The first child’s sex is unknown.',
    check: 'What if the child were known to be a son?',
    answer: 'The risk becomes ¼.',
  },
  42: {
    aim: 'Use the daughter and her father to test inheritance.',
    steps: [
      'Unaffected parents repeatedly have affected children, suggesting recessive inheritance. An affected daughter with an unaffected father argues against ordinary X-linked recessive transmission.',
      'Tay-Sachs is autosomal recessive and fits both observations. Achondroplasia is generally dominant.',
    ],
    trap: 'The number of affected sons alone can be misleading.',
    check: 'Who supplies the daughter’s paternal X?',
    answer: 'Her father.',
  },
  43: {
    focus: true,
    aim: 'Recover hidden alleles from nested phenotype groups.',
    steps: [
      'Brown requires two brown copies, so its frequency is √0.25 = 0.50. Nonblack mice make up 0.49.',
      'Gray plus brown therefore equals √0.49 = 0.70. Gray is 0.20 and black 0.30. Gray < black < brown.',
    ],
    trap: 'A dominant phenotype can hide a common recessive allele.',
    check: 'What fraction are gray homozygotes?',
    answer: '0.20² = 4%.',
  },
  44: {
    aim: 'Separate temperature tolerance from oxygen use.',
    steps: [
      'Growth at 55 °C favors the thermophile description among the choices.',
      'Growth in air is compatible with aerobic metabolism. The key combines these two observations.',
    ],
    trap: 'Surviving oxygen exposure alone cannot establish that oxygen is required.',
    check: 'Could a facultative anaerobe also grow in air?',
    answer: 'Yes. It can grow with or without oxygen.',
  },
  45: {
    aim: 'Follow the nutrient pulse through time.',
    steps: [
      'Extra nutrients can increase algal production. Suspended algae also make the water cloudier, raising turbidity.',
      'These changes support II and III. Later decomposition can consume oxygen and reduce diversity.',
    ],
    trap: 'Daytime photosynthesis alone cannot predict the dissolved oxygen level a month later.',
    check: 'What process continues to consume oxygen at night?',
    answer: 'Respiration.',
  },
  46: {
    focus: true,
    aim: 'Compare the evenness of the five species.',
    steps: [
      'Pines dominate, while a single fig is rare. Halving the pines or bringing figs up to six makes the shares more even.',
      'Removing four of six poplars makes another species scarce. Only I and II raise the index.',
    ],
    trap: 'All five species remain present in each scenario. Their relative abundance changes.',
    check: 'When is this index largest for five species?',
    answer: 'When each accounts for one fifth of all trees.',
  },
  47: {
    aim: 'Find the least typical trait of an early colonizer.',
    steps: [
      'Bare volcanic ground favors rapid establishment, many offspring and tolerance of poor soil.',
      'Type I survivorship means most young survive into older age. That fits poorly with heavy early losses.',
    ],
    trap: 'Reproducing once concerns reproductive timing. It does not specify survival by age.',
    check: 'Which curve features heavy juvenile mortality?',
    answer: 'Type III.',
  },
  48: {
    aim: 'Find one habitat that explains both heat and oxygen demands.',
    steps: [
      'A compact body with short limbs exposes less surface per unit volume, limiting heat loss in the cold.',
      'At high altitude oxygen partial pressure falls. Higher hemoglobin affinity can help loading there. Alpine tundra supplies both conditions.',
    ],
    trap: 'Cold alone does not explain the oxygen clue.',
    check: 'What cost might higher affinity impose?',
    answer: 'Oxygen may be harder to release to tissues.',
  },
  49: {
    focus: true,
    aim: 'Minimize changes on the branches for each trait.',
    steps: [
      'Giving C trait I permits one change separating E from the rest. Giving C trait II leaves only B different.',
      'Leaving trait III absent in C permits a single change in D. The simplest set for C is I and II.',
    ],
    trap: 'The closest pair is A and B together. Neither alone determines C.',
    check: 'Which species alone has trait III under this reconstruction?',
    answer: 'D.',
  },
  50: {
    aim: 'Classify the specimen before using development.',
    steps: [
      'The spiny sea urchin is an echinoderm. Echinoderms and chordates belong to the deuterostomes.',
      'The nautilus and scallop are mollusks, and the spider is an arthropod. All three are protostomes.',
    ],
    trap: 'Radial symmetry in the adult does not make a sea urchin a jellyfish.',
    check: 'What symmetry do typical sea urchin larvae have?',
    answer: 'Bilateral symmetry.',
  },
}
