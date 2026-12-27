import type { OpenCoaching } from './open-coaching'

export const coaching2022: Record<number, OpenCoaching> = {
  1: {
    aim: 'Identify which molecule has changed.',
    steps: [
      'The stem describes a chemical mark on ribosomal RNA. The RNA is part of the drug’s binding site.',
      'In the answer choices, modifying that site counts as protection by modification.',
    ],
    trap: 'Inactivation by chemical transfer implies a change to the drug itself.',
    check: 'Does the new mark imply a different RNA sequence?',
    answer: 'No. A chemical modification can leave the sequence unchanged.',
  },
  2: {
    aim: 'Look for a stretch that can face membrane lipids.',
    steps: [
      'The bilayer interior favors uncharged, hydrophobic side chains. Several buried charges would be energetically costly.',
      'AFTAYCLIFFAL contains many hydrophobic residues and no strongly charged side chains.',
    ],
    trap: 'One polar residue need not exclude a whole segment.',
    check: 'Which two acidic residues are common warning signs here?',
    answer: 'Aspartate and glutamate, abbreviated D and E.',
  },
  3: {
    aim: 'Identify the donor before comparing immune rejection.',
    steps: [
      'An allograft comes from another individual of the same species. The recipient may recognize unfamiliar cell surface molecules.',
      'Cells derived from the recipient generally share more of those markers. Greater rejection is therefore the doubtful claim.',
    ],
    trap: 'Pluripotency describes developmental potential, not immune identity.',
    check: 'Does a close match guarantee tolerance?',
    answer: 'No. Other immune differences can remain.',
  },
  4: {
    aim: 'Choose a change that interrupts an excessive signal.',
    steps: [
      'A signaling pathway depends on successive interactions between its components.',
      'Blocking an interaction required for activation can interrupt the message before it reaches downstream genes.',
    ],
    trap: 'A ligand mimic that keeps the pathway active would reinforce the problem.',
    check: 'Why is blocking all protein synthesis a poor match?',
    answer: 'It affects many unrelated cellular functions.',
  },
  5: {
    aim: 'Match each contact in the given order.',
    steps: [
      'The binding partners are positive lysine, nonpolar valine and negative aspartate.',
      'Negative glutamate complements lysine, hydrophobic isoleucine packs against valine, and positive arginine attracts aspartate.',
    ],
    trap: 'A favorable first contact cannot rescue a repulsive last pair.',
    check: 'Why would glutamate fit poorly opposite aspartate?',
    answer: 'Both usually carry negative charges at physiological pH.',
  },
  6: {
    aim: 'Decide independently when the backup pathway should stop.',
    steps: [
      'When nutrient X is available, the preferred product can be made. X should suppress production of the alternative.',
      'Accumulated alternative product must also limit its own synthesis. Both regulators therefore act as brakes.',
    ],
    trap: 'An inducer would increase production.',
    check: 'Can you infer exact strengths?',
    answer: 'No. The choices provide only one pair of corepressors.',
  },
  7: {
    aim: 'Count the required steps between neighboring cells.',
    steps: [
      'A gap junction connects adjacent cytoplasms through aligned channels. Ions can move directly between cells.',
      'Chemical transmission typically requires release, movement across a gap and receptor binding.',
    ],
    trap: 'A fast intracellular cascade still needs a way to cross the cell boundary.',
    check: 'Which route can spread voltage changes directly?',
    answer: 'Electrical coupling through gap junctions.',
  },
  8: {
    aim: 'Connect the band position to receptor assembly.',
    steps: [
      'The model assumes ligand binding brings two receptor molecules together. A native gel can preserve that pair.',
      'The larger dimer generally travels less far, so reduced pairing weakens the upper band.',
    ],
    trap: 'Band position alone cannot prove a folding defect.',
    check: 'What should become more abundant if total receptor stays constant?',
    answer: 'The unpaired receptor population.',
  },
  9: {
    aim: 'Apply the two conditions in the question separately.',
    steps: [
      'First exclude options containing the stated allergen. Then compare each remaining value with its own sensitivity threshold.',
      'The ciprofloxacin row clears its threshold because 13 exceeds 8. The other remaining choices fall short.',
    ],
    trap: 'These example thresholds apply only to this exam table.',
    check: 'Does 10 exceed a cutoff of 12?',
    answer: 'No. Use the row-specific comparison.',
  },
  10: {
    aim: 'Classify the change by its effect on the translated sequence.',
    steps: [
      'The notation gives the original amino acid, its position and the replacement. Aspartate becomes glycine.',
      'Replacing one amino acid with another is a missense change.',
    ],
    trap: 'A nonsense change introduces a stop signal. A silent change preserves the amino acid.',
    check: 'Does becoming common tell you the mutation class?',
    answer: 'No. Frequency and molecular effect are separate properties.',
  },
  11: {
    aim: 'Use the silvery appearance to identify the likely role of hairs.',
    steps: [
      'Pale hairs can reflect incoming light and reduce heating.',
      'In a typical horizontal leaf, the adaxial surface faces upward and receives more direct light. This makes it the predicted reflective surface.',
    ],
    trap: 'Hairs can also trap still air on either side.',
    check: 'Is the prediction universal?',
    answer: 'No. Leaf orientation and habitat matter.',
  },
  12: {
    aim: 'Hold stomatal opening and humidity constant.',
    steps: [
      'Warmer leaves generally have a larger water vapor gradient to surrounding air. That favors faster transpiration.',
      'Water stress can close stomata and reverse the pattern, so temperature alone does not explain a decline.',
    ],
    trap: 'Wind usually removes humid boundary air.',
    check: 'What effect does higher humidity have?',
    answer: 'It reduces the gradient.',
    caution: 'The wind option is also problematic.',
  },
  13: {
    aim: 'Identify the spore types of a seed plant.',
    steps: [
      'Microspores develop into male gametophytes, represented by pollen. Megaspores give rise to female gametophytes inside ovules.',
      'Producing two kinds of spores makes gymnosperms heterosporous.',
    ],
    trap: 'The dominance of a large sporophyte says nothing about how many types of spores form.',
    check: 'What would homospory mean?',
    answer: 'Production of a single spore type.',
  },
  14: {
    aim: 'Compare the two nights without a light flash first.',
    steps: [
      'The plant flowers after sixteen hours of darkness and fails after eight. Long nights favor flowering here.',
      'That response defines a short-day plant. A far-red flash can leave it in a state compatible with flowering.',
    ],
    trap: 'Far-red and red flashes have different effects.',
    check: 'Could this be day-neutral?',
    answer: 'The contrasting responses argue against it.',
  },
  15: {
    aim: 'Build pressure at the sugar source before moving sap.',
    steps: [
      'Photosynthesis supplies sugar. It moves through the leaf and is loaded into sieve elements in the model.',
      'Concentrated sap draws water in. Pressure rises and drives flow toward a sink down the stem.',
    ],
    trap: 'Water entry follows sugar loading.',
    check: 'Must all phloem flow go downward?',
    answer: 'No. A growing shoot can be a sink.',
  },
  16: {
    aim: 'Distinguish the chloroplast envelope from the thylakoids.',
    steps: [
      'Photosystems sit in thylakoid membranes. Light reactions concentrate protons in the thylakoid lumen.',
      'Protons return to the stroma through ATP synthase. The Calvin cycle uses ATP there to help convert fixed carbon into sugars.',
    ],
    trap: 'The lumen is the acidic compartment.',
    check: 'Where does Rubisco encounter carbon dioxide?',
    answer: 'In the stroma.',
  },
  17: {
    aim: 'Start with the direction specified in the question.',
    steps: [
      'Moving outward from central xylem, cross the pericycle before the endodermis.',
      'Then cross the cortex and reach the epidermis. In Roman numerals that is V, IV, II, I, III.',
    ],
    trap: 'No choice starts at the xylem.',
    check: 'Which layer borders the pericycle externally?',
    answer: 'The endodermis.',
    caution: 'The key gives the reverse journey, from surface to center.',
  },
  18: {
    aim: 'Mark when the phytochrome switch is flipped.',
    steps: [
      'In this model daylight favors Pfr, which inhibits short-day flowering. A switch at dusk favors Pr in I and IV.',
      'A late switch depends on how much Pfr remains after darkness.',
    ],
    trap: 'The critical night length does not specify that fraction.',
    check: 'Can we calculate it?',
    answer: 'No. Conversion kinetics are missing.',
    caution: 'The key assumes III also works but II fails.',
  },
  19: {
    aim: 'Find a human structure that detects fluid motion.',
    steps: [
      'In the fish lateral line, moving water deflects a gelatinous cupula and bends sensory hair bundles.',
      'In the inner ear, movement of endolymph during head rotation deflects a cupula within the ampulla of a semicircular canal.',
    ],
    trap: 'The cochlea specializes in sound.',
    check: 'What motion starts the canal response?',
    answer: 'Angular acceleration of the head.',
  },
  20: {
    aim: 'Trace one parcel through the two pumps.',
    steps: [
      'Systemic veins return blood to the right atrium. It enters the right ventricle, which pumps it to the lungs.',
      'Pulmonary veins return blood to the left atrium. The left ventricle then pumps it into the aorta.',
    ],
    trap: 'Each atrium receives before its ventricle ejects.',
    check: 'What separates the two sides along this route?',
    answer: 'Pulmonary circulation.',
  },
  21: {
    aim: 'Identify the molecule before choosing the animal.',
    steps: [
      'Three methyl groups on nitrogen with an N–O bond indicate trimethylamine N-oxide, or TMAO.',
      'Marine sharks retain urea for osmotic balance. TMAO helps stabilize proteins against urea’s disruptive effects.',
    ],
    trap: 'A concentrated kidney region is not automatically rich in this particular compound.',
    check: 'Which compartment carries these dissolved substances throughout a shark?',
    answer: 'Its blood.',
  },
  22: {
    aim: 'Locate where a nerve signal fails to reach muscle.',
    steps: [
      'A motor neuron normally releases acetylcholine onto a muscle fiber.',
      'In botulism this release is impaired. The muscle receives too little stimulation to contract normally, placing the defect at the neuromuscular junction.',
    ],
    trap: 'Weakness alone does not locate a lesion.',
    check: 'Which side normally releases the transmitter?',
    answer: 'The presynaptic motor nerve terminal.',
  },
  23: {
    aim: 'Match the affected sense to the cortical region.',
    steps: [
      'Visual signals reach the primary visual cortex in the occipital lobe. Different locations there represent different parts of the visual field.',
      'This makes the occipital lobe the best listed cortical match.',
    ],
    trap: 'Peripheral field loss alone can also arise earlier in the visual pathway.',
    check: 'Which geniculate nucleus relays visual signals?',
    answer: 'The lateral geniculate nucleus.',
  },
  24: {
    aim: 'Cancel the kilogram unit to obtain a daily total.',
    steps: [
      'Assuming a constant rate per kilogram, multiply 20 kcal/kg/day by 8.16 kg.',
      'The result is 163.2 kcal/day. The closest listed value is 162 kcal/day.',
    ],
    trap: 'Using the newborn’s original weight gives the original daily total.',
    check: 'Is a constant mass-specific rate given explicitly?',
    answer: 'No. Growth can change it.',
    caution: 'The key uses an approximation.',
  },
  25: {
    aim: 'Identify the axis of acceleration.',
    steps: [
      'Climbing and jumping both involve upward and downward acceleration. Otolith organs respond to linear acceleration and gravity.',
      'With the head upright, the saccule is especially sensitive to vertical acceleration. The utricle responds mainly to horizontal acceleration.',
    ],
    trap: 'Semicircular canals detect rotation.',
    check: 'Which organ best matches a sudden elevator start?',
    answer: 'The saccule.',
  },
  26: {
    aim: 'Divide the work between gills and kidneys.',
    steps: [
      'A marine bony fish tends to lose water and gain salt. Producing large amounts of urine would worsen dehydration.',
      'Gill cells remove most excess sodium chloride. Kidneys excrete divalent ions in relatively little water.',
    ],
    trap: 'Whole-animal salt removal is broader than kidney function.',
    check: 'Which ions match the kidney’s role here?',
    answer: 'Magnesium and calcium.',
  },
  27: {
    aim: 'Choose an early response already available in blood.',
    steps: [
      'Complement proteins circulate before injury and can become active quickly.',
      'Some products coat microbial surfaces for easier uptake by phagocytes. Terminal components can form pores in susceptible membranes.',
    ],
    trap: 'Adaptive lymphocytes generally need more time to mount a new specific response.',
    check: 'What is the name for coating that improves uptake?',
    answer: 'Opsonization.',
  },
  28: {
    aim: 'Separate the presenting cell from the responding cell.',
    steps: [
      'An antigen-presenting cell displays a peptide on MHC class II. The helper T cell uses its T cell receptor to recognize that complex.',
      'CD4 assists by binding the class II molecule.',
    ],
    trap: 'Maturation in the thymus differs from later activation in a lymph node.',
    check: 'Which cell displays the peptide in this interaction?',
    answer: 'The antigen-presenting cell.',
  },
  29: {
    aim: 'Compare the effects of salt and caffeine on water loss.',
    steps: [
      'Concentrated salt raises plasma osmolarity, stimulating antidiuretic hormone and water reabsorption.',
      'Coffee supplies water and caffeine, which can increase urine output. The key places coffee highest and concentrated salt lowest.',
    ],
    trap: 'Equal drink volumes need not produce equal urine volumes.',
    check: 'Is coffee always more diuretic than water?',
    answer: 'No. Dose and habitual use matter.',
  },
  30: {
    aim: 'Predict how the body defends blood pressure during dehydration.',
    steps: [
      'Lower blood volume can reduce arterial pressure. Less stretch lowers the firing rate of carotid baroreceptors.',
      'Sympathetic activity increases heart rate and contractility, helping support cardiac output.',
    ],
    trap: 'Reduced filling can limit stroke volume despite stronger contraction.',
    check: 'Would the kidneys normally decrease renin release?',
    answer: 'No. Reduced kidney perfusion tends to increase it.',
  },
  31: {
    aim: 'Separate learning from the signal that organizes a trail.',
    steps: [
      'If an ant repeats a rewarded route, food reinforces its behavior. That fits operant conditioning.',
      'Other ants can follow chemical trails without having received that reward themselves.',
    ],
    trap: 'One ant’s learning and group coordination are different questions.',
    check: 'What signal guides trail followers?',
    answer: 'Pheromones.',
    caution: 'The key assumes reinforcement. The observed line also supports chemical communication.',
  },
  32: {
    aim: 'Find the false claim about which songs young birds prefer.',
    steps: [
      'Young white-crowned sparrows hear a model and later practice it. Once the song stabilizes, their ability to revise it is limited.',
      'Young sparrows have a bias toward their own species’ song. There is no general preference for unfamiliar songs to improve accuracy.',
    ],
    trap: 'Early memorization and later practice are already two stages.',
    check: 'Which bird can reopen song learning?',
    answer: 'The canary.',
    caution: 'The word “music” is imprecise. The relevant model is an appropriate adult song.',
  },
  33: {
    aim: 'Identify what environmental change could reset a reproductive rhythm.',
    steps: [
      'Fiddler crabs can synchronize reproduction and larval release with the tides. The key therefore favors a beach with stronger tidal movement.',
      'The other options do not directly describe changes in the tidal cycle.',
    ],
    trap: 'Light intensity and day length are different signals.',
    check: 'Does a higher tidal range imply a different tidal period?',
    answer: 'No.',
    caution: 'The question gives insufficient evidence to rank these effects.',
  },
  34: {
    aim: 'Count equal height increments between the parental extremes.',
    steps: [
      'From 8 to 20 inches there are six 2-inch increments. Each increment represents one additional height-increasing allele.',
      'A diploid plant has two copies per locus, so six copies correspond to three loci.',
    ],
    trap: 'Seven height classes include the starting height.',
    check: 'What fraction should match one particular extreme?',
    answer: 'One quarter cubed, or 1/64.',
  },
  35: {
    aim: 'Trace the origins of both color alleles.',
    steps: [
      'The male kitten needs a Y and two different color-bearing X chromosomes. The father’s X carries neither color.',
      'The mother can pass both X homologs in one egg if they fail to separate at meiosis I.',
    ],
    trap: 'Meiosis II normally separates sisters, which carry the same allele without crossing over.',
    check: 'Which parent contributed the Y?',
    answer: 'The father.',
  },
  36: {
    aim: 'Explain why two black parents produce a 2-to-1 ratio.',
    steps: [
      'Gray parents breed true. A black parent crossed with gray gives roughly equal numbers of both colors, fitting a heterozygous black parent.',
      'Two heterozygotes produce two heterozygotes per gray homozygote. The other homozygous class appears absent.',
    ],
    trap: 'Count surviving offspring separately from conceptions.',
    check: 'What might remove that class?',
    answer: 'Homozygous lethality.',
  },
  37: {
    aim: 'Use the double recessive phenotype to infer gamete frequency.',
    steps: [
      'Green, angry offspring need the same parental gamete from both parents. Its frequency squared is 19/100.',
      'Taking the square root gives 0.436. Both parental gametes together account for 0.872, leaving 0.128 for recombinants, closest to 0.12.',
    ],
    trap: 'This is a self-cross.',
    check: 'Why take a square root?',
    answer: 'Two independent gametes must match.',
  },
  38: {
    aim: 'Distinguish where variation comes from and what selection changes.',
    steps: [
      'Mutation creates new genetic differences. Recombination can bring existing differences together. Both contribute to viral diversity.',
      'Natural selection changes how common heritable variants become when they differ in reproductive success.',
    ],
    trap: 'A variant can arise without benefiting the virus.',
    check: 'Do viruses have independent protein synthesis?',
    answer: 'No. They depend on host ribosomes.',
  },
  39: {
    aim: 'Look for an exception to the usual chromosome pattern.',
    steps: [
      'In an XXY male with different color alleles on the X chromosomes, individual cells can silence different X copies.',
      'Descendants retain that choice, producing patches of black and orange. This combination is rare.',
    ],
    trap: 'The two colors can come from different cells.',
    check: 'Would two identical color alleles suffice?',
    answer: 'No. Switching active copies would preserve the color.',
  },
  40: {
    aim: 'Restrict the sample to white flowers first.',
    steps: [
      'Each locus has a 3/4 chance of showing its dominant trait. With independent assortment, 9/16 of offspring meet both requirements for blue.',
      'The remaining 7/16 are white. Double recessives account for 1/16 of all offspring, so their share among whites is 1/7.',
    ],
    trap: 'The denominator changes after selection.',
    check: 'Can aabb be blue?',
    answer: 'No.',
  },
  41: {
    aim: 'Ask when a rare allele gains an advantage.',
    steps: [
      'A plant can reject pollen carrying a matching incompatibility allele. A rare pollen allele will match fewer potential recipients.',
      'Its pollen therefore has more mating opportunities. As the allele spreads, that advantage shrinks.',
    ],
    trap: 'A familiar warning pattern can benefit from being common.',
    check: 'What makes the selection frequency-dependent?',
    answer: 'Success changes with the allele’s prevalence.',
  },
  42: {
    aim: 'Look for a change in what an existing structure does.',
    steps: [
      'A structure that once regulated body temperature could later help an insect fly. Recruitment for this new function illustrates exaptation.',
      'The wing example supplies both the earlier role and the later one.',
    ],
    trap: 'Similar bones in different species establish common ancestry more directly than a particular sequence of functions.',
    check: 'Which role came first here?',
    answer: 'Thermoregulation.',
  },
  43: {
    aim: 'Recover the recessive allele frequency before scaling up.',
    steps: [
      'Blue eyes require two recessive alleles. Their frequency is 20/500 = 0.04, so the recessive allele frequency is 0.2.',
      'With the other allele at 0.8, heterozygotes make up 2 × 0.8 × 0.2 = 0.32. Multiply by 2,000 to get 640.',
    ],
    trap: 'Brown eyes include two genotypes.',
    check: 'Why take a square root?',
    answer: 'The recessive phenotype has frequency q².',
  },
  44: {
    aim: 'Track where the kidney can recover water.',
    steps: [
      'Long loops of Henle reach deeper into the medulla. Salt transport in the ascending limb helps build a concentrated medullary environment.',
      'When antidiuretic hormone makes collecting ducts water-permeable, water can leave the filtrate along this gradient.',
    ],
    trap: 'A smaller kidney need not make more concentrated urine.',
    check: 'Which limb is relatively impermeable to water?',
    answer: 'The ascending limb.',
  },
  45: {
    aim: 'Identify the leaf feature most useful in dim light.',
    steps: [
      'A large blade intercepts more light, especially valuable in shade. In intense sunlight it can also accumulate heat.',
      'Sun leaves often have thicker tissue and a steeper angle, which limits midday exposure. Larger area is the exception.',
    ],
    trap: 'Separate blade thickness from surface area.',
    check: 'Which leaf benefits most from maximizing interception?',
    answer: 'The shade leaf.',
  },
  46: {
    aim: 'Compare patch width with the distance each animal feeds over.',
    steps: [
      'A 20-centimeter change in plant species can place an aphid on a completely different host. One patch may dominate its feeding experience.',
      'A moose can browse across many such patches, averaging their differences.',
    ],
    trap: 'Body size matters through the scale of resource use.',
    check: 'Which animal encounters the sharper local contrast?',
    answer: 'The aphid.',
  },
  47: {
    aim: 'Check whether the favored difference can be inherited.',
    steps: [
      'Large-winged butterflies may leave more offspring. For selection to shift inherited wing size, those offspring must inherit a tendency toward larger wings.',
      'With no genetic variation for wing size, the expected response is zero.',
    ],
    trap: 'Environmental differences can still produce visible variation.',
    check: 'Can selection occur without an evolutionary response?',
    answer: 'Yes, when the relevant variation is nonheritable.',
  },
  48: {
    aim: 'Divide the reproductive energy budget by offspring number.',
    steps: [
      'If both species spend the same energy and S produces fewer offspring, S spends more per offspring.',
      'The key assumes much of this investment is stored in each egg, helping young develop further before hatching.',
    ],
    trap: 'Equal adult counts alone cannot establish equal energy budgets.',
    check: 'What other cost could matter?',
    answer: 'The mother’s cost of brooding.',
  },
  49: {
    aim: 'Identify how tissue lines the body cavity.',
    steps: [
      'A pseudocoel lies between the gut and body wall without a complete mesodermal lining. Roundworms in Nematoda fit that description.',
      'Flatworms lack this cavity, whereas annelids have a coelom lined by mesoderm.',
    ],
    trap: 'A digestive tract has its own lumen, separate from the surrounding cavity.',
    check: 'What feature distinguishes a true coelom?',
    answer: 'A complete mesodermal lining.',
  },
  50: {
    aim: 'Match relatives before assigning letters to fossil images.',
    steps: [
      'Fish 4 and skull 2 form the vertebrate pair at D and E. The fivefold pattern on fossil 3 identifies the echinoderm at C.',
      'That leaves mollusk 1 and trilobite 5 as the protostome pair at A and B.',
    ],
    trap: 'Branches can rotate without changing ancestry.',
    check: 'Which fossils share the vertebrate node?',
    answer: 'The fish and skull.',
  },
}
