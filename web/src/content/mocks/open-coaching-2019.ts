import type { OpenCoaching } from './open-coaching'

// Follow the 50-question class paper. Chapter practice has 47 consecutively numbered IDs.
export const coaching2019: Record<number, OpenCoaching> = {
  1: {
    aim: 'Find an environment that rewards many positive charges.',
    steps: [
      'At cellular pH, most lysine side chains carry a positive charge. A stretch rich in lysine will attract a negative surface.',
      'DNA has negatively charged phosphates. Lysine-rich histone tails can bind that backbone.',
    ],
    trap: 'A membrane protein can have charged loops, but its lipid-facing span usually favors nonpolar side chains.',
    check: 'What happens to this attraction if a lysine is acetylated?',
    answer: 'It weakens locally because acetylation neutralizes the positive charge.',
  },
  2: {
    aim: 'Read the two slopes before inferring anything about division.',
    steps: [
      'As drug concentration rises, the Taxol curve climbs from about 125 to 350. The colchicine curve drops from about 95 to 30.',
      'Spindle fibers consist of microtubules assembled from tubulin. The key takes the higher reading as support for spindle assembly.',
    ],
    trap: 'The vertical axis measures tubulin. It gives no count of successful cell divisions.',
    caution: 'The key uses a simplified model. Taxol can stabilize microtubules so strongly that mitosis stalls.',
    check: 'Could an assembled spindle still fail to move chromosomes?',
    answer: 'Yes. Chromosome movement depends on microtubules growing and shortening.',
  },
  3: {
    aim: 'Identify the part of the polypeptide that makes each bond.',
    steps: [
      'Every peptide backbone repeats carbonyl oxygens and, at most residues, N–H groups. They can hydrogen-bond along or between stretches of the chain.',
      'Regular patterns of these bonds stabilize α helices and β sheets. Both are secondary structure.',
    ],
    trap: 'A membrane location gives context. It does not change which structural level these repeating backbone bonds stabilize.',
    check: 'Which level describes the order of the amino acids?',
    answer: 'Primary structure, held together by covalent peptide bonds.',
  },
  4: {
    aim: 'Find a hydrogen attached directly to an electronegative atom.',
    steps: [
      'Follow the arrows to the bonds they indicate. The explicitly drawn H near E belongs to carbon.',
      'At D, oxygen pulls electron density away from H. The exposed, partially positive H can hydrogen-bond to an oxygen on another molecule.',
    ],
    trap: 'The ring nitrogen has a lone pair and can accept a hydrogen bond when neutral. The arrows near it point to C–N bonds.',
    check: 'Can the neutral hydroxyl oxygen also accept a hydrogen bond?',
    answer: 'Yes. It has available lone pairs.',
  },
  5: {
    aim: 'Track the electron donor and the ring carbons separately.',
    steps: [
      'At step 1, NADH becomes NAD⁺. It gives up electrons, and O₂ accepts electrons as two hydroxyl groups appear on the ring.',
      'Each affected carbon gains a bond to oxygen. Its oxidation state rises. The product at step 2 is acetyl-CoA, which can enter the citric acid cycle.',
    ],
    trap: 'Seeing NADH used does not identify which molecule gained electrons.',
    caution: 'The key gives B. It correctly identifies a redox step but reverses the change in toluene. The ring is oxidized.',
    check: 'Which cofactor is oxidized in step 1?',
    answer: 'NADH. It becomes NAD⁺.',
  },
  6: {
    aim: 'Test whether a smaller signal justifies the word “none.”',
    steps: [
      'A general fluorescence probe gives a lower signal. That supports a decrease in reactive oxygen species, without identifying their only source.',
      'RNA interference may leave some target messenger RNA intact (III). In the standard small interfering RNA model, a duplex supplies the guide strand (IV).',
    ],
    trap: 'I and II propose alternatives. Neither explains why a decrease would establish complete loss of function.',
    check: 'If the signal fell by 90%, what could you still detect?',
    answer: 'A residual signal of 10% of the starting value, assuming the same background correction.',
    focus: true,
  },
  7: {
    aim: 'Explain how one stimulus can activate many different T cells.',
    steps: [
      'Normally a T-cell receptor recognizes a particular peptide held in a groove of an MHC molecule.',
      'A bacterial superantigen can bridge MHC class II outside that groove to a shared region of many T-cell receptors. This explains broad activation and fits I and IV.',
    ],
    trap: 'II names the right partners but puts the contact in the usual peptide-binding site. That would miss the reason so many clones respond.',
    check: 'Would all activated cells have to recognize the same ordinary peptide?',
    answer: 'No. The bridge bypasses that usual specificity.',
  },
  8: {
    aim: 'Separate the need for tight packing from the chemistry of stabilization.',
    steps: [
      'Every third residue faces the crowded center of the collagen triple helix. Glycine fits because its side chain is a single H.',
      'Hydroxyproline adds an –OH group that can participate in hydrogen bonding with water. It also favors a stable chain geometry.',
    ],
    trap: 'Glycine’s tiny side chain creates room. It lacks the polar group needed to provide the extra hydrogen bonds in B.',
    check: 'Why could one bulky substitution disturb three chains?',
    answer: 'A side chain pointing into the shared center can force neighboring chains apart.',
  },
  9: {
    aim: 'Look for a proton carrier that can also move through a lipid membrane.',
    steps: [
      'A phenolic –OH can take up and release H⁺. Its aromatic ring helps the neutral form enter the membrane.',
      'In D, two electron-withdrawing nitro groups help spread the negative charge left after proton loss. These are the two nitro groups of dinitrophenol.',
    ],
    trap: 'C also has an acidic hydrogen, but it belongs to a carboxyl group. C is benzoic acid.',
    check: 'What happens to ATP yield if protons bypass ATP synthase?',
    answer: 'Less ATP is made per electron pair transferred.',
    focus: true,
  },
  10: {
    aim: 'Find the exception to the protected-site explanation.',
    steps: [
      'Immune activity is regulated especially tightly inside the eye. Persistence there can cause inflammation that affects vision, so A fits the premise.',
      'The liver is a major site of immune surveillance. The proposed liver reinfection in B does not follow from the protected-site mechanism described.',
    ],
    trap: 'An organ can be affected during an illness without serving as the particular kind of protected site in the stem.',
    check: 'Does finding a viral fragment alone establish an infectious particle?',
    answer: 'No. Fragments can remain after intact infectious particles are gone.',
  },
  11: {
    aim: 'Use channel structure to eliminate two statements first.',
    steps: [
      'Plasmodesmata connect plant cells through membrane-lined channels that can pass certain proteins and RNAs (II, IV). Animal gap junctions have protein-lined pores, ruling out III.',
      'Lipid-facing stretches of a membrane protein tend to be nonpolar. Eliminate V. Only A remains.',
    ],
    trap: 'A channel crossing a membrane can have its pore lined by protein. The two descriptions refer to different surfaces.',
    caution: 'I is imprecise. Desmosomes anchor intermediate filaments. Cardiac muscle uses desmin, while keratins are typical in epithelia.',
    check: 'Which way would a polar residue usually face in a water-filled pore?',
    answer: 'Inward toward the water.',
  },
  12: {
    aim: 'Find the weakest generalization about plant hormones.',
    steps: [
      'Hormones can act at low concentrations and collectively coordinate growth, development and stress responses.',
      'Their chemistry varies. Ethylene is a gas, and brassinosteroids have a large lipid-like skeleton. A is the intended exception.',
    ],
    trap: 'A small effective dose tells you about potency. It cannot tell you the size or water solubility of the molecule.',
    check: 'Would rapid diffusion of ethylene imply that all hormones travel the same way?',
    answer: 'No. Some, such as auxin, also depend on transport proteins.',
  },
  13: {
    aim: 'Use the organelle to choose the correct electron carrier.',
    steps: [
      'Pale leaves and accumulated ADP suggest poor light capture and less ATP production in the chloroplast.',
      'Photosynthetic electron flow also supplies electrons to reduce NADP⁺ to NADPH. Slower flow can leave more of that pool in its oxidized form, NADP⁺.',
    ],
    trap: 'NAD⁺ looks similar. The final electron acceptor in linear photosynthetic electron flow carries the extra phosphate.',
    check: 'Which form donates reducing power to the Calvin cycle?',
    answer: 'NADPH, which returns to NADP⁺ after donating electrons.',
    focus: true,
  },
  14: {
    aim: 'Convert both units before multiplying by the particle count.',
    steps: [
      'The extra 50 mM NaCl is 0.050 mol/L. At 20 °C, the absolute temperature is 293 K.',
      'Each NaCl gives two ions. The change in solute potential is −2 × 0.050 × 0.00831 × 293 ≈ −0.243 MPa.',
    ],
    trap: 'A result near −0.122 MPa counts each salt unit once. A magnitude near 243 uses millimoles as moles.',
    check: 'What if the same concentration came from a sugar that stays intact?',
    answer: 'One particle per molecule gives about −0.122 MPa.',
  },
  15: {
    aim: 'Trace how adding salt outside a root changes the water gradient.',
    steps: [
      'The extra 50 mM salt lowers soil solute potential by about 0.243 MPa. At fixed pressure, soil water potential falls by the same amount.',
      'Water moves toward lower water potential. This weakens inward flow and favors water loss if soil potential drops below root potential.',
    ],
    trap: 'A lower soil potential favors movement toward the soil. The actual direction still depends on both values.',
    check: 'If soil is at −0.5 MPa and the root at −0.7 MPa, which way does water move?',
    answer: 'Into the root, where water potential is lower.',
  },
  16: {
    aim: 'Test the claim about simultaneous growth on a single tree.',
    steps: [
      'A shoot tip can lengthen as its apical meristem adds cells. This is primary growth.',
      'At the same time, vascular cambium lower down the trunk can add wood and increase girth. Those two locations disprove C.',
    ],
    trap: '“Secondary” describes the type of tissue produced. It does not require every growing tip to finish elongating first.',
    check: 'Could a tropical tree still form growth rings?',
    answer: 'Yes. A seasonal dry period can also interrupt growth.',
  },
  17: {
    aim: 'Use the location and texture of the leaf damage together.',
    steps: [
      'Notice the puckered, misshapen new leaves. Ask what rapidly expanding cells need to build as they grow.',
      'Boron helps link pectin molecules in new cell walls. A shortage can distort young leaves, make them brittle and stop shoot growth.',
    ],
    trap: 'Iron deficiency also affects young leaves. Its classic clue is loss of green color between the veins.',
    check: 'Which clue would most strongly shift your answer toward iron?',
    answer: 'Yellow tissue between veins that remain green on the youngest leaves.',
  },
  18: {
    aim: 'Distinguish a plant cell category from the tissues that contain it.',
    steps: [
      'Living, thin-walled parenchyma cells can store food, photosynthesize or resume division during repair. Some also occur in xylem and phloem.',
      'These examples account for A, B, D and E. The key rejects C if it means all parenchyma cells are identical.',
    ],
    trap: 'A cell can belong to a complex vascular tissue without being a conducting cell.',
    caution: 'C is ambiguous. Botanists can also call parenchyma a simple tissue composed of one broad cell type.',
    check: 'Could a living cell in wood store starch?',
    answer: 'Yes. Xylem parenchyma can store starch.',
  },
  19: {
    aim: 'Rank the diets by how much processing their main food requires.',
    steps: [
      'A lion eats animal tissue rich in proteins and fats that its enzymes can digest. A plant eater must also deal with fibrous cell walls.',
      'For this comparison, predict a shorter intestine relative to body size in the specialized carnivore, the lion.',
    ],
    trap: 'The cow’s rumen handles much fermentation, but the cow still has a long small intestine for digestion and absorption.',
    check: 'Why compare length relative to body size?',
    answer: 'It reduces the effect of simply comparing large animals with small ones.',
  },
  20: {
    aim: 'Turn “does NOT distinguish” into “which feature do both share?”',
    steps: [
      'Both cardiac and skeletal muscle need calcium to bind troponin. In both, ryanodine receptors release calcium from the sarcoplasmic reticulum.',
      'Their triggers differ. Cardiac muscle uses incoming calcium to trigger release. Skeletal muscle uses mechanical coupling to a voltage sensor.',
    ],
    trap: 'One central nucleus is common in cardiac cells, whereas skeletal fibers have many peripheral nuclei. That difference rules out E.',
    check: 'Would intercalated discs be a shared feature?',
    answer: 'No. They connect adjacent cardiac muscle cells.',
    focus: true,
  },
  21: {
    aim: 'Trace the signal from the β₁ receptor to the pacemaker channels.',
    steps: [
      'Epinephrine binds β₁ receptors on pacemaker cells. The G protein Gs activates adenylyl cyclase, which produces cAMP.',
      'cAMP affects pacemaker channels directly and also activates protein kinase A. Changes in ion currents and calcium handling speed up firing.',
    ],
    trap: 'Calcium is important downstream. Its involvement does not exclude the earlier cAMP signal.',
    caution: 'The published key gives A. B (β₁ and cAMP) is the standard receptor–messenger pairing. Ask the instructor which step the key intends.',
    check: 'What does adenylyl cyclase make from ATP?',
    answer: 'Cyclic AMP (cAMP).',
    focus: true,
  },
  22: {
    aim: 'Put the amount excreted over the amount filtered in one day.',
    steps: [
      'Urine carries out 1.2 L × 125 mmol/L = 150 mmol of sodium per day.',
      'The glomeruli filter 180 L × 140 mmol/L = 25,200 mmol per day.',
      'Divide 150 by 25,200 and multiply by 100. About 0.60% leaves in urine.',
    ],
    trap: 'Intake also equals 150 mmol. Using intake as the denominator would answer a different question about sodium balance.',
    check: 'Approximately what percentage was reabsorbed?',
    answer: 'About 99.4%, assuming negligible tubular sodium secretion.',
  },
  23: {
    aim: 'Find the false prediction by separating a second rotation from a blocked first rotation.',
    steps: [
      'Normal cortical rotation redistributes signals that specify the dorsal side. Blocking this initial movement can impair axis formation.',
      'Once those signals have moved, a second rotation can establish another dorsal region. D incorrectly assumes that equal and opposite movements erase the first signal.',
    ],
    trap: 'Two heads in B sound unlikely, yet a duplicated body axis can give that outcome. The timing matters.',
    check: 'If the first rotation never happens, which structures should be reduced?',
    answer: 'Dorsal structures, because their normal specifying signals fail to localize.',
    focus: true,
  },
  24: {
    aim: 'Identify the two features a cytotoxic T cell must recognize on a target.',
    steps: [
      'CD8 identifies a T-cell subset. Each clone has its own receptor specificity for a particular peptide bound to a compatible class I MHC molecule.',
      'A CD4 T cell is nucleated and displays class I MHC too. It can be a target if it displays the matching peptide, as in E.',
    ],
    trap: 'B confuses antibody recognition of a viral antigen with the peptide–MHC recognition that defines a T-cell clone.',
    check: 'Is sharing the right class I molecule alone enough?',
    answer: 'No. The displayed peptide also has to match.',
    focus: true,
  },
  25: {
    aim: 'Find the false claim by separating unfolding from bond cleavage.',
    steps: [
      'In the stomach, acid helps unfold proteins and promotes activation of pepsinogen. Unfolding exposes peptide bonds to enzymes.',
      'Pepsin catalyzes hydrolysis of those bonds. D assigns that digestive role to the acid itself.',
    ],
    trap: 'E is a true statement. Villi and microvilli both add absorptive surface, so cross E off when looking for the false claim.',
    check: 'If a folded protein simply opens up, has its amino acid sequence changed?',
    answer: 'No. The sequence remains intact until peptide bonds break.',
  },
  26: {
    aim: 'Find the claim that requires a pump for water.',
    steps: [
      'Blood pressure tends to push fluid out of capillaries. Plasma proteins exert an osmotic pull that opposes this filtration.',
      'Water moves passively under these forces. A incorrectly proposes active transport of water across the wall.',
    ],
    trap: 'Pressure drops as blood flows through resistance. Higher pressure in an upstream arteriole than in a capillary is expected, so C is true.',
    check: 'What happens to filtration if plasma protein concentration falls?',
    answer: 'With other pressures fixed, less inward osmotic pull allows more filtration.',
  },
  27: {
    aim: 'Follow the negative feedback loop backward from low cortisol.',
    steps: [
      'The hypothalamus releases CRH, which stimulates the anterior pituitary to release ACTH. ACTH stimulates cortisol secretion by the adrenal cortex.',
      'Cortisol normally suppresses both upstream signals. Low cortisol removes some inhibition, so an intact pituitary releases more ACTH.',
    ],
    trap: 'D predicts less CRH. Lower output reduces the feedback brake, so the hypothalamus should increase CRH.',
    check: 'If an adrenal tumor independently released excess cortisol, what would happen to ACTH?',
    answer: 'ACTH would fall as negative feedback increased.',
    focus: true,
  },
  28: {
    aim: 'Look for the change that would preserve or amplify arousal.',
    steps: [
      'In this model, noradrenaline promotes alertness. Reducing its production, vesicle loading, release or receptor binding can weaken that signal.',
      'Increasing receptor sensitivity makes a given amount of transmitter more effective. B therefore works against the desired calming effect.',
    ],
    trap: '“Least effective” reverses the search. Four choices decrease signaling and one increases it.',
    check: 'Would preventing vesicle loading strengthen the next release?',
    answer: 'No. Less transmitter would be available to release.',
  },
  29: {
    aim: 'Decide whether the electrical event regenerates as it travels.',
    steps: [
      'An action potential brings the next excitable region of the axon to threshold. Local voltage-gated channels then generate another full spike.',
      'With normal conduction, the second electrode measures the same 100 mV amplitude. The 10 cm of travel delays its arrival.',
    ],
    trap: 'B describes how a passive voltage change fades with distance. A propagating action potential keeps regenerating.',
    check: 'If conduction speed doubled over the same distance, what would change?',
    answer: 'The delay would halve. The spike amplitude would stay about the same.',
  },
  30: {
    aim: 'Separate the hormone that triggers a molt from the one that preserves larval identity.',
    steps: [
      'A pulse of ecdysteroids, including the active form of ecdysone, initiates molting.',
      'High juvenile hormone favors another larval stage. As juvenile hormone falls, a molt can advance the insect toward the pupal and adult stages.',
    ],
    trap: 'The brain signal can stimulate ecdysone production. That makes it an upstream trigger. Juvenile hormone determines the developmental outcome.',
    check: 'What would high juvenile hormone favor during an early larval molt?',
    answer: 'A larger larva with larval features retained.',
  },
  31: {
    aim: 'Identify what the flatworm learns to associate.',
    steps: [
      'Shock already elicits contraction. Repeated pairing lets the light predict the shock.',
      'When light alone elicits contraction, a previously neutral cue has acquired a response. That is classical conditioning.',
    ],
    trap: 'Trial-and-error learning requires consequences that depend on the animal’s behavior. Both stimuli here occur regardless of what the worm does.',
    check: 'What if repeated harmless light simply evoked a weaker response over time?',
    answer: 'That would suggest habituation.',
  },
  32: {
    aim: 'Identify the specific cue that releases the behavior.',
    steps: [
      'Follow the sequence to the exact instant the male drops the load. His abdomen makes contact with the female’s head.',
      'That touch triggers a predictable response. The triggering cue is a sign stimulus.',
    ],
    trap: 'A supernormal stimulus would require an exaggerated cue producing a stronger response than the ordinary one. No such comparison appears.',
    check: 'If a model triggered the same drop on contact, which feature would that support?',
    answer: 'The tactile cue itself could be sufficient to trigger the response.',
  },
  33: {
    aim: 'Trace how a signal could pass between animals that never meet.',
    steps: [
      'The original mice leave before the next mice arrive. A chemical left in the cage can persist after its sender has gone.',
      'A chemical signal between members of the same species is a pheromone. A prolonged change in reproductive physiology suggests a primer effect.',
    ],
    trap: 'Hormones can mediate changes inside the recipient. The question asks how the signal crossed between individuals.',
    check: 'What would an immediate behavioral response suggest instead?',
    answer: 'A releaser pheromone, if the same chemical route were involved.',
  },
  34: {
    aim: 'Predict where sensory organs are most useful in an animal moving headfirst.',
    steps: [
      'The front end encounters food, obstacles and predators first. Concentrating receptors there allows early detection.',
      'Nearby nerve centers can process those signals quickly. This concentration of sensory and nervous structures at the front is cephalization.',
    ],
    trap: 'A nerve net spreads processing across the body. It can coordinate movement without producing a distinct head.',
    check: 'Which body plan tends to favor cephalization?',
    answer: 'Bilateral symmetry with a consistent direction of travel.',
  },
  35: {
    aim: 'Count warthogs with the requested genotype.',
    steps: [
      'The census includes 95 AA, 35 Aa and 70 aa animals. Only the 35 Aa individuals are heterozygotes.',
      'The observed fraction is 35 ÷ 200 = 0.175. Each animal enters the denominator once.',
    ],
    trap: 'The expression 2pq predicts a heterozygote frequency under Hardy–Weinberg assumptions. The census already gives the observed count.',
    check: 'What is the observed frequency of AA instead?',
    answer: '95 ÷ 200 = 0.475.',
  },
  36: {
    aim: 'Switch the counting unit from animals to copies of A.',
    steps: [
      'The 95 AA animals contribute 190 copies of A. The 35 Aa animals contribute 35 more. The 70 aa animals contribute zero.',
      'There are 400 gene copies among 200 diploid animals. Divide 225 by 400 to get 0.5625, about 0.563.',
    ],
    trap: 'The 175 lowercase a copies give 0.4375, close to option A. Label the allele above your numerator before dividing.',
    check: 'If one AA animal were replaced by one Aa animal, would the denominator change?',
    answer: 'No. There would be 224 copies of A out of the same 400.',
    focus: true,
  },
  37: {
    aim: 'Recover the missing genotype count before estimating allele frequency.',
    steps: [
      'Of 100 salamanders, 49 are AA and 16 are A′A′. The remaining 35 are AA′.',
      'Count 2 × 49 + 35 = 133 copies of A among 200 copies. The frequency is 0.665, approximately 0.67.',
    ],
    trap: 'Taking the square root of 0.49 gives 0.7 only under an equilibrium assumption. Direct counting needs no such assumption.',
    check: 'How many copies of A′ are present?',
    answer: '2 × 16 + 35 = 67, which brings the total to 200.',
  },
  38: {
    aim: 'Count distinct sequences among possible gametes.',
    steps: [
      'Call the two starting alleles A and B. Replication before meiosis normally gives four chromatids carrying A, A, B and B.',
      'If one A copy acquires a new mutation, the list becomes A, A′, B and B. Three distinct versions could enter an egg.',
    ],
    trap: 'Two counts the original alleles. Four counts chromatids, including the identical copies of B.',
    check: 'How many of the three versions would a single normal egg carry at this locus?',
    answer: 'One. The three are alternative outcomes.',
  },
  39: {
    aim: 'Follow the labeled granules as the embryo develops a front and a back.',
    steps: [
      'The green signal tracks P-granule protein. Initially the granules are broadly distributed in the newly fertilized egg.',
      'As polarity develops, granules become enriched toward the posterior. Successive divisions concentrate them in the germline lineage, including P₂ at the four-cell stage.',
    ],
    trap: 'C reverses the pattern. An initially broad distribution becomes more localized as cell fates diverge.',
    check: 'Which daughter should inherit more granules at the first cleavage?',
    answer: 'The posterior daughter, P₁.',
  },
  40: {
    aim: 'Locate the flexible base pair between a codon and an anticodon.',
    steps: [
      'A ribosome reads the messenger RNA codon. A transfer RNA supplies a complementary anticodon and carries the corresponding amino acid.',
      'Inosine at the first position of the anticodon can pair with U, C or A at the third position of a codon. This is wobble.',
    ],
    trap: 'Messenger RNA carries the codon. The inosine involved in this particular pairing is on the opposite strand.',
    check: 'Can one transfer RNA recognize several synonymous codons?',
    answer: 'Yes, when their differences occur at a compatible wobble position.',
  },
  41: {
    aim: 'Redraw the active gene combinations in all four floral whorls.',
    steps: [
      'A and C normally restrict each other. Loss of A allows C activity to extend into the two outer whorls.',
      'Loss of B removes both combinations that require it. C alone remains in each whorl, specifying carpels throughout.',
    ],
    trap: 'Simply deleting A and B from the diagram leaves blank spaces because the diagram shows the original boundaries. C can expand.',
    check: 'If only B were lost, what would the outer two whorls form?',
    answer: 'Both would form sepals under A activity alone.',
  },
  42: {
    aim: 'Place the closest pair first and check every distance.',
    steps: [
      'Put B and C 10 units apart. D lies 15 from C and 25 from B, giving B–10–C–15–D.',
      'A must lie 35 from B and 25 from C. Extend 10 more units beyond D. Reading backward gives A–D–C–B.',
    ],
    trap: 'A–C–B fits three values, but placing D after B fails the C–D distance. Treat the percentages as additive distances for this puzzle.',
    check: 'How far apart are A and D on this map?',
    answer: '10 map units. Multiple crossovers can complicate this approximation on real chromosomes.',
    focus: true,
  },
  43: {
    aim: 'Calculate inheritance first, then expression among the children who inherit the allele.',
    steps: [
      'The exam assumes a heterozygous affected father and a mother without the allele. Each child has a 1/2 chance of inheriting it.',
      'Of those who inherit it, 90% show a sign. Multiply 0.50 × 0.90 = 0.45, or 45%.',
    ],
    trap: 'Penetrance describes whether any sign appears. The number or severity of signs reflects variable expressivity.',
    check: 'With complete penetrance and the same parental genotypes, what fraction would show signs?',
    answer: '50%. Every child who inherits the allele would express it.',
  },
  44: {
    aim: 'Classify how an anemone obtains organic material.',
    steps: [
      'A sea anemone catches prey with tentacles and draws it into a digestive cavity.',
      'The food comes from other organisms, making the anemone a heterotroph. Taking food into the body before digesting it makes the process ingestive.',
    ],
    trap: 'The animal eventually absorbs nutrients. An absorptive heterotroph such as a fungus digests food outside its body first.',
    check: 'Would a photosynthetic partner change how the anemone handles prey?',
    answer: 'No. The anemone still ingests the prey it captures.',
  },
  45: {
    aim: 'Predict when the largest fraction of the original cohort disappears.',
    steps: [
      'The fish produce many offspring and provide little early protection. Predators and other hazards can remove a large fraction of the young.',
      'Individuals that survive the vulnerable stage face lower mortality. The survivorship curve therefore drops steeply early and then flattens, a Type III pattern.',
    ],
    trap: 'Read the number still alive at each age. High egg production alone tells you little about the shape of that curve.',
    check: 'What pattern would high survival until old age suggest?',
    answer: 'Type I, with most of the decline late in life.',
  },
  46: {
    aim: 'Explain why the second kelp forest survived the same loss.',
    steps: [
      'In the first region, losing otters lets urchins multiply and consume the kelp. That chain explains the collapse.',
      'In the more diverse region, other predators could also limit urchins. Several species performing the same ecological role provide functional redundancy.',
    ],
    trap: '“Keystone species” explains why losing otters can matter so much. The question asks why one region resisted that loss.',
    check: 'If several predators were present but none ate urchins, would their diversity alone explain resilience?',
    answer: 'No. The relevant function is keeping urchin grazing in check.',
    focus: true,
  },
  47: {
    aim: 'Determine whether the question concerns first exposure or a later encounter.',
    steps: [
      'Vaccination gives the animal’s adaptive immune system an initial encounter with antigen and can establish memory cells.',
      'When the same antigen appears again, those cells respond more quickly. This enhanced response on re-exposure is the secondary immune response.',
    ],
    trap: 'Passive immunity supplies ready-made protection. The benefit described here depends on the recipient developing its own memory.',
    check: 'Would receiving preformed antibodies alone establish the same memory?',
    answer: 'No. The transferred antibodies can provide temporary protection.',
  },
  48: {
    aim: 'Ask whether the evidence tracks individuals or successive generations.',
    steps: [
      'Corals moved from the cool pool can grow as fast as local corals in the hot pool. The comparison concerns the transplanted organisms.',
      'A change in performance within an organism’s lifetime can reflect phenotypic plasticity. The study reports no inherited change across generations.',
    ],
    trap: 'Equal growth in one pool is consistent with plasticity but cannot establish it alone. Compare the same genetic line across environments.',
    check: 'What would strengthen the case for plasticity?',
    answer: 'The same genotype showing different growth or physiology in different conditions.',
  },
  49: {
    aim: 'Start at one ancestor and follow every branch below it.',
    steps: [
      'Trace giraffe and mouse backward to their shared ancestor. Follow both branches forward again. One leads to giraffe and lion, the other to squirrel and mouse.',
      'E includes that ancestor, both daughter branches and all four descendants. This complete subtree forms a monophyletic group.',
    ],
    trap: 'A starts at the root. Once that root is included, dropping the entire squirrel and mouse branch leaves descendants out.',
    check: 'Would the common ancestor of giraffe and lion together with those two species form a clade?',
    answer: 'Yes. It contains their common ancestor and every descendant shown beneath it.',
  },
  50: {
    aim: 'Compare body-wall muscles and predict the movement each allows.',
    steps: [
      'An earthworm uses circular muscles to narrow and lengthen a segment. Longitudinal muscles then shorten it.',
      'Nematodes have only longitudinal body-wall muscles. Alternating contraction along the dorsal and ventral sides produces a bending motion. This supports C.',
    ],
    trap: 'E shifts both cavity labels. Annelids have a true coelom. Nematodes have a pseudocoelom, so they do have a body cavity.',
    check: 'Would a separate mouth and anus distinguish these two groups?',
    answer: 'No. Both generally have a complete digestive tract.',
  },
}
