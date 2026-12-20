import type { SemifinalEntry } from './semifinals'

export const entries2024: SemifinalEntry[] = [
  {
    label: '1', points: 1, format: 'single', key: 'c',
    prompt: "Flow cytometry is a high throughput technique for making fluorescent measurements from individual cells in liquid suspension. One common use of the technique is to stain the cells with the DNA-binding dye propidium iodide to measure the DNA content of every cell in a culture to make measurements of the cell cycle. The image below shows a histogram of data collected from a flow cytometry experiment with the amount of propidium iodide signal displayed on the x-axis and the number of cells with that amount of signal displayed on the y-axis. How can you interpret data from a graph like this one?\n\n![2024 semifinal, question 1, exhibit 01-1](/mocks/semifinals/24-01-1.webp)\n\nFigure 1. Histogram of flow cytometry experiment.\n\nSource: Abarca.",
    choices: ["The part labeled A represents cells in G₁ and the part labeled C represents cells in S.", "The part labeled A represents cells in S and the part labeled C represents cells in G₂∕M.", "The part labeled A represents cells in G₁ and the part labeled C represents cells in G₂∕M.", "The part labeled B represents cells in G₁ and the part labeled C represents cells in G₂∕M.", "The part labeled C represents cells in G₁ and the part labeled A represents cells in G₂∕M."],
  },
  {
    label: '2', points: 1, format: 'single', key: 'b',
    prompt: "When the poison cyanide blocks the electron transport system in the mitochondria, the citric acid cycle soon grinds to a halt as well. Why does the citric acid cycle stop?",
    choices: ["There is no longer ADP available.", "Concentrations of NAD⁺ and FAD fall too low for the citric acid cycle to continue.", "Electrons are no longer available from the electron transport system.", "Water cannot be split to resupply the carriers with electrons.", "Acetyl-CoA is no longer available."],
  },
  {
    label: '3', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following functions are shared by microfilaments and intermediate filaments?\n\nI. Function as tension-bearing elements in a cell.\n\nII. Function in cell motility.\n\nIII. Function in organelle stability.\n\nIV. Are composed of globular subunits.",
    choices: ["I only.", "I and IV.", "II and IV.", "I and III.", "II and IV."],
  },
  {
    label: '4', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following orientations of a protein in the rough endoplasmic reticulum membrane would you expect to be associated with the following polypeptide?\n\n![2024 semifinal, question 4, exhibit 03-1](/mocks/semifinals/24-03-1.webp)\n\nFigure 4. 5 protein orientations in the RER membrane.\n\nSource: A. Van Dusen.",
    choices: ["A.", "B.", "C.", "D.", "E."],
  },
  {
    label: '5', points: 1, format: 'single', key: 'e',
    prompt: "Ran is a small G-protein, which is maintained as Ran-GTP in the nucleus, and Ran-GDP in the cytosol. Proteins meant to be imported into the nucleus contain a conserved, positively-charged nuclear localization sequence (NLS). Which of the following best describes the role of Ran-GDP in the Ran transport system?",
    choices: ["Ran-GDP binds to the NLS but not to importins.", "Ran-GDP binds to both the NLS and importins.", "Ran-GDP binds to importins (but not the NLS) and increases the importins’ binding affinity to the NLS.", "Ran-GDP binds to importins (but not the NLS) and facilitates the importins’ transport through the nuclear pore complexes (NPCs).", "Ran-GDP binds to neither the NLS nor importins."],
  },
  {
    label: '6', points: 1, format: 'single', key: 'a',
    prompt: "The alpha carbon of the amino acid backbone can exist in two chiral configurations, D and L. In all known life forms to date, ribosomes only incorporate L-amino acids into proteins. D-amino acids are not absent from the biosphere, however. D-amino acids comprise a significant proportion of which of the following biologically synthesized polymers of global abundance?",
    choices: ["Peptidoglycan.", "Lignin.", "Chitin.", "Collagen.", "Cellulose."],
  },
  {
    label: '7', points: 1, format: 'single', key: 'a',
    prompt: "Lipid stores are depleted more slowly than carbohydrate stores. Which of the following options below BEST explains this?\n\nI. Carbohydrates are associated with an appreciable amount of water.\n\nII. Glycogen is composed of glucose monomers.\n\nIII. Lipid has more energy on a gram per gram basis.\n\nIV. Certain amino acids are glucogenic.\n\nV. Lipids are more reduced than carbohydrates.\n\nVI. Only plants can photosynthesize.",
    choices: ["I, III, and V only.", "I, II, and III only.", "I, IV, and V only.", "II, III, and IV only.", "II, V, and VI only."],
  },
  {
    label: '8', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following is the role of the gamma subunit in ATP synthase?",
    choices: ["To rotate in response to proton transport.", "To synthesize ATP from ADP and inorganic phosphate.", "To generate hydrogen ions (protons) by shuttling electrons from electron carriers.", "To serve as a half channel for hydrogen ions from intermembrane space to mitochondrial matrix.", "To allow the movement of oxygen molecules from intermembrane space to mitochondrial matrix."],
  },
  {
    label: '9', points: 1, format: 'single', key: 'b',
    prompt: "Which of the following is the correct order of the following events in meiosis?\n\nI. Intentional DNA breaks occur.\n\nII. Centromere cohesins are cleaved.\n\nIII. Sister chromatid cohesins are cleaved.\n\nIV. Synaptonemal complex is disassembled.\n\nV. Homologous chromosomes are pulled to opposite poles.",
    choices: ["I, IV, II, V, III.", "I, IV, III, V, III.", "I, IV, II, III, V.", "IV, I, III, V, II.", "IV, I, II, V, III."],
  },
  {
    label: '10', points: 1, format: 'single', key: 'd',
    prompt: "You isolate a peptide sequence from a mystery protein. Edman degradation results in the following sequence: PKLIRFCMAPDRVKY You decide to run the peptide under gel electrophoresis under native conditions and predict if this protein could be found in an alpha helix in the mystery protein. Which of the following correctly describes the electrode your peptide will migrate toward in electrophoresis and if it could be found in alpha helices?",
    choices: ["Anode; found in alpha helices.", "Anode; not found in alpha helices.", "Cathode, found in alpha helices.", "Cathode, not found in alpha helices.", "No migration, found in alpha helices."],
  },
  {
    label: '11', points: 1, format: 'single', key: 'b',
    prompt: "Figure 11 shown below is two different forms of erythrose, a type of sugar that can function as a fuel of cellular energy, can be oxidized to carbon dioxide and water to supports normal cells, just like glucose.\n\n![2024 semifinal, question 11, exhibit 06-1](/mocks/semifinals/24-06-1.webp)\n\nFigure 11. Two forms of erythrose.\n\nSource: Author. The figures shown above are examples of which of the following?",
    choices: ["cis-isomers.", "Enantiomers.", "trans-isomers.", "Structural isomers.", "They are the same."],
  },
  {
    label: '12', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following is TRUE regarding proteins involved in cell signaling?",
    choices: ["G-protein coupled receptors have GTPase activity.", "PKA includes a phosphotyrosine-binding domain.", "G-proteins are heterodimeric proteins that bind to GTP.", "Adenylyl cyclase binds to GDP-bound G-proteins.", "PKC includes a DAG-binding domain."],
  },
  {
    label: '13', points: 1, format: 'single', key: 'a',
    prompt: "Legumes produce leghemoglobin in their root nodules in the presence of nitrogen-fixing bacteria. What is the purpose of leghemoglobin, and how does its binding affinity for oxygen compare to that of hemoglobin?",
    choices: ["Maintaining a low concentration of oxygen in nodules; higher affinity.", "Oxygen storage in nodules; similar affinity.", "Maintaining a low concentration of oxygen in nodules; similar affinity.", "Oxygen storage in nodules; higher affinity.", "Oxygen transport to nodules; similar affinity."],
  },
  {
    label: '14', points: 1, format: 'single', key: 'b',
    prompt: "Seed germination is a vital process in the life cycle of plants. This complex procedure allows a seed to grow into a sapling and eventually into a mature plant. The germination process is governed by several factors, such as moisture, temperature, and light, which play essential roles in the various stages. Consider the following key stages of seed germination:\n\nI. Imbibition of water.\n\nII. Activation of alpha-amylase synthesis genes.\n\nIII. Induction of gibberellin synthesis genes.\n\nIV. Degradation of stored reserves in the seed. Which of the following sequences correctly orders these stages chronologically?",
    choices: ["IV, II, III, I.", "I, III, II, IV.", "III, II, I, IV.", "I, IV, III, II.", "II, I, III, IV."],
  },
  {
    label: '15', points: 1, format: 'single', key: 'c',
    prompt: "The presented study examines the impact of day length on the levels of free gibberellic acid (GA) in the leaves of varying ages (young, mature, and senescent) in a seven-week-old maple plant species. The experimental design included long day (LD) conditions with a photoperiod of 18 hours of light followed by 6 hours of darkness, and short day (SD) conditions comprising 8 hours of light and 16 hours of darkness. Young leaves are defined as those not yet having reached their full potential size, mature leaves are fully grown yet have not initiated senescence, and old leaves are characterized by the onset of chlorosis. Based on this information and the experimental results, which of the following statements can be true?\n\n![2024 semifinal, question 15, exhibit 08-1](/mocks/semifinals/24-08-1.webp)\n\nFigure 15. Experimental graph.\n\nSource: Author.\n\nI. Photoperiod affects the amount of GA in leaves equally at all stages of development.\n\nII. The senescence event results in a decrease in the amount of GA in leaves.\n\nIII. The length of the night has no effect on the amount of GA in young leaves.\n\nIV. The effect of day length on the amount of GA is most dramatic in leaves that have undergone senescence.",
    choices: ["III, IV.", "I, II, IV.", "II, IV.", "II, III, IV.", "I, II."],
  },
  {
    label: '16', points: 1, format: 'single', key: 'c',
    prompt: "As the bean seedlings use a ______ to extend upward through the soils, the delicate leaves and shoot apical meristem are protected by ______________________.",
    choices: ["Radicle; being sandwiched between two large cotyledons.", "Coleoptile; being sandwiched between two large cotyledons.", "Hypocotyl; being sandwiched between two large cotyledons.", "Coleoptile; being sandwiched between two large hypocotyls.", "Hypocotyl; being sandwiched between two large hypocotyls."],
  },
  {
    label: '17', points: 1, format: 'single', key: 'b',
    prompt: "You are working as a lab assistant for a plant nutrient lab. You received a plant sample that is missing a certain macronutrient, but you don’t know which nutrient is deficient. In the plant sample, a yellowing that starts at the tip and moves along the center (midrib) of older plants. Which mineral is missing based on the given information?",
    choices: ["Sulfur.", "Nitrogen.", "Phosphate.", "Potassium.", "Magnesium."],
  },
  {
    label: '18', points: 1, format: 'single', key: 'c',
    prompt: "In which of the following would the structure below (protoxylem lacuna) be present?\n\n![2024 semifinal, question 18, exhibit 09-1](/mocks/semifinals/24-09-1.webp)\n\nFigure 18. Protoxylem lacuna.\n\nSource: University of Wisconsin - Madison.",
    choices: ["Eudicot stem.", "Eudicot root.", "Monocot stem.", "Monocot root.", "Fern stem."],
  },
  {
    label: '19', points: 1, format: 'single', key: 'e',
    prompt: "You are a world renowned plant expert who one day receives a plant with a high expression of abscisic acid. Which of the following would you NOT expect to be an attribute of this plant?",
    choices: ["Lives in arid climate.", "Short stature.", "High levels of seed food reserves.", "Stomata often closed.", "Precocious germination of seedlings."],
  },
  {
    label: '20', points: 1, format: 'single', key: 'c',
    prompt: "Which of the following is the physiological role of molybdenum?",
    choices: ["Functions in water balance.", "Active in formation of chlorophyll and DNA transcription.", "A cofactor in nitrate reduction in nitrogen-fixing bacteria.", "Component of many redox and lignin-biosynthetic enzymes.", "Active in formation of amino acids and activates some enzymes."],
  },
  {
    label: '21', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following organelles are found in sieve tube elements?\n\nI. Nucleus.\n\nII. Smooth endoplasmic reticulum.\n\nIII. Mitochondria.\n\nIV. Chloroplast.",
    choices: ["II, III only.", "II, IV only.", "I, III, and IV.", "II, III, and IV.", "I, II, III, and IV."],
  },
  {
    label: '22', points: 1, format: 'single', key: 'e',
    prompt: "As a fresh postdoc in a medical laboratory, you’ve worked long and hard to isolate what you believe to be IgA. Which of the following observations about this protein would not corroborate with your hypothesis?",
    choices: ["You see two bands in the SDS-PAGE, one twice as heavy as the other.", "You extracted this protein from breast milk.", "When you inject this protein into a bacterial culture, agglutination occurs.", "Adding this protein to a mixture of bacteria can reduce their pathogenicity.", "You do not observe any decomposition of this protein under reducing conditions."],
  },
  {
    label: '23', points: 1, format: 'single', key: 'b',
    prompt: "You notice, after some unknown testing, that your urine happens to contain glucose. However, you know that your blood sugar levels are normal (∼90mg∕dL). So, you begin to suspect you have some form of kidney damage. Cells in which part of the nephron are most likely to be affected?",
    choices: ["Bowman’s Capsule.", "Proximal Convoluted Tubule.", "Loop of Henle.", "Distal Convoluted Tubule.", "Collecting Duct."],
  },
  {
    label: '24', points: 1, format: 'single', key: 'c',
    prompt: "During development, a baby suffers an injury to the developing diencephalon. Which of the following functions would unlikely be affected?",
    choices: ["Emotional regulation.", "Sleep regulation.", "Motor control.", "Sensory perception.", "Temperature regulation."],
  },
  {
    label: '25', points: 1, format: 'single', key: 'd',
    prompt: "Henry realizes that the pigment below can be used to cure a deficiency in one of his patients. Which of the following symptoms is his patient likely to present with?\n\n![2024 semifinal, question 25, exhibit 11-1](/mocks/semifinals/24-11-1.webp)\n\nFigure 25. Mystery pigment.\n\nSource: Wikipedia.\n\nI. Anemia.\n\nII. Bleeding gums.\n\nIII. Decreased blood clotting.\n\nIV. Increased vulnerability to infection.\n\nV. Night blindness.",
    choices: ["I, II, III.", "I, III, IV.", "II, III.", "IV, V.", "V."],
  },
  {
    label: '26', points: 1, format: 'single', key: 'c',
    prompt: "Which of the following is an accurate statement regarding long-term potentiation in learning and memory?",
    choices: ["Repeated stimulation of the synapse recruits more NMDA receptors to the area.", "AMPA receptors tend to depolarize the membrane towards 0 mV since they are general cation channel proteins.", "Neighboring synaptic activity promotes the dissociation of Mg²⁺ from NMDA receptors.", "NMDA and AMPA receptors are stimulated to open by the binding of glycine.", "The effects of long-term potentiation last on the timescale of hours."],
  },
  {
    label: '27', points: 1, format: 'single', key: 'e',
    prompt: "A patient comes to the local clinic with heart flutters, emotional distress, and hypertension. Overactivity of which endocrine gland is most likely the cause of the patient’s symptoms?",
    choices: ["Anterior pituitary.", "Posterior pituitary.", "Thyroid.", "Adrenal cortex.", "Adrenal medulla."],
  },
  {
    label: '28', points: 1, format: 'single', key: 'b',
    prompt: "Which of the following is NOT a process that occurs in lymph nodes?",
    choices: ["Immunoglobulin class switching.", "V(D)J recombination.", "Somatic hypermutation of B cell receptors.", "Presentation of antigens to B cells by dendritic cells.", "Apoptosis of B cells with low antigen affinity."],
  },
  {
    label: '29', points: 1, format: 'single', key: 'a',
    prompt: "Arboviruses are transmitted primarily through arthropod vectors and can lead to various diseases and illnesses. Which of the following are examples of illnesses caused by Arboviruses? Select the BEST answer:",
    choices: ["Lyme disease and Rocky Mountain spotted fever", "Malaria and Dengue fever", "Tuberculosis and Influenza", "Measles and Chickenpox", "West Nile fever and Zika virus infection"],
  },
  {
    label: '30', points: 1, format: 'single', key: 'e',
    prompt: "Osteoporosis is a disease where bone density falls below normal ranges. Which of the following may cause an increased risk for osteoporosis? Select the option that lists all that apply.\n\nI. Increased action of osteoblasts.\n\nII. Primary hyperparathyroidism.\n\nIII. Vitamin C deficiency.\n\nIV. Vitamin D deficiency.",
    choices: ["I, III.", "II, IV.", "I, II, III.", "I, II, IV.", "II, III, IV."],
  },
  {
    label: '31', points: 1, format: 'single', key: 'b',
    prompt: "Which represents a positive feedback cycle in the digestive system?",
    choices: ["Absorption of fats in the small intestine.", "Conversion of pepsin into pepsinogen.", "Production of ghrelin.", "Release of bile into the duodenum.", "Secretion of cholecystokinin."],
  },
  {
    label: '32', points: 1, format: 'single', key: 'c',
    prompt: "Which of the following CORRECTLY orders how a sound wave passes through components of the ear to signal the auditory cortex?\n\nI. Pressure waves cause the basilar membrane to vibrate.\n\nII. The stereocilia of the inner hair cells are bent by the tectorial membrane.\n\nIII. The stapes transmits vibrations from the tympanic membrane to the oval window.\n\nIV. Afferent cochlear neurons are activated.\n\nV. K⁺ from the endolymph causes inner hair cell depolarization.",
    choices: ["I, III, IV, V, II.", "I, III, II, V, IV.", "III, I, II, V, IV.", "III, I, II, IV, V.", "III, II, I, V, IV."],
  },
  {
    label: '33', points: 1, format: 'single', key: 'd',
    prompt: "The image below shows the right half of a frog egg cell, the top half is the animal half (covering precisely from 9 o’clock to 3 o’clock positions). A sperm cell fertilizes the egg on this right half, entering from the top of the page at around a 2 o’clock position. Where do you expect the gray crescent that results to span?\n\n![2024 semifinal, question 33, exhibit 13-1](/mocks/semifinals/24-13-1.webp)\n\nFigure 33. Right half of a frog egg cell.\n\nSource: Author.",
    choices: ["2-3 o’ clock.", "3-4 o’clock.", "8-9 o’clock.", "9-10 o’clock.", "Depends on the location of the gray crescent prior to sperm fertilization."],
  },
  {
    label: '34', points: 1, format: 'single', key: 'c',
    prompt: "What is the MOST likely identity of the hormone structure shown below?\n\n![2024 semifinal, question 34, exhibit 14-1](/mocks/semifinals/24-14-1.webp)\n\nFigure 34. Hormone structure.\n\nSource: Wikipedia.",
    choices: ["Cortisol.", "Melatonin.", "Parathyroid hormone.", "Progesterone.", "Triiodothyronine."],
  },
  {
    label: '35', points: 1, format: 'single', key: 'c',
    prompt: "A red blood cell located in the left atrium circulates through the heart and body. Which of the following correctly describes the order of heart valves the red blood cell will pass through?",
    choices: ["Aortic valve, mitral valve, pulmonary valve, tricuspid valve.", "Mitral valve, pulmonary valve, tricuspid valve, aortic valve.", "Mitral valve, aortic valve, tricuspid valve, pulmonary valve.", "Tricuspid valve, pulmonary valve, mitral valve, aortic valve.", "Tricuspid valve, aortic valve, mitral valve, pulmonary valve."],
  },
  {
    label: '36', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following is NOT TRUE regarding adaptations of the vertebrate kidneys to diverse environments?",
    choices: ["Both birds and mammals secrete hyperosmotic nitrogenous waste.", "The nephrons of birds have Loops of Henle that extend less distance into the medulla than those of mammals.", "The kidneys of other reptiles have only cortical nephrons; they produce urine that is isosmotic or hypoosmotic to body fluids.", "When in freshwater, the kidneys of frogs excrete dilute urine while skin accumulates certain salts from the water by active transport.", "Marine bony fish remove excess divalent cations from body fluids by secreting them into the distal tubules of the nephrons."],
  },
  {
    label: '37', points: 1, format: 'single', key: 'a',
    prompt: "An animal is faced with the possibility of sacrificing its own reproductive potential to save a relative from danger. Based on Hamilton’s Rule, under which of the following scenarios would the altruistic behavior MOST likely evolve?",
    choices: ["The animal can save its full sibling, and, as a result, the sibling would reproduce three times in the future, but the animal will lose one reproductive opportunity.", "The animal can save its half-sibling, and, as a result, the half-sibling would reproduce eight times in the future, but the animal will lose three reproductive opportunities.", "The animal can save its first cousin, and as a result, the cousin would reproduce ten times in the future, but the animal will lose five reproductive opportunities.", "The animal can save its grandparent, and, as a result, the grandparent would assist in rearing two of the animal’s future offspring. Still, the animal will lose one reproductive opportunity.", "The animal can save a non-related individual in its group, and, as a result, the individual would reproduce five times in the future, but the animal will lose two reproductive opportunities."],
  },
  {
    label: '38', points: 1, format: 'single', key: 'b',
    prompt: "Niko Tinbergen, a notable ethologist, conducted experiments on the herring gull’s chick behavior in relation to the parent’s beak. One of his most famous observations involved a red patch on the herring gull’s beak.\n\n![2024 semifinal, question 38, exhibit 16-1](/mocks/semifinals/24-16-1.webp)\n\nFigure 38. Experimental data.\n\nSource: Tinbergen and Pedeck. A herring gull has a red spot on its beak. When the parent gull presents its beak to the chicks, they peck at the red spot, which in turn stimulates the parent to regurgitate food for them. Niko Tinbergen studied this behavior and experimented by presenting chicks with artificial models of the gull’s head. He recorded their responses accordingly and created the graph above. Which of the following findings was consistent with Tinbergen’s experiment results on the herring gull chicks above?",
    choices: ["Chicks showed no interest in pecking at any artificial models regardless of their colors or patterns.", "Chicks preferred to peck at a longer red stick over a realistic model of the gull’s beak with a red spot.", "The presence of the red spot on the model was irrelevant; chicks responded to the shape of the beak alone.", "Chicks pecked more at an exaggerated large red spot on a simple beak than they did at a realistic model of the gull’s beak with a regular-sized red spot.", "Chicks pecked equally at all presented models, suggesting an innate generalized pecking behavior rather than a specific response to stimuli."],
  },
  {
    label: '39', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following BEST demonstrates an innate motor program?",
    choices: ["A five-year-old child playing the piano.", "Food-choice behavior in mice.", "Human speech.", "Nine-month-old baby learning how to walk.", "Spider web-weaving."],
  },
  {
    label: '40', points: 1, format: 'single', key: 'd',
    prompt: "The X0 sex-determination system is a system that determines the sex of offspring for WHICH of the following organisms?",
    choices: ["Ant, and the X0 individuals are female.", "Chicken, and the X0 individuals are male.", "Honeybee, and the X0 individuals are male.", "Cockroach, and the X0 individuals are male.", "Nematode, and the X0 individuals are hermaphroditic."],
  },
  {
    label: '41', points: 1, format: 'single', key: 'e',
    prompt: "What is the function of BLAST software?",
    choices: ["To identify any primary literature article for the gene of interest.", "To determine the complete DNA sequence of an organism’s genome at a single time.", "To screen any potential post-translational modifications in each gene, such as phosphorylation.", "To compare the similarities (or homologies) of 3-D structure of different proteins by overlapping them.", "To compare primary biological sequence information, such as the amino-acid sequences of different proteins or the nucleotides of DNA sequences."],
  },
  {
    label: '42', points: 1, format: 'single', key: 'c',
    prompt: "Genes A, B, and C are located on different chromosomes and control the production of black pigment. When Gene C is dominant, it inhibits the whole metabolic pathway. The biochemical pathway affected by these genes is known to be as follows:\n\nColorless → A → B → Black (C inhibits the last step).\n\nIn the population, only colorless and black phenotypes exist. If a black individual with the genotype A∕A B∕B c∕c is crossed with a colorless individual with the genotype a∕a b∕b C∕C to produce F1 offspring, and then an F1 individual is test crossed, what is the expected ratio of black offspring?",
    choices: ["1∕2.", "1∕4.", "1∕8.", "1∕16.", "1∕32."],
  },
  {
    label: '43', points: 1, format: 'single', key: 'c',
    prompt: "A plethora of fish have evolved to be able to move between terrestrial and aquatic environments. Which of the following would NOT be helpful for these species?",
    choices: ["Highly vascular skin.", "High ammonia tolerance.", "Increased gill filament length.", "High anoxia tolerance.", "Lungs."],
  },
  {
    label: '44', points: 1, format: 'single', key: 'c',
    prompt: "You recently met a family where both parents are carriers of cystic fibrosis (CF), an autosomal recessive disorder. What is the probability that their child, who does not have CF, will pass the CF gene to their offspring?",
    choices: ["0%.", "25%.", "33%.", "50%.", "75%."],
  },
  {
    label: '45', points: 1, format: 'single', key: 'c',
    prompt: "If you perform a PCR on a DNA template with the sequence 5′AAGTCGGTCCGCT3′ with the primer 5′GACCG3′ the first nucleotide added to the primer will be:",
    choices: ["C.", "G.", "A.", "T.", "U."],
  },
  {
    label: '46', points: 1, format: 'single', key: 'e',
    prompt: "Loss-of-function mutations in tumor suppressor genes are sometimes inherited in an autosomal dominant fashion with incomplete penetrance. That is, many heterozygotes with loss-of-function mutations in tumor suppressor genes have a high probability of acquiring cancer. For example, individuals who are heterozygotes for the rb gene will have a 60% chance of developing retinoblastoma in their lifetime. Typically, however, loss-of-function genes are usually recessively inherited because a single wild-type allele is usually enough to lead to normal phenotypes. Why might a loss-of-function mutation in a tumor suppressor gene like rb lead to autosomal dominant inheritance?",
    choices: ["Mutant tumor suppressor genes lead to activation of oncogenes.", "Mutant tumor suppressor genes lead to individuals more susceptible to viral infection.", "A single functional tumor suppressor gene allele is not enough for wild type function within the cell.", "Lyonization induces silencing of the wild-type allele in some cells.", "The probability of acquiring a mutation in the wild-type allele across one’s lifetime is very high."],
  },
  {
    label: '47', points: 1, format: 'single', key: 'c',
    prompt: "You are studying a certain familial cancer syndrome where individuals with a heterozygous genotype will have a 75% chance of developing cancer in their lifetime, and individuals with a homozygous dominant genotype die before birth. A mother and father are both heterozygotes for this gene. What is the probability that their infant son will develop cancer in their lifetime?",
    choices: ["0.25.", "0.375.", "0.5.", "0.625.", "0.75."],
  },
  {
    label: '48', points: 1, format: 'single', key: 'e',
    prompt: "Barr bodies refer to the condensed, inactive X chromosomes present in female somatic cells. Typically, human females have two X chromosomes, of which one becomes a Barr body, while males, with one X and one Y chromosome, have none. Given this context, consider the following conditions and their associated number of Barr bodies as observed under the microscope:\n\nI. Turner female (XO) – 1 unit.\n\nII. Klinefelter male (XXY) – 1 unit.\n\nIII. Super female (XXX) – 2 units. Which of the following conditions is CORRECTLY paired with its stated number of Barr bodies?",
    choices: ["Only I.", "Only II.", "Only III.", "I and II.", "II and III."],
  },
  {
    label: '49', points: 1, format: 'single', key: 'b',
    prompt: "A tomato plant is heterozygous for a gene that makes stems purple or green, and for a gene that makes foliage hairy or hairless. It is test-crossed to a green, hairless plant. The 500 progenies are numbered as follows: 42 purple, hairy; 202 purple, hairless; 209 green, hairy; 47 green, hairless. The distance [in cM] between these genes is:",
    choices: ["8.9 cM.", "17.8 cM.", "35.6 cM.", "71.2 cM.", "89 cM."],
  },
  {
    label: '50', points: 1, format: 'single', key: 'b',
    prompt: "When Charles Darwin proposed the theory of natural selection, he founded his proposal on certain observations about nature, from which he drew inferences. Which of the following statements were among those observations?\n\nI. Traits are inherited from parents to offspring.\n\nII. All species can produce more offspring than their environment can support.\n\nIII. Owing to lack of food or other resources, many of these offspring do not survive.\n\nIV. Individuals whose inherited traits give them a higher probability of surviving and reproducing in each environment tend to leave more offspring than other individuals.",
    choices: ["I and II.", "I, II, and III.", "I, II, and IV.", "II, III, and IV.", "I, II, III, and IV."],
  },
  {
    label: '51', points: 1, format: 'single', key: 'e',
    prompt: "You obtain tissue samples from the liver and brain of a mouse. You extract mRNA from the samples and use primers specific to the USABO gene in an RT-PCR reaction to generate cDNA. You then run the USABO cDNA from your samples on an agarose gel and see the results below where L = Liver and B = Brain. What could explain your results?\n\n![2024 semifinal, question 51, exhibit 20-1](/mocks/semifinals/24-20-1.webp)\n\nFigure 51. Agarose gel result for Liver and Brain cDNA samples. Samples were added at the top of the gel.\n\nSource: Author.",
    choices: ["The bands shown in the different samples come from different genes.", "The RT-PCR reaction from the brain sample was allowed to go through more cycles than the reaction from the liver sample.", "The USABO gene is expressed in the liver, but not the brain.", "The USABO gene is expressed in the brain, but not the liver.", "The USABO gene is alternatively spliced in these tissues."],
  },
  {
    label: '52', points: 1, format: 'single', key: 'd',
    prompt: "The shrub shown in the picture below is an example of what type of distribution?\n\n![2024 semifinal, question 52, exhibit 21-1](/mocks/semifinals/24-21-1.webp)\n\nFigure 52. Shrub distribution.\n\nSource: www.bio.miami.edu.",
    choices: ["Clumped.", "Directional.", "Random.", "Uniform."],
  },
  {
    label: '53', points: 1, format: 'single', key: 'a',
    prompt: "According to the insular biogeography model, WHICH of the following set of curves would represent a small island that is far from the mainland? Note that Curves 1 and 2 represent colonization while 3 and 4 represent extinction.\n\n![2024 semifinal, question 53, exhibit 21-2](/mocks/semifinals/24-21-2.webp)\n\nFigure 53. Island biogeography model.\n\nSource: Author.",
    choices: ["1 and 3.", "1 and 4.", "2 and 3.", "2 and 4.", "3 and 4."],
  },
  {
    label: '54', points: 1, format: 'single', key: 'd',
    prompt: "Figure 54 shown below is a climograph for some major types of biomes in North America. WHICH of the following is incorrectly matched?\n\n![2024 semifinal, question 54, exhibit 22-1](/mocks/semifinals/24-22-1.webp)\n\nFigure 54. Climograph of major biomes.\n\nSource: Pearson.",
    choices: ["Desert.", "Tropical forest.", "Temperate broadleaf forest.", "Temperate grassland.", "Tundra."],
  },
  {
    label: '55', points: 1, format: 'single', key: 'd',
    prompt: "Shown are two hypothetical communities, each with five species. Each circle represents one individual; each color represents a different species. Which of the following statements is TRUE?\n\n![2024 semifinal, question 55, exhibit 22-2](/mocks/semifinals/24-22-2.webp)\n\nFigure 55. Community A and B representation.\n\nSource: Author.",
    choices: ["Both communities have the same species evenness and Community A has greater species richness.", "Both communities have the same species evenness and Community B has greater species richness.", "Community B has greater species evenness and greater species richness.", "Both communities have the same species richness and Community A has greater species evenness.", "Both communities have the same species richness and Community B has greater species evenness."],
  },
  {
    label: '56', points: 1, format: 'single', key: 'e',
    prompt: "In\n\nFigure 56 below, the distributions of two barnacle species, Balanus and Chthamalus, on a rock exposed to tides are given. The figure indicates that Chthamalus is primarily found in the higher regions of the intertidal zone, whereas Balanus predominantly occupies the lower regions, closer to the ocean.\n\n![2024 semifinal, question 56, exhibit 23-1](/mocks/semifinals/24-23-1.webp)\n\nFigure 56. Distribution of two barnacle species.\n\nSource: Triyam Life Sciences. Based on the information in\n\nFigure 56; WHICH of the following judgments can be reached?\n\nI. If Chthamalus is experimentally removed from the environment, it is expected that individuals of Balanus will spread towards the upper parts of the rocks.\n\nII. If Balanus is experimentally removed from the environment, it is expected that individuals of Chthamalus will spread towards the lower parts of the rocks.\n\nIII. In the lower parts of the rocks that encounter ocean water, individuals of Chthamalus do not compete with Balanus.",
    choices: ["Only I.", "Only II.", "I and II.", "I and III.", "II and III."],
  },
  {
    label: '57', points: 1, format: 'single', key: 'd',
    prompt: "What is the doubling time of a population that grows from 700 to 800 individuals in a year?",
    choices: ["0 years.", "3.9 years.", "4.8 years.", "5.2 years.", "8.2 years."],
  },
  {
    label: '58', points: 1, format: 'single', key: 'e',
    prompt: "Below is a phylogenetic tree of organisms A-E. Characteristics T, U, X, and Y arose at certain points in the evolutionary history of these organisms. Which of the following best describes the presence of characteristic U among the boxed organisms (C-E)?\n\n![2024 semifinal, question 58, exhibit 24-1](/mocks/semifinals/24-24-1.webp)\n\nFigure 58. Phylogenetic tree with organisms C, D, and E highlighted.\n\nSource: Author.",
    choices: ["Autapomorphy.", "Homoplasy.", "Plesiomorphy.", "Symplesiomorphy.", "Synapomorphy."],
  },
  {
    label: '59', points: 1, format: 'single', key: 'c',
    prompt: "The group of plants that is sister to the euphyllophytes is ____________.",
    choices: ["Bryophytes.", "Lycophytes.", "Ferns.", "Charales.", "Green algae."],
  },
  {
    label: '60', points: 1, format: 'single', key: 'c',
    prompt: "You have discovered a new bug! You know it is an insect based on the number of legs. You are having difficulty classifying its mouthparts. However, you can clearly see that it has only one pair of wings. What order does your new insect MOST likely belong to?",
    choices: ["Odonata.", "Lepidoptera.", "Diptera.", "Hymenoptera.", "Siphonaptera."],
  },
  {
    label: '61', points: 2, format: 'multiple', key: 'abd',
    prompt: "HIF-1a is an important transcription factor involved in the hypoxia response in cells. Specifically, HIF-1a is upregulated under low oxygen conditions, and leads to the transcription of many genes including glycolytic enzymes and angiogenic growth factors. The hypoxia response is misregulated in many cancers, leading to the increased vascularization of cancer cells. PHD2, an enzyme encoded by the EGLN gene, is a proline hydroxylase important in the regulation of the hypoxia response. PHD2 hydroxylates a proline on HIF-1a which eventually leads to the ubiquitination of HIF-1a by VHL and its subsequent degradation. The reaction for PHD2 is shown below:\n\n![2024 semifinal, question 61, exhibit 25-1](/mocks/semifinals/24-25-1.webp)\n\nFigure 61. PHD2 reaction.\n\nSource: Wikipedia. Aside: 2-oxoglutarate is another name for alpha-ketoglutarate, an intermediate in the Citric Acid Cycle.\n\nSource: Wikipedia. Note that increased oxygen levels can induce increased proline hydroxylation of HIF-1a. Which of the following mutations could potentially lead to the activation of the hypoxia response under normal oxygen levels? Select all that apply.",
    choices: ["A frameshift mutation in VHL.", "A nonsense mutation in succinate dehydrogenase.", "A nonsense mutation in hexokinase.", "A missense mutation in isocitrate dehydrogenase, leading to the formation of 2-hydroxyglutarate, a competitive inhibitor of alpha-ketoglutarate in the PHD2 reaction.", "An increased FAD:FADH2 ratio within the cell."],
  },
  {
    label: '62', points: 2, format: 'single', key: 'a',
    prompt: "ppGpp is one of the major global regulators of E. coli gene expression. It can respond to changes in external media conditions because it is produced by the RelA enzyme, which is activated upon binding to uncharged tRNA within ribosomal A sites. ppGpp is then able to bind RNAP and influence gene expression. Which of the following proteins are found to be DOWN-regulated by higher concentrations of ppGpp (hint: what would you expect?)?\n\nI. DnaA (a protein critical for initiating DNA replication).\n\nII. rrlA (a gene for an rRNA).\n\nIII. thrA (the first enzymatic step in lysine biosynthesis).\n\nIV. lacZ (beta-galactosidase).",
    choices: ["I, II.", "III, IV.", "III only.", "II only.", "I, II, IV."],
  },
  {
    label: '63', points: 2, format: 'single', key: 'a',
    prompt: "You have a double-stranded DNA oligonucleotide bearing the consensus binding sequence of two human proteins called Proteins A and B and you would like to test whether the recombinant Proteins A and B purified from bacteria can bind to such a sequence in vitro. Which of the following would be the MOST feasible method?",
    choices: ["Mix oligonucleotides with the recombinant proteins and pass it through size exclusion chromatography to see if there is a change in elution peak.", "Perform ChIP (Chromatin Immunoprecipitation) from the bacterial cell lysate to examine if there is any consensus sequence bound to the recombinant proteins.", "Fuse two different fluorescent proteins to the Proteins A and B that can act as a donor and a recipient and perform FRET assay in the presence/absence of DNA.", "Mix oligonucleotides with the recombinant proteins and separate this using ion-exchange chromatography to selectively collect DNA-bound forms of Proteins A and B.", "Immobilize Proteins A and B with an affinity tag in the affinity resin, incubate with the oligonucleotides harboring consensus sequences, and run it on SDS-PAGE gel to see if you can see the gel shift."],
  },
  {
    label: '64', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Which of the following is NOT true of protein synthesis in bacteria? Select ALL that apply.",
    choices: ["The 30S subunit binds to mRNA before the 50S subunit does.", "fMet-tRNA is initiated into the ribosome P site with the hydrolysis of ATP.", "The hydrolysis of GTP during insertion of aminoacyl-tRNAs into the A site primarily serves to increase speed of translation.", "Aminoacyl-tRNA synthetases attach amino acids to a nucleotide residue about halfway along the length of a tRNA molecule.", "Bacteria have 20 aminoacyl-tRNA synthetases, one for each amino acid."],
  },
  {
    label: '65', points: 2, format: 'multiple', key: 'abde',
    prompt: "Figure 65 below shows three special 3- or 4-carbon metabolites that the body produces under certain conditions. The middle metabolite can be produced, alongside acetyl-CoA, from the metabolite shown below (also known as HMG-CoA). Select ALL of the following that are TRUE of these 3- or 4-carbon metabolites.\n\n![2024 semifinal, question 65, exhibit 27-1](/mocks/semifinals/24-27-1.webp)\n\nFigure 65. Three 3- or 4- carbon metabolites (upper), metabolite (HMG-CoA, lower).\n\nSource: ScienceDirect.com.",
    choices: ["The brain is able to utilize these metabolites for fuel.", "Palmitic acid, a 16-carbon fatty acid, can at most directly produce 4 of the leftmost metabolites.", "They enter metabolism by being converted into three-carbon intermediates of glycolysis such as glyceraldehyde 3-phosphate.", "With prolonged low insulin levels, their synthesis can increase and cause life-threatening changes to blood pH.", "The enzyme that catalyzes the formation of the middle metabolite and acetyl-CoA from HMG-CoA does not involve hydrolysis and is classified as a lyase enzyme."],
  },
  {
    label: '66', points: 2, format: 'single', key: 'c',
    prompt: "Consider the following three different forms of the same caspase enzymes: active form, allosterically inhibited form, and inactive form (from left to right).\n\n![2024 semifinal, question 66, exhibit 28-1](/mocks/semifinals/24-28-1.webp)\n\nFigure 66. Three forms of caspase.\n\nSource: PDB-101. As a control, the researchers broke the disulfide linkage between one of the inhibitors and the caspase. If the experimental solution contains no other inhibitors, how would you expect the activity to be affected? Why?",
    choices: ["Since the disulfide linkage is broken, there will be a conformational (structural) change of the enzyme due to mutations and the ligand will no longer be able to bind due to structural hindrance. This will therefore keep the activity of the enzyme normal.", "The inhibitor will most likely still be bound because it does not directly disrupt the inhibitor and the enzyme at the interface of active site; thus, the activity of the enzyme will be inhibited.", "The inhibitor is likely to diffuse away because the affinity of the enzyme for the inhibitor is very low as it is expected of an allosterically inhibited enzyme; thus, the activity of the enzyme would most likely be normal because the inhibitor is most likely not to bind to the enzyme again.", "The inhibitor will most likely diffuse away as the intermolecular force between the enzyme and the ligand is disrupted shortly. However, the ligand will bind to the enzyme again. Therefore, the activity of the enzyme will be active and then inhibited.", "None of the above."],
  },
  {
    label: '67', points: 2, format: 'single', key: 'd',
    prompt: "Figure 67 below shows the function of Cetuximab, an effective drug known to treat colon cancer patients. A doctor treated a colon cancer patient who has a KRAS mutation with Cetuximab, which is represented as the figure on the right. In this case, would Cetuximab be an effective treatment? Why or why not?\n\n![2024 semifinal, question 67, exhibit 29-1](/mocks/semifinals/24-29-1.webp)\n\nFigure 67. Function of Cetuximab.\n\nSource: National Library of Medicine.",
    choices: ["It may or may not be an effective drug depending on whether the patient has an EGFR mutant.", "It is an effective drug because Cetuximab directly interacts with KRAS on a structural basis, thus inactivating the function of KRAS.", "It is an effective drug because the downstream effects of EGFR will be inhibited by Cetuximab and KRAS will no longer be activated.", "It is not an effective drug because KRAS is downstream of EGF receptor, so activating mutations in KRAS circumvent inhibition by Cetuximab.", "It is not an effective drug because KRAS and BRAF are interacting partners that have a cancer promoting function; Cetuximab cannot affect its biophysical interaction."],
  },
  {
    label: '68', points: 2, format: 'single', key: 'c',
    prompt: "Alex is studying plant pigments extracted from a section of beet root. The three pigments he extracted are shown below. Compound 1:\n\n![2024 semifinal, question 68, exhibit 30-1](/mocks/semifinals/24-30-1.webp)\n\nCompound 2:\n\n![2024 semifinal, question 68, exhibit 30-2](/mocks/semifinals/24-30-2.webp)\n\nCompound 3:\n\n![2024 semifinal, question 68, exhibit 30-3](/mocks/semifinals/24-30-3.webp)\n\nFigure 68. Compounds 1-3.\n\nSource: Wikipedia. To separate these compounds, Alex decides to use paper chromatography with a mobile phase of hexane. Order the above compounds in order of increasing Rf (retention factor).",
    choices: ["Compound 1, Compound 2, Compound 3.", "Compound 1, Compound 3, Compound 2.", "Compound 2, Compound 1, Compound 3.", "Compound 2, Compound 3, Compound 1.", "Compound 3, Compound 1, Compound 2."],
  },
  {
    label: '69', points: 2, format: 'single', key: 'e',
    prompt: "Alex is now studying a different set of pigments extracted from tomatoes. He knows one of these pigments is red, one is orange, and one is yellow.\n\n![2024 semifinal, question 69, exhibit 31-1](/mocks/semifinals/24-31-1.webp)\n\nFigure 69a. Chemical structures of tomato pigments.\n\nSource: Qiaozhi Zhang. He performs paper chromatography with hexane as the mobile phase, as in question 68 and the resulting image of the paper is shown below, but in black and white.\n\n![2024 semifinal, question 69, exhibit 31-2](/mocks/semifinals/24-31-2.webp)\n\nFigure 69b. Three pigment structures and movement on paper chromatography.\n\nSource: Author generated. In order from left to right, what color should each of the spots be?",
    choices: ["Red, Orange, Yellow.", "Red, Yellow, Orange.", "Orange, Red, Yellow.", "Orange, Yellow, Red.", "Yellow, Red, Orange."],
  },
  {
    label: '70', points: 2, format: 'multiple', key: 'bcde',
    prompt: "You are studying the secretory pathway of a cell. For your experiment, you plan on tagging a secreted protein with an identifiable tag. In this case, you decide to culture hepatocytes in tissue culture and edit your cells to express albumin with a GFP tag. Now, you decide to induce loss-of-function mutations in various proteins involved in the secretory pathway. After you do so, you trypsinize, quench, and centrifugate your cells, decant the supernatant, and find that there is no longer any fluorescence. Which of the following proteins could you have mutated? Select ALL that apply.",
    choices: ["COPI, a coatamer associated with the Golgi complex.", "Sar1, a COPII associated GTPase.", "Dynamin.", "Sec12, a Sar1 Guanine Nucleotide Exchange Factor (GEF).", "Sec23, a Sar1 GTPase Activating Protein (GAP)."],
  },
  {
    label: '71', points: 2, format: 'multiple', key: 'ade',
    prompt: "Figure 71 shows a kymograph of a microtubule filament. The vertical red (darker) bands indicate fluorescently tagged monomers. Every set time interval, a fluorescent image is taken of the filament as it changes. Each image is taken at an objectively fixed position. These images are shown aligned to the x-axis, and the y-axis shows each successive image as time passes. Select ALL of the following that are TRUE:\n\n![2024 semifinal, question 71, exhibit 32-1](/mocks/semifinals/24-32-1.webp)\n\nFigure 71. Kymograph of a microtubule filament.\n\nSource: Tropini et. al.",
    choices: ["A kinesin protein moving on this polymer would travel from left to right.", "Whenever the filament here adds monomers at the plus end, it also loses monomers at the minus end, creating an illusion of movement.", "These filaments are the critical cytoskeletal component of desmosomes.", "Individual monomers do not move in this filament.", "The two “catastrophes” of filament shortening are caused by hydrolysis of an NTP (nucleotide triphosphate) to an NDP (nucleotide diphosphate) at the filament tip."],
  },
  {
    label: '72', points: 2, format: 'multiple', key: 'cd',
    prompt: "Figure 72 is a simplified version of a cellular mechanism that generates circadian clocks, for which the 2017 Nobel Prize in Physiology and Medicine was awarded. The periodic expression of PER enables the circadian clock: high Period (PER) protein levels inhibits its own transcription, which reduces PER levels to a point until transcription is permissible again. The genes involved were often first discovered in forward genetic screens. Identify ALL of the following that are TRUE.\n\n![2024 semifinal, question 72, exhibit 33-1](/mocks/semifinals/24-33-1.webp)\n\nFigure 72. Simplified cellular mechanism for circadian clocks.\n\nSource: 2017 Nobel in Physiology of Medicine (nobelprize.org).",
    choices: ["Researchers found that PER protein and per mRNA levels peak in synchronized, 24-hour cycles.", "PER is a stable protein (not actively degraded).", "A mutation in PER whose only effect is to increase PER’s binding affinity to TIMELESS (TIM), could decrease the period of the circadian clock.", "If PER protein levels peak during daytime, light can be expected to induce degradation of TIM.", "If PER protein levels peak during nighttime, light can be expected to induce degradation of PER."],
  },
  {
    label: '73', points: 2, format: 'multiple', key: 'abd',
    prompt: "Which of the following is TRUE about conifer reproduction? Select ALL that apply.",
    choices: ["A megasporocyte will divide into multiple cells but only one will be the surviving megaspore.", "A megaspore will form multiple eggs but only one will be the surviving embryo.", "Conifers don’t have integuments, unlike angiosperms.", "Conifer cones contain three generations.", "Conifer pollen does not form pollen tubes, unlike in angiosperms."],
  },
  {
    label: '74', points: 2, format: 'single', key: 'd',
    prompt: "Questions 74 to 76. Match the 3 depicted angiosperm species with the family below to which it belongs. (Images: Botanical Illustrations.\n\nSource: Art.com John James Audabon.)\n\n![2024 semifinal, question 74, exhibit 34-1](/mocks/semifinals/24-34-1.webp)",
    choices: ["Lamiaceae.", "Ranunculaceae.", "Rosaceae.", "Rubiaceae.", "Solanaceae."],
  },
  {
    label: '75', points: 2, format: 'single', key: 'e',
    prompt: "Questions 74 to 76. Match the 3 depicted angiosperm species with the family below to which it belongs. (Images: Botanical Illustrations.\n\nSource: Art.com John James Audabon.)\n\n![2024 semifinal, question 75, exhibit 34-2](/mocks/semifinals/24-34-2.webp)",
    choices: ["Lamiaceae.", "Ranunculaceae.", "Rosaceae.", "Rubiaceae.", "Solanaceae."],
  },
  {
    label: '76', points: 2, format: 'single', key: 'c',
    prompt: "Questions 74 to 76. Match the 3 depicted angiosperm species with the family below to which it belongs. (Images: Botanical Illustrations.\n\nSource: Art.com John James Audabon.)\n\n![2024 semifinal, question 76, exhibit 35-1](/mocks/semifinals/24-35-1.webp)",
    choices: ["Lamiaceae.", "Ranunculaceae.", "Rosaceae.", "Rubiaceae.", "Solanaceae."],
  },
  {
    label: '77', points: 2, format: 'single', key: 'c',
    prompt: "Plants adapt to their environment by altering the orientation of their leaves in response to the diurnal variations in sunlight. This phenomenon allows plants to optimize photosynthesis, regulate temperature, and minimize water loss. Depending on the movement and positioning strategy relative to the sun, leaves are categorized into different types. Diaheliotropic leaves have the capability to track the sun’s movement throughout the day. Horizontal leaves maintain a fixed orientation and do not track the sun. Paraheliotropic leaves adjust their orientation to avoid direct sunlight. A graphical representation illustrates the change in light quantum flux for leaves (X, Y, and Z) over the course of a day. Given this context, which of the following options accurately represents the orientation strategies of X, Y, and Z type leaves?\n\n![2024 semifinal, question 77, exhibit 36-1](/mocks/semifinals/24-36-1.webp)\n\nFigure 77a. Graph representing change in light quantum flux for 3 leaves over 1 day.\n\nSource: Juan M. Posada.\n\n![2024 semifinal, question 77, exhibit 36-2](/mocks/semifinals/24-36-2.webp)\n\nFigure 77b. Chart of orientation strategies.",
    choices: ["A.", "B.", "C.", "D.", "E."],
  },
  {
    label: '78', points: 2, format: 'multiple', key: 'abde',
    prompt: "You isolate wild type, phytochrome-A mutant (PhyA-5), and phytochrome-B mutant (PhyB-10) Arabidopsis plants and measure chlorophyll content under various levels of shade. The results are shown in\n\nFigure 78. Then, you grow a plant within 1 week of germination with radiolabeled magnesium that does not alter plant growth. After 1 week, you remove radiolabeled magnesium. Select ALL of the following statements that are TRUE about this experiment.\n\n![2024 semifinal, question 78, exhibit 37-1](/mocks/semifinals/24-37-1.webp)\n\nFigure 78. Panel a) Chlorophyll content of wild-type and two mutant plants under 4 conditions (Control, Condition I, Condition II, and Dark); Panel b) Chlorophyll a/b ratio of wild-type and two mutant plants under 4 conditions.\n\nSource: Brouwer et al.",
    choices: ["Condition I likely contains a high ratio of 660 nm to 730 nm wavelength light.", "Results support the role of Phytochrome A in leaves maintaining chlorophyll under shade conditions.", "In phyA and phyB plants, chlorophyll a was affected more than chlorophyll b under Dark conditions.", "In wild-type plants, high Pfr levels likely stimulate gibberellin release.", "Subjecting the radiolabeled plants after 2 weeks to heavy shade would result in detection of radiolabeled magnesium in old and new leaves of the plant."],
  },
  {
    label: '79', points: 2, format: 'multiple', key: 'ab',
    prompt: "In the field of plant systematics, a variety of diagnostic tools and visual aids are employed to categorize and distinguish different species. One such tool is the flower diagram, which visually represents a flower’s structure. This type of diagram is crucial for understanding the morphological features that define and differentiate plant taxa. Please evaluate the following statements based on the flower diagram below. Select ALL that are TRUE.\n\n![2024 semifinal, question 79, exhibit 38-1](/mocks/semifinals/24-38-1.webp)\n\nFigure 79. Floral diagram.\n\nSource: Wikipedia.",
    choices: ["The green part standing alone beneath the flower is called a “bract,” and its function can be to attract pollinators.", "The flower has ten separate structures: five unattached sepals guarding the bud, and five petals joined together to attract pollinators.", "Pollen is typically released through a single opening, facilitating efficient pollen dispersal for fertilization.", "The vascular bundles of the stem are scattered, ensuring effective transport of water, nutrients, and sugars.", "The root has no main root and is generally organized in a fibrous structure, optimizing water and mineral absorption and distribution."],
  },
  {
    label: '80', points: 2, format: 'multiple', key: 'abe',
    prompt: "In the plant mineral nutrition, the role of soil pH plays a pivotal role in the bioavailability and absorption of essential micronutrients. This dynamic significantly influences plant growth, development, and stress response mechanisms. The interplay between soil pH and nutrient availability is mediated by a variety of soil chemical processes, including ionization, precipitation, and complexation reactions, which can either enhance or inhibit the solubility and, consequently, the uptake of specific ions by plant root systems. Some micronutrients are preferentially absorbed under acidic conditions, while others are more readily available in alkaline environments. The graph provided illustrates the uptake and accumulation of various essential elements in plant specimens cultivated across a spectrum of pH levels, offering insight into the pH-dependent bioavailability of these nutrients. Based on this information, which of the following statements align with the data presented in the graph? Select ALL that apply.\n\n![2024 semifinal, question 80, exhibit 39-1](/mocks/semifinals/24-39-1.webp)\n\nFigure 80. Experiment data.\n\nSource: Natalie Hogg.",
    choices: ["Copper (Cu) exhibits minimal variation in its uptake across the tested pH range.", "Cobalt (Co) is most efficiently absorbed by plants under acidic soil conditions.", "Manganese (Mn) necessitates an alkaline soil environment for optimal absorption.", "The application of phytosiderophores enhances the uptake of Mn in alkaline conditions.", "The amendment of soil with sulfur is postulated to improve the bioavailability and subsequent uptake of Co by altering the soil’s chemical environment."],
  },
  {
    label: '81', points: 2, format: 'single', key: 'd',
    prompt: "In a controlled experimental setting, a sample of algae is infused with the radioactive carbon isotope ¹⁴C to trace the biosynthetic pathway during photosynthesis. The algae are then exposed to light to initiate photosynthesis, during which time the ¹⁴C is incorporated into different molecules synthesized by the algae. After a defined interval of active photosynthesis under light conditions, the experimental setup is altered by extinguishing the light source, effectively plunging the algae into darkness. This sudden change halts the photosynthetic process, providing a snapshot of the intermediate compounds formed up to that point. Researchers collect data on the relative quantities of radioactive compounds over the course of the experiment, both in light and dark conditions. The collected data (Figure 81) is represented graphically with time on the x-axis and the relative amount of radioactive compounds on the y-axis. The graph is segmented into two phases: ‘light’, where photosynthesis is active, and ‘dark’, where photosynthesis has ceased. Three distinct lines (labeled A, B, and C) on the graph illustrate the changing levels of radioactive compounds within the algae.\n\n![2024 semifinal, question 81, exhibit 40-1](/mocks/semifinals/24-40-1.webp)\n\nFigure 81. Experiment data.\n\nSource: ScienceDirect. Which line represents the amount of 3-phosphoglycerate (3GP), ribulose bisphosphate (RuBP), and sucrose?",
    choices: ["A=3GP, B=RuBP, C=sucrose.", "A=RuBP, B=sucrose, C=3GP.", "A=sucrose, B=3GP, C=RuBP.", "A=3GP, B=sucrose, C=RuBP.", "A=RuBP, B=3GP, C=sucrose."],
  },
  {
    label: '82', points: 2, format: 'multiple', key: 'de',
    prompt: "Questions 82 to 83 refer to the scenario below: You are studying how macrophages interact with human non-small cell lung cancer (NSCLC) tumor cells. Macrophages are known to have two primary phenotypes: M-alpha and M-beta. Tumor-associated macrophage cells of the M-beta, but not M-alpha phenotype, are known to reduce anti-tumor immune responses in glioblastoma. You hypothesize that the majority of NSCLC tumor-associated macrophages are these cells. Markers with cells are noted below:\n\n- M-alpha macrophages express CD206\n\n- M-beta macrophages express CD163.\n\n- CD14 is a marker for macrophages.\n\n- Cells expressing CD66b undergo diapedesis and have a multilobed nucleus.\n\nYou perform a simple experiment where you analyze M-alpha and M-beta marker expression in a sample of live cells. You first isolate blood and tumor-associated macrophages under flow cytometry using a simple gating strategy with CD11b, CD86b, and CD14. The gating strategy used for tumor cells are shown in Panel A. Macrophages identified in Plot II were used for analyses in Panel B. Your analysis notes macrophage phenotype expression using two markers for CD206 and CD163 in blood (Plot III) and tumor (Plot IV).\n\n![2024 semifinal, question 82, exhibit 41-1](/mocks/semifinals/24-41-1.webp)\n\nFigure 82. Numbers in plots indicate the percentage of total cells included in a gate or quadrant. Panel A) Gating flow to analyze CD11b and CD14 expression. The Plot I shows total live cells. Panel B) Macrophage phenotype expression and HLA-DR expression in tumor macrophages. Blood is shown in Plot III, Tumor is shown in Plots IV and\n\nV.\n\nSource: Singhal et al.",
    choices: ["The right plot of Panel A is likely a monocyte-macrophage differentiation panel.", "Results from Panels A and B support your hypothesis due to high expression of anti-tumor macrophages similar to those found in glioblastoma.", "In microscopy, the total live cells included in the gate in Panel A have similar cell complexity.", "The majority of cells gated in Panel A are CD66b+ CD11b+.", "HLA-DR is likely a marker for MHC-II."],
  },
  {
    label: '83', points: 2, format: 'single', key: 'c',
    prompt: "Questions 82 to 83 refer to the scenario below: You are studying how macrophages interact with human non-small cell lung cancer (NSCLC) tumor cells. Macrophages are known to have two primary phenotypes: M-alpha and M-beta. Tumor-associated macrophage cells of the M-beta, but not M-alpha phenotype, are known to reduce anti-tumor immune responses in glioblastoma. You hypothesize that the majority of NSCLC tumor-associated macrophages are these cells. Markers with cells are noted below:\n\n- M-alpha macrophages express CD206\n\n- M-beta macrophages express CD163.\n\n- CD14 is a marker for macrophages.\n\n- Cells expressing CD66b undergo diapedesis and have a multilobed nucleus.\n\n**Context from question 82**\n\nYou perform a simple experiment where you analyze M-alpha and M-beta marker expression in a sample of live cells. You first isolate blood and tumor-associated macrophages under flow cytometry using a simple gating strategy with CD11b, CD86b, and CD14. The gating strategy used for tumor cells are shown in Panel A. Macrophages identified in Plot II were used for analyses in Panel B. Your analysis notes macrophage phenotype expression using two markers for CD206 and CD163 in blood (Plot III) and tumor (Plot IV).\n\n![2024 semifinal, question 83, exhibit 41-1](/mocks/semifinals/24-41-1.webp)\n\nFigure 82. Numbers in plots indicate the percentage of total cells included in a gate or quadrant. Panel A) Gating flow to analyze CD11b and CD14 expression. The Plot I shows total live cells. Panel B) Macrophage phenotype expression and HLA-DR expression in tumor macrophages. Blood is shown in Plot III, Tumor is shown in Plots IV and V.\n\nSource: Singhal et al.\n\n**Question 83**\n\nBased on\n\nFigure 82, what percentage of total live cells (in Plot I) were tumor macrophages that express HLA-DR?",
    choices: ["1.71%.", "5.69%.", "5.83%.", "7.39%.", "32.4%."],
  },
  {
    label: '84', points: 2, format: 'multiple', key: 'abe',
    prompt: "Figure 84 demonstrates the reproductive cycles of the human female. This illustration depicts the regulation of the ovarian and uterine (menstrual) cycles based on fluctuating hormone levels in the bloodstream:\n\n![2024 semifinal, question 84, exhibit 42-1](/mocks/semifinals/24-42-1.webp)\n\nFigure 84. Human female reproductive cycles. Panel b) Gonadotropin levels in the blood; Panel c) Progression of the ovarian cycle; Panel d) Ovarian hormone concentrations in the blood; Panel e) Uterine changes throughout the cycle.\n\nSource: Campbell’s Biology. Given the detailed chart and the information provided, which of the following statements is NOT true? Select ALL that apply.",
    choices: ["Increased progesterone levels decrease GnRH secretion by the anterior pituitary through negative feedback.", "During the follicular phase, FSH alone stimulates estradiol secretion by the ovary.", "Throughout a typical period, LH concentration in the blood is generally higher than FSH.", "Both estrogen and progesterone prepare the uterus for potential pregnancy.", "Ovulation is triggered by surges in both progesterone and estrogen levels."],
  },
  {
    label: '85', points: 2, format: 'multiple', key: 'ac',
    prompt: "A man comes to the emergency room with severe vomiting. Which of the following physiologic processes would you expect to be occurring in this man as a result of his condition? Select ALL that apply.",
    choices: ["The man’s blood colloid oncotic pressure is expected to increase.", "The administration of ACE inhibitors is a potential treatment option.", "The glossopharyngeal nerve is responsible for a central response to the change in the man’s blood pressure.", "The primary response to the pH imbalance in the man’s blood is increased ventilation.", "Antidiuretic hormone release from the anterior pituitary is expected."],
  },
  {
    label: '86', points: 2, format: 'multiple', key: 'bd',
    prompt: "Which of the following are TRUE regarding vitamin absorption in the digestive tract? Select ALL that apply.",
    choices: ["A vitamin that is absorbed and eventually excreted at the kidneys in one circulation encounters a total of three capillary beds.", "Damage to parietal cells can lead to decreased reabsorption of vitamin B12.", "Increased gastric secretion can lead to greater vitamin C absorption across the stomach lining.", "Blockage of the cystic duct can lead to symptoms similar to rickets in adults.", "Antibiotic prescription can lead to decreased vitamin A levels in the blood."],
  },
  {
    label: '87', points: 2, format: 'multiple', key: 'bd',
    prompt: "Questions 87 and 88. Shown below are four different oxyhemoglobin dissociation curves with one representing standard conditions and the other three representing altered conditions.\n\n![2024 semifinal, question 87, exhibit 44-1](/mocks/semifinals/24-44-1.webp)\n\nFigure 87 to 88. Oxyhemoglobin dissociation curves under normal and altered conditions.\n\nSource: Lumenlearning.com. The set of possible altered conditions is shown below. 1. Anemia. 2. Increased Carbon Dioxide. 3. Increased Carbon Monoxide. 4. Increased DPG. 5. Increased pH.\n\nWhich of the following could have caused Curve 1? Select ALL that apply.",
    choices: ["1.", "2.", "3.", "4.", "5."],
  },
  {
    label: '88', points: 2, format: 'multiple', key: 'a',
    prompt: "Questions 87 and 88. Shown below are four different oxyhemoglobin dissociation curves with one representing standard conditions and the other three representing altered conditions.\n\n![2024 semifinal, question 88, exhibit 44-1](/mocks/semifinals/24-44-1.webp)\n\nFigure 87 to 88. Oxyhemoglobin dissociation curves under normal and altered conditions.\n\nSource: Lumenlearning.com. The set of possible altered conditions is shown below. 1. Anemia. 2. Increased Carbon Dioxide. 3. Increased Carbon Monoxide. 4. Increased DPG. 5. Increased pH.\n\nWhich of the following could have caused Curve 3? Select ALL that apply.",
    choices: ["1.", "2.", "3.", "4.", "5."],
  },
  {
    label: '89', points: 2, format: 'single', key: 'a',
    prompt: "In neurobiology, an important component of models of gated ion channels is the ball-and-chain model (consisting of an intrinsically-disordered “chain” region connected to a globular “ball” region). Hoshi, et. al. (1990) was one of the first papers to provide experimental evidence for this model, using the Shaker potassium ion channel from Drosophila. Using single-channel patch-clamp recordings, they were able to record ion channel currents upon applying a positive voltage, shown below. Hoshi et. al. noted that the N-terminal region of their ion channel included a positive-charge-rich stretch of amino acids next to a largely hydrophobic stretch with interspersed positive charge. They hypothesized these correspond to the “ball” and the “chain” (NOT necessarily in that order). Using mutagenesis to remove a large chunk of residues in the positive-charge-rich stretch of amino acids produced which of the below recordings upon application of +50mV voltage?\n\n![2024 semifinal, question 89, exhibit 45-1](/mocks/semifinals/24-45-1.webp)\n\nFigure 89. Single-channel patch-clamp recording from wild-type Shaker ion channel.\n\nSource: Author.",
    choices: ["![2024 semifinal, question 89, choice A](/mocks/semifinals/24-45-11.webp)", "![2024 semifinal, question 89, choice B](/mocks/semifinals/24-45-12.webp)", "![2024 semifinal, question 89, choice C](/mocks/semifinals/24-45-13.webp)", "![2024 semifinal, question 89, choice D](/mocks/semifinals/24-45-14.webp)", "No change."],
  },
  {
    label: '90', points: 2, format: 'multiple', key: 'a',
    prompt: "You are studying a patient who is recovering from a stroke. The top view of an MRI taken slightly superior to the optic chiasm records a horizontal section shown in the figure below.\n\n![2024 semifinal, question 90, exhibit 46-1](/mocks/semifinals/24-46-1.webp)\n\nFigure 90. Left panel shows the affected brain region of a stroke patient. Right panel shows pictures (upper) and drawings of the pictures from another patient (lower).\n\nSource: McGovern Medical School. Which of the following is TRUE? Select ALL that apply.",
    choices: ["The patient’s ability to speak is likely unimpaired.", "The patient’s ability to understand spoken language is likely unimpaired.", "Along with other observed symptoms, the patient may also suffer from lack of coordination and balance.", "Abnormal atrophy of cells is present in the region marked with the white arrow.", "The patient who created the drawings in the right panel likely has damage to similar regions of the brain as the stroke patient."],
  },
  {
    label: '91', points: 2, format: 'multiple', key: 'cd',
    prompt: "As a budding ichthyologist, you choose to measure the electrical activity at 3 locations in the heart (A to C). Unfortunately, you mix up which electrical activity recording (I to III) corresponds to which location in the heart. Which of the following is TRUE? Select ALL that apply.\n\n![2024 semifinal, question 91, exhibit 47-1](/mocks/semifinals/24-47-1.webp)\n\nFigure 91. Measured electrical activity at three locations in a fish heart. Adapted from M. Vornanen.",
    choices: ["Veins from the systemic and pulmonary circulation coalesce at the sinus venosus.", "The bulbus arteriosus is highly elastic to maintain oxygenated blood movement from the heart to body.", "Administration of Carbachol, a cholinomimetic drug, to a fish results in a decrease in cardiac output.", "Reading I likely occurred at Point B.", "Reading III likely occurred at Point A."],
  },
  {
    label: '92', points: 2, format: 'multiple', key: 'ac',
    prompt: "A patient comes to the emergency room with confusion, vomiting, and severe muscle cramps. An MRI of the patient showing an abnormal mass is shown in\n\nFigure 92. Additionally, the patient’s blood sodium, blood potassium, and plasma osmolarity are measured with results shown in the table below. Further blood tests reveal elevated levels of a specific hormone in the blood. Select ALL of the following that are TRUE regarding this scenario.\n\n![2024 semifinal, question 92, exhibit 48-1](/mocks/semifinals/24-48-1.webp)\n\nFigure 92a. MRI of patient.\n\nSource: Iyer et al.\n\n![2024 semifinal, question 92, exhibit 48-2](/mocks/semifinals/24-48-2.webp)\n\nFigure 92b. Blood Test Data.",
    choices: ["Urine osmolarity is likely decreased as a result of this patient’s condition.", "Blood aldosterone levels are likely elevated in this patient.", "The patient’s symptoms were likely caused by an ectopic hormone-secreting source.", "The MRI was taken at the level of the thoracic vertebrae.", "Neurons become hyperosmotic, leading to the patients observed neurological symptoms."],
  },
  {
    label: '93', points: 2, format: 'multiple', key: 'bd',
    prompt: "Proteins that affect various parts of the phototransduction pathway are added to a rod photoreceptor. The absorbance of various opsins in rods and cones under the visible spectrum are also measured. Select ALL of the following that are TRUE.\n\n- Protein A: Inhibits cGMP binding to cGMP-gated channels.\n\n- Protein B: Inhibits the GEF activity of rhodopsin.\n\n- Protein C: Stimulates activity of guanylyl cyclase.\n\n![2024 semifinal, question 93, exhibit 49-1](/mocks/semifinals/24-49-1.webp)\n\nFigure 93. Opsin absorption spectra.\n\nSource: Wikipedia.",
    choices: ["Absence of S opsin could lead to red-green colorblindness.", "An inhibitor for phosphodiesterase activity would have similar effects as Protein A.", "An inhibitor for the GTPase activity of transducin would have similar effects as Protein C.", "Proteins B and C lead to depolarization of the rod cell.", "Rods with Protein A or Protein C added would disrupt recovery of rhodopsin from photobleaching."],
  },
  {
    label: '94', points: 2, format: 'single', key: 'c',
    prompt: "As part of your diabetes research, you’re looking into how respiratory system metrics change during diabetic ketoacidosis. Which of the following spirometry measurements would you expect to decrease in an acidotic patient?",
    choices: ["Residual Volume (RV).", "Vital Capacity (VC).", "Expiratory Reserve Volume (ERV).", "Tidal Volume (TV).", "Inspiratory Capacity (IC)."],
  },
  {
    label: '95', points: 2, format: 'multiple', key: 'acd',
    prompt: "Which of the following is TRUE of thyroid hormones? Select ALL that apply.",
    choices: ["TSH stimulates hypertrophy of the thyroid gland.", "Thyroid hormone suppresses Na+/K+ pump activity.", "In autoimmune thyroiditis such as Hashimoto’s disease, TSH levels increase beyond normal.", "Symptoms of hypothyroidism includes neurological defects in infants.", "Iodine atoms are stored as high-concentration iodide salts in the thyroid gland."],
  },
  {
    label: '96', points: 2, format: 'multiple', key: 'ab',
    prompt: "Which of the following histology slides (Source: University of Michigan.) below are organs or tissues that are part of the mesoderm? Select ALL that apply.",
    choices: ["![2024 semifinal, question 96, choice A](/mocks/semifinals/24-50-11.webp)", "![2024 semifinal, question 96, choice B](/mocks/semifinals/24-50-12.webp)", "![2024 semifinal, question 96, choice C](/mocks/semifinals/24-50-13.webp)", "![2024 semifinal, question 96, choice D](/mocks/semifinals/24-50-14.webp)", "![2024 semifinal, question 96, choice E](/mocks/semifinals/24-50-15.webp)"],
  },
  {
    label: '97', points: 2, format: 'multiple', key: 'ad',
    prompt: "Carousel feeding is a hunting technique employed by certain species of orcas. A small group of orcas works together to trap their prey in a small ball near the surface. The orcas can then slap the ball with their tail, killing many fish at once, and providing more food than an individual hunt would. Suppose two orcas who are hunting herring each have the individual option to try to work together or to simply hunt individually. If each orca hunts on its own, it can expect to catch 2 herrings. If they both work together, then both can expect to catch 5 herrings each through carousel feeding. However, if one orca tries to cooperate, and the other does not, the one that wasted energy trying to cooperate will only catch 1 herring, while the other one will catch 3. Which of the following statements are TRUE? Select ALL that apply.",
    choices: ["This game has multiple pure strategy Nash equilibria.", "This game has multiple mixed strategy Nash equilibria.", "Choosing to cooperate is a strictly dominant strategy.", "One mixed strategy Nash equilibrium has the orcas try to work independently twice as often as they try to work together.", "Any resulting equilibrium for the orcas is an evolutionary stable strategy."],
  },
  {
    label: '98', points: 2, format: 'multiple', key: 'c',
    prompt: "Myrmecomorphy is the mimicry of ants by other organisms. Several examples of myrmecomorphy are listed below. In which of the following cases is the example NOT matched correctly with a descriptive term? Select ALL that apply.",
    choices: ["Aggressive mimicry: Myrmarachne spiders copy the appearance and behavior of ants to sneak into the nests of other insects and eat them.", "Batesian mimicry: The jumping spider Salticidae disguises itself from predators by its resemblance to and proximity to unpalatable ants.", "Mullerian mimicry: Relatively defenseless nymphs of Orthoptera share the aposematic coloration of toxic fire ants.", "Wasmannian mimicry: Cosmophasis spiders release ant-like pheromones to live unnoticed among weaver ants.", "None of the above."],
  },
  {
    label: '99', points: 2, format: 'single', key: 'b',
    prompt: "In a monogamous species that has reached sexual maturity, an Individual X and its mate are living with Individuals X’s parents. Individual X has the capacity to produce 12 offspring. The younger parents together have a total capacity to produce 3 offspring. Assume a situation where the parents have a 50% chance of dying. If Individual X takes the risk to save its parents, the parents have a 100% chance of surviving. For the rescue behavior to be evolutionarily advantageous, what is the greatest risk Individual X can assume of dying, while trying to save its parents?",
    choices: ["Between 0 and 5%.", "Between 5 and 15%.", "Between 15 and 30%.", "Between 30 and 45%.", "Between 45 and 60%."],
  },
  {
    label: '100', points: 2, format: 'single', key: 'd',
    prompt: "Fur color and eye color are autosomally inherited traits in a breed of cats. You decide to cross a true-breeding cat with black fur and green eyes with a true-breeding cat with white fur and blue eyes. The resulting offspring all have black fur and blue eyes. You intercross the black fur and blue eyed offspring and get the phenotypic ratio shown in the table below. You hypothesize that the genes for fur and eye color are unlinked. At a significance value of 0.05, which of the following is TRUE regarding your experiment?\n\n![2024 semifinal, question 100, exhibit 52-1](/mocks/semifinals/24-52-1.webp)\n\nFigure 100a. Chi-squared test table.\n\nSource: Scribbr.\n\n![2024 semifinal, question 100, exhibit 52-2](/mocks/semifinals/24-52-2.webp)\n\nFigure 100b. Intercross results for black fur and blue eyed offspring.",
    choices: ["𝜒² = 2.54, so you conclude the genes are likely linked.", "𝜒² = 4.19, so you conclude the genes are likely unlinked.", "𝜒² = 4.19, so you conclude the genes are likely linked.", "𝜒² = 5.29, so you conclude the genes are likely unlinked.", "𝜒² = 5.29, so you conclude the genes are likely linked."],
  },
  {
    label: '101', points: 2, format: 'multiple', key: 'ce',
    prompt: "John is studying flower color in U. Sabo plants. He knows that three Genes (A, B, and C) control pigment synthesis in flowers. Wild-type U. Sabo plants have purple flowers, while other plants with mutations have blue, green, red, white, or yellow flowers. To study how these genes influence pigment production, John crosses multiple true-breeding plants and measures the phenotypic ratio of the F2 generation, with results shown below.\n\n![2024 semifinal, question 101, exhibit 53-1](/mocks/semifinals/24-53-1.webp)\n\nFigure 101. Results from multiple true-breeding plant crosses. Based on this information, which of the following statements are TRUE? Select ALL that apply.",
    choices: ["Genes C is located after Gene A in the pigment synthesis pathway.", "Codominance may explain the purple and green flower colors.", "Crossing two purple offspring could result in green offspring.", "Crossing AabbCc with aaBBCc plants would result in yellow offspring.", "Crossing AaBbcc with aabbcc plants would result in more yellow than red offspring."],
  },
  {
    label: '102', points: 2, format: 'multiple', key: 'abc',
    prompt: "You are investigating ethylene response in pea plants and notice that some pea plants do not respond to ethylene. After identifying 7 homozygous mutants that are unable to respond to ethylene, you cross each of them with each other and a WT homozygous strain that can respond to ethylene. The phenotypic results of the progeny are shown where + means that it does respond to ethylene and - means it does not.\n\n![2024 semifinal, question 102, exhibit 54-1](/mocks/semifinals/24-54-1.webp)\n\nFigure 102. Phenotypic results. You also know that x1 and x2 do not have mutations in the same gene. Which of the following numbers of genes could be the number of genes defined by these mutations? Select ALL that apply.",
    choices: ["3.", "4.", "5.", "6.", "7."],
  },
  {
    label: '103', points: 2, format: 'multiple', key: 'cd',
    prompt: "Jack is studying tentacle length in octopi and he finds a gene lam that he knows promotes tentacle growth. He also finds a mutation mut in gene lam. He crosses wild type octopi with homozygous mut octopi as well as with octopi with deletions of the lam. Then, he measures their tentacle length. The results are shown below.\n\n![2024 semifinal, question 103, exhibit 55-1](/mocks/semifinals/24-55-1.webp)\n\nFigure 103. Results of crosses between homozygous mut octopi and with octopi with lam deletions. Which of the following are likely methods of how mut acts? Select ALL that apply.",
    choices: ["mut is a duplication of lam.", "mut is a frameshift mutation early in the coding region of lam.", "mut is a missense mutation in the middle of the coding region of lam.", "mut is a mutation in the promoter of lam that decreases RNA polymerase affinity.", "mut is a silent mutation in the middle of the coding region of lam."],
  },
  {
    label: '104', points: 2, format: 'single', key: 'd',
    prompt: "Consider the following sequence of coding genomic DNA, which encodes a peptide of four amino acids: ′5 ATG AGC CAG GGA TAA 3′. Suppose you are a researcher in a lab hoping to edit this sequence of DNA using a cytidine deaminase. If a DNA repair inhibitor is also added, and the cytidine deaminase reaction occurs properly, which of the following products would you expect to see as the cell continues dividing without replication error? Below is a codon chart for reference:\n\n![2024 semifinal, question 104, exhibit 56-1](/mocks/semifinals/24-56-1.webp)\n\nFigure 104. Codon chart.\n\nSource: Wikipedia.",
    choices: ["A peptide with two missense mutations.", "An elongated peptide due to a frameshift mutation.", "A peptide with one missense mutation and one silent mutation.", "A peptide with only two amino acids.", "No unusual products would be produced."],
  },
  {
    label: '105', points: 2, format: 'single', key: 'd',
    prompt: "Which of the following processes does NOT occur in human primary spermatocytes in order to maintain genomic integrity from generation to generation?",
    choices: ["Suppression of transposable elements.", "Increased expression of piRNAs.", "Lengthening of telomeres by telomerase.", "Apoptosis following detection of a double-stranded DNA break.", "Prevention of rDNA copy number loss."],
  },
  {
    label: '106', points: 2, format: 'multiple', key: 'bde',
    prompt: "The lac operon in bacteria controls lactose metabolism. You produce partial diploid bacterial strains with various mutations in operon genes. lacC- indicates a mutated catabolite activator protein (CAP) site that does not bind CAP while lacC+ indicates a wild-type CAP site. lacIs indicates a superrepressor mutant that does not bind lactose. Which of the following partial diploid genotypes would result in the breakdown of lactose under high lactose and glucose conditions? Select ALL that apply.",
    choices: ["lacC+ lacI- lacO+ lacZ- / lacC+ lacI+ lacO- lacZ+.", "lacC- lacI+ lacO+ lacZ- / lacC- lacI+ lacO+ lacZ+.", "lacC+ lacI+ lacO- lacZ- / lacC- lacIs lacO+ lacZ+.", "lacC- lacIs lacO- lacZ+ / lacC+ lacI- lacO+ lacZ+.", "lacC- lacI- lacO+ lacZ+ / lacC- lacI+ lacO+ lacZ-."],
  },
  {
    label: '107', points: 2, format: 'single', key: 'b',
    prompt: "Suppose that two closely related plant species, each with 36 chromosomes, form a hybrid offspring. However, due to differences in the parents’ pericentromeric DNA, nuclear proteins in the hybrid are unable to correctly form chromocenters, and one of the chromosomes is lost out of the nucleus, resulting in a hybrid with 35 chromosomes. Which of the following events would MOST likely occur as a result of this?",
    choices: ["Autopolyploid formation.", "Allopolyploid formation.", "Allopatric speciation.", "Single chromosome duplication to recover to 36 chromosomes.", "Mechanical isolation."],
  },
  {
    label: '108', points: 2, format: 'single', key: 'c',
    prompt: "A new disease breaks out, plunging the world into a plague. It affects everyone except for a small group of people with an autosomal recessive mutation. This mutation makes them immune to the disease. The prevalence of people with immunity rises over the next decades, until they make up 16% of the surviving population. Assume that one large colony of survivors has such effective defenses that the disease is no longer a threat, and there is no longer a selective preference for the immunity gene (i.e. Hardy-Weinberg equilibrium applies). However, the disease overcomes the current offensives, killing 1/8 of the people with immunity, and 3/4 of those without immunity. Which of the following is CLOSEST in value to the new frequency of the recessive immunity allele in the surviving population?",
    choices: ["15%.", "25%.", "40%.", "55%.", "70%."],
  },
  {
    label: '109', points: 2, format: 'single', key: 'd',
    prompt: "You are studying two genes in yeast cells that are known to make the cell oval shaped (ovl+ represents oval shape while ovl- represents normal shape) and express a brown pigment (bwn+ represents presence of brown pigment while bwn- represents absence of brown pigment). You cross the two strains below through sporulation. When observing the phenotype of the resulting offspring, you notice three distinct phenotypes.\n\n- Strain 1: oval shape and colorless\n\n- Strain 2: normal shape and brown\n\n![2024 semifinal, question 109, exhibit 58-1](/mocks/semifinals/24-58-1.webp)\n\nFigure 109. Observed phenotypes. Based on these results, which of the following is the approximate distance between the two genes?",
    choices: ["7.16 cM.", "9.95 cM.", "14.3 cM.", "23.9 cM.", "32.3 cM."],
  },
  {
    label: '110', points: 2, format: 'single', key: 'd',
    prompt: "A pedigree for an autosomal dominant inherited disease is shown below. Assume that it follows the rules of simple Mendelian genetics. The status of the two children has not yet been determined, but through previous pedigree analysis, it was found that the father has a 1/4 probability of being homozygous dominant for the disease, and 3/4 probability of being heterozygous. What is the probability that the son will have the disease?\n\n![2024 semifinal, question 110, exhibit 59-1](/mocks/semifinals/24-59-1.webp)\n\nFigure 110. Pedigree of an autosomal dominant disease.\n\nSource: Author.",
    choices: ["1/4.", "3/8.", "1/2.", "5/8.", "3/4."],
  },
  {
    label: '111', points: 2, format: 'single', key: 'd',
    prompt: "**Context from question 110**\n\nA pedigree for an autosomal dominant inherited disease is shown below. Assume that it follows the rules of simple Mendelian genetics. The status of the two children has not yet been determined, but through previous pedigree analysis, it was found that the father has a 1/4 probability of being homozygous dominant for the disease, and 3/4 probability of being heterozygous.\n\n![2024 semifinal, question 111, exhibit 59-1](/mocks/semifinals/24-59-1.webp)\n\nFigure 110. Pedigree of an autosomal dominant disease.\n\nSource: Author.\n\n**Question 111**\n\nSuppose now that they find the son DOES have the disease. Using this information, what is the probability that the daughter has the disease as well?",
    choices: ["Between 0 and 0.2.", "Between 0.2 and 0.4.", "Between 0.4 and 0.6.", "Between 0.6 and 0.8.", "Between 0.8 and 1."],
  },
  {
    label: '112', points: 2, format: 'multiple', key: 'ad',
    prompt: "Logistic growth may not always describe the rate of population growth at all populations.\n\nFigure 112 below shows a modified logistic growth rate equation. Select ALL of the following that are TRUE regarding this modified equation.\n\n![2024 semifinal, question 112, exhibit 59-2](/mocks/semifinals/24-59-2.webp)\n\nFigure 112. A modified logistic growth rate equation, where a is a constant and x is population size.\n\nSource: Mathematics Libre Texts.",
    choices: ["This modified equation may describe the Allee effect.", "This modified equation may describe delayed-density dependence.", "Based on this equation, when the population nears carrying capacity, growth rate increases.", "Based on this equation, the rate of population growth may decrease at low populations.", "This equation describes the state where a population will continuously move toward a stable equilibrium following a disturbance."],
  },
  {
    label: '113', points: 2, format: 'multiple', key: 'ab',
    prompt: "Paleolimnology is a scientific sub-discipline closely related to both limnology (the ecology of inland waters) and paleoecology. Paleolimnological studies examine the past conditions of inland waters, especially changes associated with events such as climate change and human impacts. Sediment core samples have revealed the presence of three chironomid insect species, detailed in the table below. These species provide information about the past climatic and ecological conditions of the lakes’ surrounding environments.\n\n![2024 semifinal, question 113, exhibit 60-1](/mocks/semifinals/24-60-1.webp)\n\nFigure 113a. Sediment core sample data for three chironomid insect species. The abundance of individuals from these three species in sediment core layers is presented as a percentage. Note that, in sediment age, 0 represents today, and increasing numbers represent how many years ago from today.\n\n![2024 semifinal, question 113, exhibit 60-2](/mocks/semifinals/24-60-2.webp)\n\nFigure 113b. Abundance of species in a sediment core by thousands of years ago.\n\nSource: Communications Biology. Based on this information, which of the following statements is FALSE? Select ALL that apply.",
    choices: ["Humans have had a significant impact on lake ecosystems starting 13,000 years ago.", "Fluctuations in Species 2 can be explained by the Lotka-Volterra model.", "In the past 2,000 years, the lake’s pH is likely more acidic than it was before.", "The best indicator in terms of temperature change is Species 1.", "The areas where Species 3 lived correlate with human settlement."],
  },
  {
    label: '114', points: 2, format: 'single', key: 'd',
    prompt: "For Questions 114 to 117, use the following diagram and the information provided to answer. Alex is the only survivor of a shipwreck. She finds herself stuck on an uninhabited island. The food web quickly comes to look like this:\n\n![2024 semifinal, question 114, exhibit 61-1](/mocks/semifinals/24-61-1.webp)\n\nFigure 114 to 117. Food web and energy diagram.\n\nSource: Wikipedia.\n\nIn this web:\n\n- Plants produce 200 kg/day of net primary production (NPP).\n- Mice ingest 20 kg/day. Their assimilation efficiency (AE) is 20% and production efficiency (PE) is 10%.\n- Ferret exploitation efficiency (EE) is 50%, AE is 80% and PE is 10%.\n- Alex’s EE is 40%, AE is 80% and PE is 10%.\n\nWhat most likely happened to the flow into the refractory carbon pool in the system in the very short term after Alex’s arrival and why? (Select ONE answer.)",
    choices: ["It increased because the biomass of the mice not eaten by ferrets was directly added to the detritus trophic level.", "It increased because the flow of biomass to the detritus level decreased, causing a decrease in the biomass of detritivores, and an increase in the flow of refractory carbon.", "It decreased because most of the ferret biomass consumed by Alex becomes Alex’s biomass.", "It decreased because much of the ferret biomass consumed by Alex is lost to the system."],
  },
  {
    label: '115', points: 2, format: 'single', key: 'd',
    prompt: "For Questions 114 to 117, use the following diagram and the information provided to answer. Alex is the only survivor of a shipwreck. She finds herself stuck on an uninhabited island. The food web quickly comes to look like this:\n\n![2024 semifinal, question 115, exhibit 61-1](/mocks/semifinals/24-61-1.webp)\n\nFigure 114 to 117. Food web and energy diagram.\n\nSource: Wikipedia.\n\nIn this web:\n\n- Plants produce 200 kg/day of net primary production (NPP).\n- Mice ingest 20 kg/day. Their assimilation efficiency (AE) is 20% and production efficiency (PE) is 10%.\n- Ferret exploitation efficiency (EE) is 50%, AE is 80% and PE is 10%.\n- Alex’s EE is 40%, AE is 80% and PE is 10%.\n\nIgnoring ferret deaths, how much biomass (in grams) is stored in the ferret population each day? (Select ONE answer.)",
    choices: ["32g / day.", "100g / day.", "160g / day.", "16g / day.", "20g / day."],
  },
  {
    label: '116', points: 2, format: 'multiple', key: 'c',
    prompt: "For Questions 114 to 117, use the following diagram and the information provided to answer. Alex is the only survivor of a shipwreck. She finds herself stuck on an uninhabited island. The food web quickly comes to look like this:\n\n![2024 semifinal, question 116, exhibit 61-1](/mocks/semifinals/24-61-1.webp)\n\nFigure 114 to 117. Food web and energy diagram.\n\nSource: Wikipedia.\n\nIn this web:\n\n- Plants produce 200 kg/day of net primary production (NPP).\n- Mice ingest 20 kg/day. Their assimilation efficiency (AE) is 20% and production efficiency (PE) is 10%.\n- Ferret exploitation efficiency (EE) is 50%, AE is 80% and PE is 10%.\n- Alex’s EE is 40%, AE is 80% and PE is 10%.\n\nUsing Figure 114 to 117, suppose Alex gives the ferrets a drug that lets them increase biomass faster on the same amount of food.\n\nWhat system parameter(s) could have changed as a result? (Select ALL that apply.)",
    choices: ["AEF.", "EEF.", "PEF."],
  },
  {
    label: '117', points: 2, format: 'single', key: 'd',
    prompt: "For Questions 114 to 117, use the following diagram and the information provided to answer. Alex is the only survivor of a shipwreck. She finds herself stuck on an uninhabited island. The food web quickly comes to look like this:\n\n![2024 semifinal, question 117, exhibit 61-1](/mocks/semifinals/24-61-1.webp)\n\nFigure 114 to 117. Food web and energy diagram.\n\nSource: Wikipedia.\n\nIn this web:\n\n- Plants produce 200 kg/day of net primary production (NPP).\n- Mice ingest 20 kg/day. Their assimilation efficiency (AE) is 20% and production efficiency (PE) is 10%.\n- Ferret exploitation efficiency (EE) is 50%, AE is 80% and PE is 10%.\n- Alex’s EE is 40%, AE is 80% and PE is 10%.\n\nAlex finds some squash seeds and plants them on a previously vegetation-free lot. She is tired of eating ferrets, so she plans to eat squash exclusively when it is ready. Note that Alex is the only one on the island who will get to eat squash.\n\nWhat parameters will change once Alex plants and begins eating squash? (Select ONE answer.)",
    choices: ["NPP, EEJ, PEJ, AEJ, EEM.", "NPP, EEJ, AEJ, EEM.", "NPP, EEJ, PEJ, AEJ.", "NPP, EEJ, AEJ.", "NPP, EEJ, EEM."],
  },
  {
    label: '118', points: 2, format: 'multiple', key: 'cd',
    prompt: "Which of the following are lophotrochozoans? Select ALL that apply.",
    choices: ["Clams.", "Crayfish.", "Earthworms.", "Rotifera.", "Starfish."],
  },
  {
    label: '119', points: 2, format: 'multiple', key: 'ad',
    prompt: "Which of the following is TRUE regarding plant systematics? Select ALL that apply.",
    choices: ["Plants found in Anthocerophyta are more closely related to Bryophyta than Hepatophyta.", "Microphylls characterize seedless vascular plants.", "Eudicots and monocots are monophyletic angiosperm clades.", "Presence of microsporangia, alternation of generations, and stomata are characteristics found in plants but not charophytes.", "Gymnosperms are characterized by multi-flagellated, motile sperm."],
  },
  {
    label: '120', points: 2, format: 'single', key: 'c',
    prompt: "In the study of phylogenetics, scientists often create character matrices to represent the traits or characters of various species to understand their evolutionary relationships. The character matrix below shows the presence or absence of certain characters for four different plant species. Each character (K1 to K7) is represented by either a 0 or a 1, indicating the absence or presence of that character, respectively. In this matrix, one species is considered an outgroup. The outgroup is used as a reference point for the ingroup, including all other species. The goal is to construct a phylogenetic tree that accurately reflects the ingroup species’ evolutionary pathways and shared characteristics based on the data provided in the matrix. Given this context, which phylogenetic tree among the options provided best represents the evolutionary relationships of the species in the matrix according to the character states documented?\n\n![2024 semifinal, question 120, exhibit 64-1](/mocks/semifinals/24-64-1.webp)\n\nFigure 120. Character matrix and five phylogenetic tree.\n\nSource: Author.",
    choices: ["Phylogenetic Tree A.", "Phylogenetic Tree B.", "Phylogenetic Tree C.", "Phylogenetic Tree D.", "Phylogenetic Tree E."],
  },
  {
    label: '121', points: 1, format: 'true-false', key: 'abc',
    prompt: "Identify whether each of the following statements concerning angiosperms is TRUE or FALSE.",
    choices: ["In most angiosperms, the sporophyte is larger than the gametophyte.", "Failure of the generative cell to divide would prevent double fertilization from occurring.", "Antipodal cells have the same ploidy as synergids.", "Angiosperms are homosporous plants."],
  },
  {
    label: '122', points: 1, format: 'true-false', key: 'abcd',
    prompt: "Identify whether each of the following pairings between probe and technique is TRUE or FALSE.",
    choices: ["Real Time PCR – SYBR green (florescence).", "Indirect immunofluorescence – secondary antibodies.", "Northern blot – radioactive-labeled DNA or RNA probe.", "FISH (Fluorescent in situ Hybridization) – florescent-labeled DNA or RNA probe."],
  },
  {
    label: '123', points: 1, format: 'true-false', key: 'ab',
    prompt: "A common class of anti-diabetic drug are the gliflozins, which inhibit kidney tubule transporters that reabsorb glucose and so are an insulin-independent mechanism of reducing blood glucose. They have also been shown to be somewhat effective in treating hypertension, though the mechanism is not well-established. Which of the following statements are TRUE or FALSE of gliflozins?",
    choices: ["Gliflozins have side effects of reduced endogenous insulin secretion, increasing the risk of diabetic ketoacidosis.", "Gliflozins directly reduce sodium ion reabsorption in the renal tubules.", "Gliflozins effectively decrease blood pressure primarily because the extra excreted glucose acts as an osmotic diuretic.", "Since gliflozins act primarily within the renal tubules, and the JGA is located outside of the renal tubules on the afferent arteriole, gliflozins affect the renal RAAS system primarily via its systemic effects on blood pressure."],
  },
  {
    label: '124', points: 1, format: 'true-false', key: 'bcd',
    prompt: "In the study of phylogenetics, the relationships among species within a family can be depicted using a phylogenetic tree. This particular tree illustrates the connections between various species belonging to the parsley family, also known as Apiaceae. According to the phylogenetic tree of this species, evaluate the following statements as either TRUE or FALSE.\n\n![2024 semifinal, question 124, exhibit 66-1](/mocks/semifinals/24-66-1.webp)\n\nFigure 124. Parsley family phylogenetic tree.\n\nSource: Journal of Plant Diseases and Protection.",
    choices: ["The genus Malabaila is monophyletic.", "The genus Heracleum is monophyletic.", "The genus Trigonosciadium is closely related to the genus Malabaila.", "The genus Malabaila is much similar to Heracleum than Zosima."],
  },
  {
    label: '125', points: 1, format: 'true-false', key: 'd',
    prompt: "The figure below depicts the reactions in glycolysis. Glycolysis can be reversed to some degree in gluconeogenesis. Which of the following are true of enzymatic steps in these two pathways?\n\n![2024 semifinal, question 125, exhibit 67-1](/mocks/semifinals/24-67-1.webp)\n\nFigure 125. Glycolysis pathway.\n\nSource: BYJUS.",
    choices: ["Hexokinase and pyruvate carboxylase, the first irreversible steps in glycolysis and gluconeogenesis, respectively, are reciprocally regulated by fructose 2,6 bisphosphate.", "The reaction that aldolase catalyzes, despite NOT being thermodynamically favorable, proceeds quickly in glycolysis because the next reaction that glyceraldehyde 3-phosphate dehydrogenase catalyzes is very thermodynamically favorable (under standard biochemical conditions).", "Liver cells harboring glucose 6-phosphatase restrict this enzyme to the Golgi apparatus to prevent futile cycles from occurring with hexokinase in the cytosol.", "The action of the enzyme phosphofructokinase is the first irreversible enzymatic step in glycolysis that restricts glucose molecules to glycolysis and not other biochemical pathways."],
  },
  {
    label: 'C1a', format: 'written',
    prompt: "Part C I – Biochemistry (14 points)\n\nQUESTION 1 (7 points)\n\n**1.** [1 point] The E. coli genome is roughly 4.5 million bps. Assuming the maximal polymerization rate of E. coli DNA polymerase III is 1000bp/s, what is the theoretical minimum time in minutes from which a single origin of replication can replicate E. coli’s genome? Show your calculations.\n\n**2.** [2 points] In rich media, E. coli can grow with a replication time of less than 20 minutes, which might seem surprising given your answer to the previous question. Cooper and Helmstetter proposed a model for genome replication (shown below), in which incompletely-replicated genomes can themselves begin replication. In effect, multiple origins of replication are present per cell.\n\n![2024 semifinal, response CI-1, exhibit 68-1](/mocks/semifinals/24-68-1.webp)\n\nFigure I1.2. Model for genome replication.\n\nSource: PLOS. A hypothetical species of bacteria, E. cology, can grow with a minimum replication time of 30 minutes. It can replicate its entire genome, with a single origin of replication, in 60 minutes. We study E. cology growing with a replication time of 30 minutes. At the very beginning of the cell cycle, only the two replisomes initiated from one origin site have replicated substantial amounts of DNA, and the two have proceeded exactly halfway through the genome (the cell’s DNA has not yet separated into two chromosomes). Under the Cooper-Helmstetter model, what is the average number of replication forks (averaged over the time of a cell cycle) that must be present in a given cell? (The middle figure above has 2 replication forks, and the figure on the right has 6.) Ignore processes of the cell cycle other than chromosome replication, and assume all cell cycles are the same. Show your work. (2 pts) Remarkably, in most bacteria like E. coli, replication initiation at forks of the same “order” is very synchronized. For example, the two green origins in the figure from\n\nQuestion 2 initiate replication at the same time. Many hypothesize that this synchronicity is enabled by the cooperative behavior of DnaA: DnaA is synthesized at a constant rate by the growing cell, and when the relative ratio of DnaA and the origins of replication hits a critical value, initiation occurs in all forks.\n\n**3.** [2.5 points] To explore cooperativity, consider a hypothetical scenario where Protein A cooperatively forms activated 14-mer complexes with itself. Now imagine that the concentration of A goes from 10% below KA (the concentration of A at which half of all A is bound in complexes) to 10% above KA. What is the maximal ratio that can be achieved between concentration of activated 14-mer complexes at the higher versus lower concentration? Show your work (Hint: use the Hill equation).\n\n**4.** [1.5 points] Fast-growing bacteria like E. coli need a very high amount of rRNA transcription to meet their protein synthesis demands. An interesting trend emerges regarding the genomic location of rRNAs. Do you expect to find the rRNA-encoding genes nearer to the origin of replication or nearer to the terminus, and why?",
    explanation: "1. Two forks copy 4,500,000 bases at a combined 2,000 bases per second. The minimum is 2,250 seconds or 37.5 minutes.\n\n2. A newborn cell has 1.5 genome equivalents and must add another 1.5 in 30 minutes. Each fork copies one quarter of a genome in that time, so the average is six forks.\n\n3. For maximal cooperativity use a Hill coefficient of 14. The ratio of fractional activations is (1 + 0.9⁻¹⁴)/(1 + 1.1⁻¹⁴) ≈ 4.25. If counting bound molecules with a varying total pool, multiply by 1.1/0.9 to get about 5.20.\n\n4. Origin-proximal genes are copied earlier and can have higher dosage during overlapping rounds, favoring high ribosomal RNA output.",
  },
  {
    label: 'C1b', format: 'written',
    prompt: "QUESTION 2 (7 points) In neuroscience, it is often useful to identify which neurons are excited when a particular stimulus (such as a fearful shock) is presented. An early method is to make excited neurons fluoresce red by linking the tdTomato gene (which codes for a red fluorescent protein) to immediate early genes like cFos, that are transiently expressed after neuronal excitation. Note that, since brains are not transparent, it is necessary to section the brains after and look for red-fluorescing neurons. One recently developed method for addressing these scientific questions is TRAP (targeted recombination in activated populations).\n\n**1.** [1 point] One desired property of methods like TRAP is that neuron excitation only activates fluorescence when a certain non-toxic chemical, like tamoxifen, is transiently applied to the mouse (on the timescale of a few hours). Why is this?\n\n**2.** [1 point] Another desired property is that neuronal excitation induces permanent expression of a particular fluorescent gene. Why is this? TRAP utilizes transgenic mice with the Cre recombinase gene in their neurons. In TRAP, Cre recombinase performs the genetic manipulation described in Figure I2.3 below on the left (Fig A). In particular, it uses CreER, a version of Cre that is inactive unless tamoxifen is supplied.\n\n![2024 semifinal, response CI-2, exhibit 71-1](/mocks/semifinals/24-71-1.webp)\n\nFigure I2.3.\n\nA) Cre recombinase reaction,\n\nB) Symbols for transcription unit.\n\nSource:\n\nA) AddgeneBlog,\n\nB) BYJUS.\n\n**3.** [5 points] Using the information given so far, draw the genetic constructs in transgenic mice of TRAP (hint: gene X in the figure below need not be an actual gene). Use symbols for the start and stop sites of transcription units as in Figure I2.3 above on the right (Fig B). Explain how this construct can a) cause fluorescence in excited neurons, b) do so only when tamoxifen is applied, and c) cause permanent fluorescence.",
    explanation: "1–2. A temporary gate limits labeling to the relevant experience. A lasting mark lets investigators find the same neurons after their transient activity has subsided.\n\n3. In the diagram the activity-dependent component reports which neurons are excited. Tamoxifen gates recombinase activity. Excision of a blocking segment removes a transcriptional stop in the reporter, so the label persists after both initiating signals disappear.",
  },
  {
    label: 'C2', format: 'written',
    prompt: "Part C II - Molecular and Cellular Biology (16 points) The 2019 Nobel Prize in Physiology or Medicine was awarded to the scientists who discovered how HIF-1 (hypoxia-inducible factor-1) allows cells to respond to low-oxygen conditions. Figure IIa shown below depicts how HIF-α(a subunit of HIF-1) is hydroxylated by a prolyl α-hydroxylase enzyme (PHD) in the presence of O₂.\n\n![2024 semifinal, response CII, exhibit 72-1](/mocks/semifinals/24-72-1.webp)\n\nFigure IIa. HIF-α hydroxylation in normoxia conditions.\n\nSource: Wikipedia.\n\n**1.** [2 points] As seen in the diagram above, the proline residues on HIF-α are hydroxylated by PHD in the presence of O₂. Name the primary other protein found in humans that contains hydroxyproline residues, and explain what benefit including hydroxyproline has for this molecule.\n\n**2.** [4 points] In the presence of oxygen, VHL will bind to HIF-α and permit its ubiquitination.\n\na) [1 point] Ubiquitin functions to target proteins to what complex?\n\nb) [2 points] What are the names of the three classes of enzymes that act together to ubiquitinylate a protein (either of 2 common sets of names), and which class contributes the most to specificity for different protein substrates?\n\nc) [1 point] Ubiquitin was originally discovered when it was implicated in the degradation of M-cyclins and S-cyclins in the cell cycle. Their degradation promotes the transition between what two phases of the cell cycle?\n\n**3.** [4 points] Under hypoxic conditions, HIF-α can translocate to the nucleus and bind to DNA to stimulate the expression of target genes.\n\na) [1 point] What structure must be present on HIF-α to allow it to translocate into the nucleus?\n\nb) [3 points] Most transcription factors like HIF-α determine where to bind to DNA based on the top half-region of the base pairs in Figure IIb. What is this region called, and (briefly) why do they preferentially bind here?\n\n![2024 semifinal, response CII, exhibit 73-1](/mocks/semifinals/24-73-1.webp)\n\nFigure IIb. Top half region of base pairs.\n\nSource: EMBO Rep.\n\n**4.** [3 points] HIF-1 alpha contains a critical motif called the “basic helix-loop-helix” motif.\n\na) [2 points] The two helices have two different functions commonly found in transcription factors. What are they?\n\nb) [1 point] What function does the basic residues enable?\n\n**5.** [3 points] One of the target genes HIF-α increases local angiogenesis. Describe TWO distinct ways in which angiogenesis at a tumor site could worsen a patient’s cancer symptoms.",
    explanation: "1. Hydroxyproline helps stabilize collagen’s triple helix.\n\n2. The proteasome degrades appropriately tagged proteins. E1 activates ubiquitin, E2 carries it and E3 recognizes the substrate. Loss of mitotic cyclin activity promotes mitotic exit into G1.\n\n3. A nuclear localization signal enables import. Base pairs expose distinct chemical patterns in the major groove, allowing sequence recognition without separating strands.\n\n4. The helix-loop-helix region supports dimerization and positions the basic DNA-binding region. Positively charged residues interact with the phosphate backbone.\n\n5. New vessels supply oxygen and nutrients for growth. They can also provide routes for tumor cells to enter the circulation.",
  },
  {
    label: 'C3a', format: 'written',
    prompt: "Part C III - Animal Anatomy and Physiology (16 Points)\n\nQUESTION 1 (6 points) Oxygen and nutrients are delivered to the body through the circulatory system, carried in blood pumped by the heart throughout the vasculature. Blood flow, or the volume of blood pumped by the heart in each amount of time is defined as cardiac output (CO). The total uptake of oxygen by peripheral tissues (VO₂) is equal to the difference between the amount of oxygen delivered by the lungs and the amount returned after passing through the tissues. This is described by the following equation: VO₂ = CO (CaO₂ −CvO₂) Where:\n\n- Arterial oxygen content (milliliters / deciliter) = CaO₂\n\n- Venous oxygen content (milliliters / deciliter) = CvO₂\n\n- Arterial and venous blood flow are both represented by cardiac output (CO). Venous oxygen content can be measured by taking a blood sample of deoxygenated venous blood returning to the heart.\n\n**1.** [1 point] At the doctor’s office, Charlie has a heart rate of 80 bpm, and his cardiac output is 6L/min. If Charlie’s ejection fraction is 0.6, what is Charlie’s ESV, in mL? Show your work for full credit.\n\n**2.** [2 points] If VO₂ was decreased (assuming no other physiologic variables changed), what would the result be on CvO₂? Briefly explain your response.\n\n**3.** [3 points] A healthy person moves suddenly to exceedingly high altitudes, where the PO2 of the air dramatically decreases. How do the arteries in his lungs and skeletal muscles respond (i.e. vasoconstriction or vasodilation) when they sense this lower oxygen content, respectively? What is the normal physiological function of these responses?",
    explanation: "1. Stroke volume is 6,000/80 = 75 mL. End-diastolic volume is 75/0.6 = 125 mL. End-systolic volume is 125 − 75 = 50 mL.\n\n2. At fixed flow and arterial content, lower oxygen consumption narrows the arterial–venous difference. Venous oxygen content rises.\n\n3. Low alveolar oxygen constricts local pulmonary arterioles, shifting perfusion toward better ventilated regions. Low tissue oxygen dilates skeletal muscle arterioles to increase delivery.",
  },
  {
    label: 'C3b', format: 'written',
    prompt: "QUESTION 2 (10 points) You are studying the neurons that innervate smooth muscle cells in the small intestine. Before starting, you decide to practice your skills and measure the membrane potential of a solution with a cell only permeable to potassium. You set the intracellular concentration to 35 mM and extracellular concentration to 121 mM of potassium. The Nernst equation under physiological conditions is given below for reference.\n\n![2024 semifinal, response CIII-2, exhibit 75-1](/mocks/semifinals/24-75-1.webp)\n\n**1.** [3 points]\n\na. [1 point] Calculate Vm for potassium. Show your work.\n\nb. [2 points] If the membrane potential of the neuron is held at 25 mV, predict how potassium would move (into the cell, out of the cell, or at equilibrium) and briefly explain your response. You decide to create a simple neuron-muscle setup with a neuron and a small intestine smooth muscle cell under physiological conditions. Under various modified neuron-muscle setups, you stimulate the neuron and measure action potential production in muscles, action potential production in the neuron, ACh level in the synapse, and muscle contraction. You observe 5 distinct conditions (Normal, A to D) under these setups.\n\n![2024 semifinal, response CIII-2, exhibit 76-1](/mocks/semifinals/24-76-1.webp)\n\n**2.** [1 point] One day, you forgot to add an ion to the solution surrounding the neuron-muscle system. The results of neuron stimulation are shown in Condition\n\nA. You add this ion to the solution and find that the results match the normal condition. What ion did you add?\n\n**3.** [4 points] You added various chemicals to your neuron-muscle setup. For each of the following chemicals, name the condition that is observed when administered and briefly explain why.\n\na. [2 points] Tetrodotoxin (sodium channel blocker).\n\nb. [2 points] Curare (nicotinic acetylcholine receptor antagonist).\n\n**4.** [2 points] Suppose you successfully have a neuron-muscle system showing Condition\n\nD. You decide to artificially increase the pressure inside the gut lumen. What Condition do you now observe? Briefly explain your response.",
    explanation: "1. The potassium equilibrium potential is approximately +33 mV from 61.5 log₁₀(121/35). At +25 mV the net driving force on potassium is inward.\n\n2. A is consistent with loss of extracellular calcium. A nerve impulse still arrives but transmitter release fails.\n\n3. Sodium channel block gives B because the neuronal spike is absent. In the simplified receptor model, blockade downstream of transmitter release gives D. Gastrointestinal smooth muscle normally has important muscarinic signaling, so the curare premise needs care.\n\n4. Stretch can evoke a myogenic contraction despite lost synaptic activation. E fits contraction without a recorded muscle action potential.",
  },
  {
    label: 'C4', format: 'written',
    prompt: "Part C IV – Genetics and Evolution (15 Points) You’re studying a mutation in a new species of rodents, Rattus ratatouille. Wild type individuals of R. ratatouille are known for their ability to cook. You have identified a mutant handless that causes improper embryonic development of hands, resulting in an inability to cook, severely damaging their quality of life. You’ve identified handless as a mutation on chromosome 1 that acts in a recessive manner. To test this out, you’ve developed a special balancer chromosome RT1. RT1 causes recessive embryonic lethality and a dominant bald phenotype. You’ve developed a new line of R. ratatouille heterozygous on chromosome 1: h-/RT1.\n\n**1.** [2 points] You decide to cross two h-/RT1 individuals. What is the genotype and phenotype ratio of their offspring? You’re looking for mutations on chromosome 1 in R. ratatouille that will cause defects in cooking ability. To perform this screen, you decide to mutagenize WT males and cross each male to a h-/RT1 female. Your trusty lab partner, Elfredo Languini, provides you with the following strategies. For each strategy, explain whether or not you will reasonably (in <10000 F1 crosses) be able to identify mutants with recessive cooking phenotype (short explanations in 1-2 sentences). You should not need to calculate any values for questions 2-5.\n\n**2.** [2 points] Cross F1 individuals to one another.\n\n**3.** [2 points] Cross F1s individually to WT individuals. For each F1 cross, set up multiple crosses of individual F2 siblings to one another.\n\n**4.** [2 points] Cross phenotypically WT F1s individually to h-/RT1 flies. For each F1 cross, set up multiple crosses of individual bald sibling F2 males and phenotypically handless females to each other.\n\n**5.** [2 points] Cross bald F1s individually to h-/RT1 individuals. For each such F1 cross, set up multiple crosses of individual bald F2 sibling males and females. You’ve isolated mutants unable to cook, and you’ve noticed that they don’t behave in a Mendelian fashion. Specifically, cooking ability isn’t binary, but rather some individuals can cook much better than others. Formally, you give each individual a ranking on a scale from 0 to 8, with individuals rated 8 colloquially known as 3 Michelin Star Chefs, a term invented and popularized by famous food critic Enton Ago. You suppose that this is due to polygenic inheritance, where each additive allele contributes equal increase in cooking ability.\n\n**6.** [1 point] How many genes are involved in this inheritance?\n\n**7.** [4 points] You decide to cross two individuals heterozygous at each locus (both have cooking ability 4). What is the probability that their child becomes a 3 Michelin Star Chef? What is the probability that their child has cooking ability strictly less than 3?",
    explanation: "1. Conceptions segregate 1 handless homozygote to 2 bald heterozygotes to 1 lethal balancer homozygote. Among survivors the ratio is 1 handless to 2 bald.\n\n2–5. Different first-generation offspring rarely share a new paternal allele. A wild-type outcross followed by sibling crosses can reunite two copies. Handless offspring in the fourth strategy lack the new paternal chromosome. In the fifth, bald siblings that share the same new chromosome over the balancer can produce viable homozygotes. Look for families with a segregating defect.\n\n6–7. Four diploid loci provide eight additive copies. For independent assortment the number of contributing alleles is binomial with eight trials and probability ½. All eight occur with probability 1/256. Fewer than three occur with probability (1 + 8 + 28)/256 = 37/256.",
  },
]
