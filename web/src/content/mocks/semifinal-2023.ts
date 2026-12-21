import type { SemifinalEntry } from './semifinals'

export const entries2023: SemifinalEntry[] = [
  {
    label: '1', points: 1, format: 'single', key: 'b',
    prompt: "The GLA domain is an important region of prothrombin that binds to Ca²⁺ on the cell membrane. Which of the following amino acids would you expect to be the most prevalent in the GLA domain of prothrombin? Note: Amino acids are not drawn at physiological pH.",
    choices: ["![2023 semifinal, question 1, choice A](/mocks/semifinals/23-01-11.webp)", "![2023 semifinal, question 1, choice B](/mocks/semifinals/23-01-12.webp)", "![2023 semifinal, question 1, choice C](/mocks/semifinals/23-01-13.webp)", "![2023 semifinal, question 1, choice D](/mocks/semifinals/23-01-14.webp)", "![2023 semifinal, question 1, choice E](/mocks/semifinals/23-01-15.webp)"],
  },
  {
    label: '2', points: 1, format: 'single', key: 'a',
    prompt: "Order the following four regions of the cell in increasing order of pH:\n\nI. Cytosol.\n\nII. Lysosome Lumen.\n\nIII. Mitochondrial Matrix.\n\nIV. Mitochondrial Intermembrane Space.",
    choices: ["II < IV < I < III.", "II < IV < III < I.", "IV < II < I < III.", "IV < II < III < I.", "V < II < IV < I."],
  },
  {
    label: '3', points: 1, format: 'single', key: 'c',
    prompt: "Normally, a G-protein-coupled receptor activates adenylyl cyclase via GTP hydrolysis. When a cell is exposed to a toxin that blocks GTP hydrolysis of this G-protein-coupled receptor, which of the following describes a possible effect?\n\nI. cAMP levels increase.\n\nII. ATP levels remain the same.\n\nIII. Protein Kinase A activity levels increase.\n\nIV. The G-Protein is no longer active.",
    choices: ["I only.", "I and II only.", "I and III only.", "II and III only.", "I, II, and III only."],
  },
  {
    label: '4', points: 1, format: 'single', key: 'b',
    prompt: "Dr. Luo extracts a mixture with the two peptides NICKHARKER and GREYCENSTEVENSEN from her octopus sample, where each capital letter is the one-letter amino acid representation. She then runs half her mixture with the two peptides through a size-exclusion chromatography column and the other half through an anion-exchange chromatography column (the columns are run simultaneously, not in succession). Which peptide will elute first for each column?",
    choices: ["GREYCENSTEVENSEN will elute first for both the size-exclusion column and the anion-exchange column.", "GREYCENSTEVENSEN will elute first for the size-exclusion column and NICKHARKER will elute first for the anion-exchange column.", "NICKHARKER will elute first for the size-exclusion column and GREYCENSTEVENSEN will elute first for the anion-exchange column.", "NICKHARKER will elute first for both the size-exclusion column and the anion-exchange column.", "NICKHARKER will elute first for the size-exclusion column and we can’t tell which will elute first for the anion-exchange column."],
  },
  {
    label: '5', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following amino acids has the strongest fluorescence when exposed to ultraviolet light?",
    choices: ["Asparagine.", "Aspartic acid.", "Lysine.", "Phenylalanine.", "Tryptophan."],
  },
  {
    label: '6', points: 1, format: 'single', key: 'c',
    prompt: "Glycolysis, the tricarboxylic acid cycle, and the electron transport chain are processes that are ubiquitous in many organisms. If a mutation renders DHAP and G3P isomerase inactive, how many net ATP molecules will be produced at the end of glycolysis?",
    choices: ["-2.", "-1.", "0.", "1.", "2."],
  },
  {
    label: '7', points: 1, format: 'single', key: 'b',
    prompt: "The spontaneous alkylation of Guanosine to 7-Methylguanosine is corrected by which of following repair mechanisms? Assume alkylation does not distort the double helix or occur during DNA replication.",
    choices: ["Nucleotide Excision Repair (NER).", "Base Excision Repair (BER).", "Non-Homologous End Joining (NHEJ).", "Mismatch Excision Repair (MER).", "Homologous Recombination."],
  },
  {
    label: '8', points: 1, format: 'single', key: 'e',
    prompt: "The large 60s subunit of the Eukaryotic Ribosome is composed of 3 smaller subunits: 5s, 5.8s, and the 28s subunits. Which of the following are responsible for synthesizing these subunits?",
    choices: ["RNA polymerase I.", "RNA polymerase II.", "RNA polymerase III.", "A and B.", "A and C."],
  },
  {
    label: '9', points: 1, format: 'single', key: 'd',
    prompt: "The carbon fixation reaction in the Calvin-Benson-Bassham Cycle, shown below, is catalyzed by the enzyme RuBisCO. It takes 3 molecules of CO2 to fix a net 1 molecule of 3-phosphoglycerate (3-PGA).\n\n![2023 semifinal, question 9, exhibit 04-1](/mocks/semifinals/23-04-1.webp)\n\nFigure 9. Carbon fixation reaction in the Calvin-Benson-Bassham Cycle.\n\nSource: Reasearchgate.net. In the fixation of a single net 3-carbon sugar phosphate, RuBisCO uses 3 total molecules of ribulose 1,5-bisphosphate to result in how many total molecules of 3-PGA?",
    choices: ["1.", "3.", "5.", "6.", "9."],
  },
  {
    label: '10', points: 1, format: 'single', key: 'c',
    prompt: "During the process of transcriptional termination, RNA polymerase pauses at specific sites. Which of the following describes these pause sites?",
    choices: ["Pause sites may be strings of As in the DNA (i.e., AAAAAAAAA).", "The pause sites require binding to histone-like proteins.", "Pause sites can consist of GC-rich secondary structures in the DNA.", "Pause sites depend on Rho binding.", "None of the above describe pause sites."],
  },
  {
    label: '11', points: 1, format: 'single', key: 'b',
    prompt: "Why are there multiple components in the phospho-relay sensory pathway that leads to phosphorylation of SpoOA and initiation of sporulation in Bacillus subtilis?",
    choices: ["To allow signal amplification.", "To allow multiple opportunities for regulation.", "To allow auto-regulation of each transducer protein.", "To allow simultaneous activation of sporulation and repression of other genes.", "None of the above."],
  },
  {
    label: '12', points: 1, format: 'single', key: 'b',
    prompt: "Considering microbial genome size reduction (bacterial genome minimalism), which of the following is NOT TRUE?",
    choices: ["Pathogens and symbionts have many species-specific genes that are not essential for growth in vitro.", "Bacteria reduce genome size for faster cell replication.", "Symbionts may retain amino acid synthesis pathways that their host lacks.", "Most of the genes are first inactivated and become pseudo-genes before being lost.", "All the above statements are true."],
  },
  {
    label: '13', points: 1, format: 'single', key: 'a',
    prompt: "The Emerson effect describes how photosynthesis is much less efficient without wavelengths of light above 680 nm. This is because:",
    choices: ["The photosystems involved in photosynthesis absorb light at different wavelengths.", "Chlorophyll does not absorb light at wavelengths above 680 nm.", "Orange carotene pigments in the light harvesting complex accumulate energy at 700 nm.", "Light at 700 nm wavelengths is used to oxidize plastoquinone in the electron transport chain.", "Chlorophyll best absorbs light at wavelengths above 680 nm."],
  },
  {
    label: '14', points: 1, format: 'single', key: 'd',
    prompt: "What is the circled structure?\n\n![2023 semifinal, question 14, exhibit 05-1](/mocks/semifinals/23-05-1.webp)\n\nFigure 14. Plant structure.\n\nSource: Researchgate.net.",
    choices: ["Companion Cell.", "Cork Cambium.", "Lenticel.", "Resin Duct.", "Vascular Cambium."],
  },
  {
    label: '15', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following statements about the plant shown below is FALSE?\n\n![2023 semifinal, question 15, exhibit 06-1](/mocks/semifinals/23-06-1.webp)\n\nFigure 15. Plant example.\n\nSource: https://cdn.britannica.com.",
    choices: ["It contains underdeveloped sepals.", "It is more closely related to angiosperms than Ginkgo biloba is.", "It has vessel elements in addition to tracheids.", "It contains archegonia.", "It transfers sperm to ovules by means of pollen."],
  },
  {
    label: '16', points: 1, format: 'single', key: 'e',
    prompt: "Like all organisms, plants face tradeoffs to balance their necessary functions. What regulates the trade-off between transpiration and photosynthesis in leaves?",
    choices: ["The waxy cuticle encasing the leaf to reduce water loss.", "The movement of chloroplasts towards the leaf surface to increase photosynthesis.", "Vascular pathways which bring extra water from the roots to the leaves.", "Accumulation of water in the spongy cells.", "Swelling and deflating of guard cells in the stomata."],
  },
  {
    label: '17', points: 1, format: 'single', key: 'a',
    prompt: "Tree rings, as shown below, are the result of annual wet then dry seasons on the growth rate of trunk cells. Given this, which plant tissue forms these rings?\n\n![2023 semifinal, question 17, exhibit 06-2](/mocks/semifinals/23-06-2.webp)\n\nFigure 17. Tree rings.\n\nSource: Google Images.",
    choices: ["Xylem.", "Phloem.", "Vascular cambium.", "Cork cambium.", "Phellum."],
  },
  {
    label: '18', points: 1, format: 'single', key: 'e',
    prompt: "An Arabidopsis loss-of-function mutant in gene GCS1 results in a sperm that cannot be recognized by the female gamete. This mutant will affect which downstream process, in chronological order?",
    choices: ["Fertilization with polar nuclei; endosperm growth; fertilization with egg.", "Fertilization with polar nuclei; fertilization with egg; endosperm growth.", "Pollination; double fertilization; endosperm growth.", "Fertilization with egg; fertilization with polar nuclei; endosperm growth.", "Double fertilization; endosperm growth."],
  },
  {
    label: '19', points: 1, format: 'single', key: 'b',
    prompt: "The image below is part of a cross section of an orchid root. The arrow is pointing to one of several passage cells in the Casparian strip. Based on this information and any patterns in the placement of passage cells, what is the function of passage cells?\n\n![2023 semifinal, question 19, exhibit 07-1](/mocks/semifinals/23-07-1.webp)\n\nFigure 19. Cross section of orchard root.\n\nSource: https://lima.osu.edu/academics/departments/biology/plant-anatomy/roots.html.",
    choices: ["Optimize energy spent on lignin production as the xylem provides structural support.", "To allow water and ions easy passage into the xylem.", "Provide a direction for lateral root development.", "To provide a route for large macromolecules into the phloem.", "To force all solutes into the apoplastic transport route."],
  },
  {
    label: '20', points: 1, format: 'single', key: 'b',
    prompt: "Many monocotyledons, such as the palm tree, do not form secondary xylem or secondary phloem. Given the image of a monocot stem cross section below, what is the best explanation for not forming these tissues?\n\n![2023 semifinal, question 20, exhibit 08-1](/mocks/semifinals/23-08-1.webp)\n\nFigure 20. Monocot stem cross section.\n\nSource: https://commons.wikimedia.org/wiki/.",
    choices: ["Monocots form more vessels for structural support.", "Monocots cannot form a vascular cambium.", "Vascular bundles near the center of the stem are well-protected.", "Monocots are structured for greater height than width.", "Monocots instead produce collenchyma."],
  },
  {
    label: '21', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following cell types has a different ploidy level from the rest?",
    choices: ["Sporangium.", "Archegonium.", "Gametophyte.", "Spore.", "Antheridium."],
  },
  {
    label: '22', points: 1, format: 'single', key: 'e',
    prompt: "Professor Rei decides to commit some ethically questionable experiments by exposing members of one of his favorite plant genera, Arctostaphylos, to fire. Arctostaphylos is a remarkably diverse genus in the Ericaceae with its center of diversity in California, and many of its species have different adaptations to fire. Some species have burls, which are lignotubers containing dormant meristematic tissue that can resprout after a fire, while others lack burls and depend on the soil seed bank to re-establish populations. Given these two different adaptations, which of the following statements about the two species’ adaptations is TRUE?",
    choices: ["Species with burls are likely to be more genetically diverse because more individuals can survive after a fire, preventing an evolutionary bottleneck.", "Burls contribute to salt tolerance because meristematic tissue can accumulate excess ions.", "Species with burls are more drought resistant because their stems can act as bulbotubers.", "Burls can contribute to genetic diversity by spontaneously emerging from dormancy.", "Species without burls are more likely to have higher heterozygosity because populations are not dominated by clonal colonies."],
  },
  {
    label: '23', points: 1, format: 'single', key: 'c',
    prompt: "A young man is diagnosed with rickets due to a vitamin deficiency. Subsequently, he is prescribed dietary guidelines to address the deficiency. Inclusion of which of the following foods would most help his condition?",
    choices: ["Apples.", "Whole wheat bread.", "Cheese.", "Bananas.", "Onions."],
  },
  {
    label: '24', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following letters corresponds to the primary shared amino acid precursor of hormones dopamine, norepinephrine, and epinephrine?",
    choices: ["E.", "R.", "S.", "T.", "Y."],
  },
  {
    label: '25', points: 1, format: 'single', key: 'd',
    prompt: "Which of the following hormones is released by cells with intercalated discs?",
    choices: ["Angiotensin I.", "Angiotensin II.", "Aldosterone.", "ANP.", "Renin."],
  },
  {
    label: '26', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following is a mesoderm derivative?",
    choices: ["Adrenal cortex.", "Adrenal medulla.", "Liver.", "Eye lens.", "Parathyroid."],
  },
  {
    label: '27', points: 1, format: 'single', key: 'c',
    prompt: "A patient who has suffered a hemorrhage is noticed to have suffered damage of the posterior pituitary gland. Which effect is most likely to be associated with such a condition?",
    choices: ["Amenorrhea.", "Erectile dysfunction.", "Excessive urination and extreme thirst.", "Temperature insensitivity.", "Immunocompromisation."],
  },
  {
    label: '28', points: 1, format: 'single', key: 'b',
    prompt: "Cholecystokinin (CCK) is an important hormone involved in regulating digestion. Which of the following statements is FALSE regarding CCK?",
    choices: ["CCK is secreted by the duodenum.", "CCK induces the pancreas to secrete bicarbonate.", "CCK induces the release of bile from the gallbladder.", "CCK causes the sphincter of Oddi to relax.", "High levels of CCK inhibits stomach motility."],
  },
  {
    label: '29', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following structures/systems is NOT part of the human innate immune system?",
    choices: ["Toll-like Receptors.", "Complement System.", "Skin and mucous membranes.", "Interferons.", "Plasma cells."],
  },
  {
    label: '30', points: 1, format: 'single', key: 'd',
    prompt: "Order the following regions of the kidney by the movement of filtrate: i. Minor Calyx. ii. Renal Pelvis. iii. Ascending Loop of Henle. iv. Descending Loop of Henle. v. Distal Straight Tubule.",
    choices: ["i, ii, iii, iv, v.", "ii, i, v, iv, iii.", "iii, v, iv, ii, i.", "iv, iii, v, i, ii.", "ii, v, iii, i, iv."],
  },
  {
    label: '31', points: 1, format: 'single', key: 'c',
    prompt: "Joshipoo was looking through his histology microscope slides to look for something yummy. He goes to share his favorite slide (most appetizing) with his best friend Kev. Kev looks at the slide and makes the following 5 comments. Which of Kev’s comments are TRUE?\n\n![2023 semifinal, question 31, exhibit 11-1](/mocks/semifinals/23-11-1.webp)\n\nFigure 31. Joshipoo’s favorite slide.\n\nSource: www.wardsci.com",
    choices: ["Wow, that looks like it could have come from a sea urchin!", "I can see the cells of my favorite organ here!", "The white space in the middle is the blastocoel!", "The white space in the middle is the lumen!", "Those cells on the outside look very epithelial!"],
  },
  {
    label: '32', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following matches of a structure to a type of epithelial tissue it contains is INCORRECT?",
    choices: ["Bladder - Transitional Epithelium.", "Bronchi - Pseudostratified Columnar Epithelium.", "Lymphatic Vessel - Simple Squamous Epithelium.", "Kidney - Simple Cuboidal Epithelium.", "Pericardium - Stratified Squamous Epithelium."],
  },
  {
    label: '33', points: 1, format: 'single', key: 'e',
    prompt: "A researcher is studying neuron damage using in-vitro two-neuron system, where Neuron A synapses directly onto the cell body of Neuron B and is induced to release neurotransmitters, which then activate Neuron B that has been injured in some way. Neuron B is observed via Na+ and K+ imaging to generate no action potential. Which of the following is a likely site of injury for Neuron B? I: Myelin sheath II: Tip of axon in Neuron B (farthest from cell body) III: Dendrites IV: Axosomatic synapse V: Axon Hillock",
    choices: ["I, II, and III", "I, IV, and V", "II, IV, and V", "III, IV, and V.", "IV and V"],
  },
  {
    label: '34', points: 1, format: 'single', key: 'a',
    prompt: "Hormones act on cells via two major pathways: they can either bind to cell-surface receptors to trigger cascade signals, or directly activate cells by passing through the cell membrane and binding to an intracellular receptor. Which one of the following hormones can enter cells through plasma membrane?",
    choices: ["Glucocortisol.", "Growth hormone.", "Calcitonin.", "Melatonin (N-acetyl-5-methoxy tryptamine).", "Oxytocin."],
  },
  {
    label: '35', points: 1, format: 'single', key: 'c',
    prompt: "In human kidneys, which of the following contributes the most to the countercurrent multiplier system in the collecting duct?",
    choices: ["Divalent cations.", "Albumin.", "Urea.", "Na⁺.", "Cl⁻."],
  },
  {
    label: '36', points: 1, format: 'single', key: 'c',
    prompt: "Red-winged blackbird males help defend their neighbor’s nests. To understand why, Dr. Bee simulated nest attacks by placing stuffed crows around the nests and then observing the behavior of unrelated neighboring males. She then simulated “defections”, where the males didn’t help defend their neighbor’s nests. To do this, Dr. Bee captured the neighbor but played a recording of the captured male’s song from his territory to make it seem like he was still there but didn’t help. She observes that males whose neighbors “defected” reduced their levels of nest defense for those neighbors compared to controls. This evidence best suggests what type of animal behavior?",
    choices: ["Kin selection.", "Sexual Selection.", "Reciprocal Altruism.", "Classical Conditioning.", "Fixed Action Pattern."],
  },
  {
    label: '37', points: 1, format: 'single', key: 'c',
    prompt: "Rachel, a European worker honeybee (Apis mellifera) heads out of her hive to gather some nectar from a nearby flower patch. Suddenly, out of the corner of her eye she notices that an asian giant hornet (Vespa mandarinia) is attacking her hive! She notices that the hornet’s next three targets are: her mother Queen Eve, her worker sister Justine, and her drone brother Victor. If Rachel flies over to the hive and distracts the hornet, she could buy her relatives extra time to escape, but she is certain to die from the sacrifice. If Rachel does nothing though, Eve, Justine, and Victor are guaranteed to die. What is the minimum increase in survival likelihood for Eve, Justine, and Victor that would make Rachel’s sacrifice evolutionarily favorable?",
    choices: ["21%.", "49%.", "67%.", "83%.", "95%."],
  },
  {
    label: '38', points: 1, format: 'single', key: 'a',
    prompt: "The North American Cowbird lays its eggs in the nests of other species. Upon hatching, the cowbird nestling will be noisier and more energetic than the other nestlings, which causes the foster parent to forage more rapidly to meet its demands. Which of the following processes is the cowbird taking?",
    choices: ["Fixed Action Pattern.", "Imprinting.", "Sensitization.", "Habituation.", "Classical Conditioning."],
  },
  {
    label: '39', points: 1, format: 'single', key: 'd',
    prompt: "Oh no! A cheetah has stumbled upon three of a gazelle’s children. The gazelle can try to distract the cheetah, giving itself a 30% chance of survival and each of its children an independent probability c of survival. Otherwise, without the distraction, its children each have an independent probability of survival of 10%, but the gazelle will be safe. Assuming that the gazelle is maximizing its reproductive success inclusive of kin selection, what is the minimum probability c that would lead to the gazelle choosing to distract the cheetah?",
    choices: ["0.27.", "0.37.", "0.47.", "0.57.", "0.67."],
  },
  {
    label: '40', points: 1, format: 'single', key: 'c',
    prompt: "Ricky found a bunch of interesting plants growing in his backyard that had a wide variety of heights. Ricky recently learned about polygenic traits and additive genetics in his biology class, so he wanted to test these theories out. First, Ricky crossed the tallest plant in his garden, which was 20 inches tall, with the shortest plant, which was 8 inches tall. All the F1 offspring from this cross were 14 inches tall. Ricky then crossed two F1 plants, and the F2 generation had the distribution of heights shown below. How many genes are responsible for determining the height of Ricky’s plants?\n\n![2023 semifinal, question 40, exhibit 14-1](/mocks/semifinals/23-14-1.webp)\n\nTable 40. F2 generation height distribution.",
    choices: ["1.", "2.", "3.", "4.", "5."],
  },
  {
    label: '41', points: 1, format: 'single', key: 'e',
    prompt: "In which of the following circumstances could the Hardy-Weinberg equilibrium be properly used as an appropriate null model? (Note: some gene names are hypothetical)",
    choices: ["The occurrence of a twisting phenotype controlled by the gene crk2 in C. elegans, a roundworm where hermaphroditic individuals can mate with self or males.", "The frequency of an antibiotic resistance gene kanR in E. coli without drug selection", "The diversity in various plumage colorations in Paradisaea decora, the Goldie’s bird-of-paradise.", "The blood types of residents of the Caribbean island Aruba", "The Hardy-Weinberg equilibrium cannot be used as a null model for any of the above."],
  },
  {
    label: '42', points: 1, format: 'single', key: 'c',
    prompt: "You have just found a new population of iguanas on a remote island that are in Hardy-Weinberg Equilibrium. These iguanas have a special gene that completely controls skin color, such that the dominant phenotypic trait is gray skin and the recessive phenotypic trait is green skin. There are initially 2400 iguanas, 1536 of which have gray skin and the rest of which have green skin. Assuming that the population stays in Hardy-Weinberg equilibrium, how many iguanas are expected to be heterozygous for the skin color gene when the population reaches 5000 iguanas?",
    choices: ["1800.", "2072.", "2400.", "2600.", "3072."],
  },
  {
    label: '43', points: 1, format: 'single', key: 'c',
    prompt: "The gene JLAM encodes a tumor suppressor gene in octopuses. Octopuses with mutations in JLAM have an increased susceptibility to cancer. Specifically, individuals with mutations in both alleles have a 92% chance of developing cancer whereas heterozygotes have a 60% chance of developing cancer. The typical octopus only has a 8% chance of developing cancer. Two octopuses who are heterozygous for this mutation have a child named Juddles. Juddles does not develop cancer. What is the probability that Juddles is heterozygous for this mutation?",
    choices: ["¼.", "3/8.", "4/9.", "½.", "2/3."],
  },
  {
    label: '44', points: 1, format: 'single', key: 'c',
    prompt: "Relative fitness is a metric that evolutionary biologists use to mathematically represent the fitness of various genotypes in a population. A genotype with a greater relative fitness will have a higher proportion of viable offspring in the next generation. You are studying 5 different genes that have two alleles. Based on the relative fitness numbers, which of the following genes exhibits balancing selection?",
    choices: ["AA: 1, Aa: 1, aa: 0.8.", "AA: 1, Aa: 0.8, aa: 0.8.", "AA: 1, Aa: 1.2, aa: 0.8.", "AA: 1, Aa: 0.8, aa: 1.2.", "AA: 1, Aa: 0.9, aa: 0.8."],
  },
  {
    label: '45', points: 1, format: 'single', key: 'b',
    prompt: "Usaboria is an island with a large indigenous population that is unfortunately plagued by the infectious disease Malarrya! 20% of the island’s inhabitants will die before reproductive age due to Malarrya. Luckily, a new recessive allele q emerges in the population that results in complete immunity from Malarrya in heterozygotes but complete infant mortality in homozygotes with the allele. At which of the following allele frequencies will the population be in equilibrium, that is, the allele frequencies do not change across generations (assuming no noise)?",
    choices: ["q=1/7, p=6/7.", "q=1/6, p=5/6.", "q=1/5, p=4/5.", "q=¼, p=3/4.", "q=2/5, p=3/5."],
  },
  {
    label: '46', points: 1, format: 'single', key: 'd',
    prompt: "Recently, Dr. Lam discovered a new autosomal recessive gene, S/s, that he believes is responsible for a disease dubbed Sellout Syndrome. The prevalence of the s allele in the American population is 0.08. Dr. Lam suffers from Sellout Syndrome. He marries an American woman who does not have Sellout Syndrome. However, she may be a carrier. Dr. Lam and his wife have two kids, neither of which have Sellout Syndrome. Which of the following is closest to the probability that his wife is a carrier for Sellout Syndrome?",
    choices: ["1%.", "2%.", "3%.", "4%.", "5%."],
  },
  {
    label: '47', points: 1, format: 'single', key: 'd',
    prompt: "Helen has discovered a new strain of Drosophila that differs from the laboratory strain of Drosophila melanogaster by a 15kb insertion from an unknown source into Chromosome 2. In this 15kb region, only one likely potential gene has been identified. However, Helen has noticed phenotypic distinctions X, Y, and Z in all organisms between the new strain of Drosophila and the laboratory strain. Which of the following mechanisms could possibly explain the differences?",
    choices: ["Alternative RNA splicing of the insertion results in separate protein products which individually cause phenotypes X, Y, and Z.", "The insertion results in the formation of miRNA, which cause off-target effects throughout the organism.", "Proteins in pathways responsible for phenotypes X, Y, and Z are epistatic to a protein product of the insertion.", "(A) and (B) only.", "All the above."],
  },
  {
    label: '48', points: 1, format: 'single', key: 'a',
    prompt: "A diploid organism has cells with 12 chromatids at the metaphase stage in mitosis. During spermatogenesis, the cell undergoes a nondisjunction event during Meiosis\n\nI. How many chromosomes are in each gamete at the end of Meiosis II?",
    choices: ["4 or 2.", "5 or 7.", "11 or 13.", "3.", "12."],
  },
  {
    label: '49', points: 1, format: 'single', key: 'c',
    prompt: "In squirrels, tail stripes are controlled by the gene Stripey (S). A female with two mutant alleles of the gene (s/s) has no tail stripe. She is mated with a true-breeding male with a tail stripe (S/S). All their offspring have striped tails. A different true-breeding female, with a tail stripe (S/S) is mated with a male that has no tail stripe (s/s). All the resulting offspring have tails with no stripe. How can you explain this pattern of inheritance?",
    choices: ["Incomplete dominance.", "Incomplete penetrance.", "Epigenetic imprinting.", "Maternal effect.", "Complementation."],
  },
  {
    label: '50', points: 1, format: 'single', key: 'a',
    prompt: "![2023 semifinal, question 50, exhibit 17-1](/mocks/semifinals/23-17-1.webp)\n\nFigure 50. Pedigree.\n\nSource: Author What type of inheritance most likely explains the following pedigree?",
    choices: ["Mitochondrial disorder.", "X-linked dominant.", "autosomal dominant.", "X-linked recessive.", "Hemizygous translocation."],
  },
  {
    label: '51', points: 1, format: 'single', key: 'b',
    prompt: "If you have a bacterial strain that produces a nonfunctional sigma factor, which step of transcription would you expect to be affected?",
    choices: ["These bacteria will be unable to assemble RNA polymerase onto the DNA strand.", "These bacteria will be unable to identify and bind to the factor's promoter(s) to initiate transcription.", "The RNA polymerase will be unable to convert from a closed complex to an open complex.", "These bacteria will be unable to elongate the growing mRNA chain once initiation has been achieved.", "These bacteria will be unable to release the NusA protein from the core RNA polymerase."],
  },
  {
    label: '52', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following species is/are correctly matched to the type of mimicry it displays?",
    choices: ["Secale cereale (Rye) – Browerian.", "Syrphidae (Syrphids) – Müllerian.", "Hordeum vulgare (Barley) – Vavilovian.", "Vespula (Yellowjackets) – Batesian.", "Micrurus (New World coral snakes) – Mertensian."],
  },
  {
    label: '53', points: 1, format: 'single', key: 'c',
    prompt: "You find a new ant species that has workers that have brightly-colored abdomens but queens and males that have inconspicuously-colored abdomens. What is the most likely reason for this trait to have evolved?",
    choices: ["Sexual selection.", "Signaling in the nest.", "Aposematic coloration.", "Batesian mimicry (ants mimicking a local peacock spider).", "Light absorption for symbiotic bacteria."],
  },
  {
    label: '54', points: 1, format: 'single', key: 'd',
    prompt: "Which of these traits is likely to have evolved through genetic drift?",
    choices: ["Body color in birds of paradise.", "Body color in polar bears.", "Body color in jungle frogs.", "Body color in cave fish.", "Body color in humans."],
  },
  {
    label: '55', points: 1, format: 'single', key: 'd',
    prompt: "Coady is an amateur ornithologist who one day finds a genie in a lamp. Coady wishes that he could always tell the difference between a male and female birds to aid in his bird-watching hobby, which the genie grants. Excited, Coady goes bird-watching the next day and sees a colony of birds. He notices that in this colony of birds, the female birds are a bright orange, white, and iridescent blue. The male birds, on the other hand, are a dull brown and white. Which of the following most likely describes this species?",
    choices: ["The species is monogamous, and the young are independent and so do not require paternal attention after birth.", "The species is polygynous, and decoration in female members attracts as many mates as possible.", "The species is polygynous, and decoration in female members convinces males to care for the young after birth.", "The species is polyandrous, and decoration in female members attracts as many mates as possible.", "The species is polyandrous, and males have better reproductive success rate."],
  },
  {
    label: '56', points: 1, format: 'single', key: 'b',
    prompt: "You are studying the habitats of Tamias chipmunk and have found two species, T. quadrivittatus and T. doralis on three different mountains, as shown in the image below.\n\n![2023 semifinal, question 56, exhibit 19-1](/mocks/semifinals/23-19-1.webp)\n\nFigure 56.\n\nSource: Author What is the best explanation for this distribution of chipmunks?",
    choices: ["T. doralis is not as good at living at high altitudes as T. quadrivittatus.", "Competition restricts the range in which the chipmunks live.", "T. quadrivittatus is not evolved to survive at lower altitudes.", "The food source that sustains T. doralis populations is found in much greater quantities at lower altitudes.", "T. doralis carries a disease that kills T. quadrivittatus."],
  },
  {
    label: '57', points: 1, format: 'single', key: 'b',
    prompt: "Intertidal zone animals face many challenges. Most primary consumers, such as mussels, are sessile filter-feeders. They must stay hydrated during low tide and also must defend themselves against predators during high tide. Predators are physiologically limited by cold temperatures. As water temperatures rise globally, which of the following would happen to mussels?",
    choices: ["They will flourish since the intertidal zone will grow.", "They will perish since their range will shrink due to predation increase.", "They will flourish since their predators will have a smaller niche.", "They will perish since they can only tolerate so much desiccation.", "They will remain the same since they are under the same pressures as their predators."],
  },
  {
    label: '58', points: 1, format: 'single', key: 'c',
    prompt: "Chef Larry is frying an egg without oil. Larry wants to learn more about eggs, especially among mammals. Which of the following mammalian orders produce eggs?",
    choices: ["Perissodactyla.", "Artiodactyla.", "Monotremata.", "Lagomorpha.", "Pholidota."],
  },
  {
    label: '59', points: 1, format: 'single', key: 'a',
    prompt: "Oh my! Larry is back from his dive and seems to have brought ANOTHER mysterious organism! You dissect it and you find what you think could be protonephridia. Based on this information, which of the following phyla could it be part of?",
    choices: ["Platyhelminthes.", "Arthropoda.", "Cnidaria.", "Ctenophora.", "Porifera."],
  },
  {
    label: '60', points: 1, format: 'single', key: 'e',
    prompt: "Which of these taxa is triploblastic?",
    choices: ["Anthozoa.", "Demospongiae.", "Hydrozoa.", "Ctenophora.", "None."],
  },
  {
    label: '61', points: 2, format: 'multiple', key: 'ad',
    prompt: "A five-carbon molecule carbons labeled a to e is shown below. Which of the following is CORRECT about the labeled carbons as it relates to nucleic acids? SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 61, exhibit 20-1](/mocks/semifinals/23-20-1.webp)\n\nFigure 61. 5-carbon molecule.\n\nSource: Author.",
    choices: ["Carbons a and d are joined together by a phosphate group to form a ring structure in cAMP.", "Carbon b is where the nitrogenous base is attached.", "Carbon c is an anomeric carbon whose anomerism determines whether the resulting nucleotide exhibits Watson-Crick or Hoogsteen base pairing.", "Carbon d is where the phosphodiester bond is formed.", "The presence of a hydroxyl group on Carbon e makes the nucleic acid more resistant to degradation than a molecule with a hydrogen atom."],
  },
  {
    label: '62', points: 2, format: 'multiple', key: 'ac',
    prompt: "Which of the following statements is TRUE about cell division? SELECT ALL THAT APPLY.",
    choices: ["The nucleoli disappear during prophase.", "By the end of metaphase, not all the microtubules for each spindle are attached a chromosome.", "Anaphase is the shortest stage of mitosis.", "During anaphase, the kinetochore microtubules depolymerize from the kinetochore end.", "The contractile ring formed during cytokinesis is made of keratin."],
  },
  {
    label: '63', points: 2, format: 'multiple', key: 'abde',
    prompt: "Ribosome profiling, or Ribo-seq, is a next-generation sequencing technology that provides measures of ribosome occupancy along all mRNA transcripts within a cell (Figure A). Suppose you are a researcher interested in investigating how translation of the RBAYES gene is affected in tumor states. You conduct ribosome profiling on two cell lines: one control cell line (Figure B) and one tumor cell line (Figure C). In addition, you accidentally conduct ribosome profiling once incorrectly (Figure D). Which of the following statements are true about your experiments? SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 63, exhibit 21-1](/mocks/semifinals/23-21-1.webp)\n\nFigure 63. (A) Cycloheximide is often used to arrest translation, and RNAse I is used to digest unprotected mRNA fragments. (B) Control coverage plot showing the ribosome occupancy along gene RBAYES conducted on a normal cell. (C) Coverage plot along gene RBAYES in a tumor cell. (D) Coverage plot from an incorrectly conducted Ribo-seq experiment.",
    choices: ["In Diagram D, RNAse I was not added.", "Tumor cells exhibit reduced canonical start site usage on the RBAYES transcript.", "RBAYES does not have a 5’ UTR.", "Tumor cells exhibit increased stop codon readthrough on the RBAYES transcript.", "The stop codon is located at nucleotide position 450."],
  },
  {
    label: '64', points: 2, format: 'multiple', key: 'ab',
    prompt: "Julianne is performing a DNA gel electrophoresis. She places her DNA samples into the wells, and starts the machine, and then goes out to eat lunch. When she returns, she stops the experiment and dyes her samples using ethidium bromide. To her dismay, she does not see any bands anywhere on the gel. Which of the following mistakes could she have made? SELECT ALL THAT APPLY.",
    choices: ["She ran the gel for too long.", "She flipped the order of the electrodes.", "She forgot to add the loading dye.", "She should have used a dye other than ethidium bromide to visualize her samples.", "She forgot to add a reducing agent like beta-mercaptoethanol."],
  },
  {
    label: '65', points: 2, format: 'single', key: 'b',
    prompt: "Instead of gel electrophoresis, Julianne decides to try her luck with proteins. She performs a Western blot assay with a series of protein samples. First, she loads her samples onto two SDS-PAGE gels, and runs them. After returning from lunch, she takes one gel, and images it with Coomassie Blue, and protein dye. Excitedly, she sees the expected bands on this gel! She takes the other gel and transfers it to a PVDF membrane. Finally, she used milk to block her membrane, then added primary and secondary antibodies in that order to her sample. Finally, she visualized her samples using a colorimetric assay. To her dismay, she sees no bands on Western blot. Which of the following mistakes could she have made?",
    choices: ["She flipped the order of electrodes on the SDS-PAGE.", "She flipped the order of the electrodes on the transfer step to the PVDF membrane.", "She did not do the blocking step for a long enough time.", "She used monoclonal antibodies instead of polyclonal antibodies.", "She added the antibodies in the wrong order (secondary should be added before primary)."],
  },
  {
    label: '66', points: 2, format: 'single', key: 'd',
    prompt: "A specific transcription factor is not able to bind to the binding site of gene Y due to a histone modification. Which of the following histone modifying enzymes to the area of gene Y can be responsible for this type of modification?",
    choices: ["Histone methyl transferase.", "Histone deacetylase.", "Histone demethylase.", "A and B.", "B and C."],
  },
  {
    label: '67', points: 2, format: 'multiple', key: 'ac',
    prompt: "A riboswitch is a section of an mRNA that binds to a molecule. The binding of the molecule to the riboswitch alters the structure of the mRNA, thereby changing the production of proteins translated from the mRNA. Riboswitches contain two domains: the aptamer domain and the effector domain. Which of the following are functions in which these two domains may participate? SELECT ALL THAT APPLY.",
    choices: ["The aptamer domain can sense a stimulus such as heat or temperature.", "The effector domain can detect ligands through a ligand binding site in a pocket of the RNA.", "The effector domain is responsible for the response to the stimulus detected by the aptamer domain.", "The aptamer domain controls expression of adjacent target genes.", "All the above are functions of these two domains in riboswitches.."],
  },
  {
    label: '68', points: 2, format: 'multiple', key: 'ab',
    prompt: "A researcher has identified a new tumor cell that carries a mutation in the C-terminus region of a histone deacetylase HDAC10, which is cytoplasmically localized. RNA-seq has identified three genes that are significantly overexpressed. Which of the following are likely to be one of these genes? SELECT ALL THAT APPLY.",
    choices: ["Alpha-tubulin, a cytoskeletal protein.", "HDAC6, a cytoplasmically localized histone deacetylase.", "HDAC1, a nuclearly localized histone deacetylase.", "Nup98, a protein required for nuclear pore assembly.", "ATP5C1, coding for the γ (gamma) subunit of ATP synthase."],
  },
  {
    label: '69', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Questions 69 and 70. You are studying the regulation of the gene Bog14 in a human cell line, and you have identified a mutant strain that contains a mutation in a gene related to RNA regulation. As shown in the table below, this mutant expresses Bog14 regularly under normal conditions, but responds differently to the addition of various molecules of RNA. Which of the following statements are plausible for Question 69 and Question 70? SELECT ALL THAT APPLY for each question. NOTE: ignore any cell-wide non-specific effects or compensation pathways for the proposed mutations. Assume mutations are detrimental to the function of the gene. Questions 69 and 70 should be considered independently of each other.\n\n![2023 semifinal, question 69, exhibit 23-1](/mocks/semifinals/23-23-1.webp)\n\nTable 69 and 70. Expression of Bog14 mutant.\n\n**Question 69 — Molecule I**",
    choices: ["If Molecule I is an siRNA, the mutation could be in Drosha.", "If Molecule I is an siRNA, the mutation could be in Dicer.", "If Molecule I is an siRNA, the mutation could be in Argonaute.", "If Molecule I is an siRNA, the mutation could be in RISC.", "If Molecule I is an siRNA, the mutation could be in RNA Polymerase III."],
  },
  {
    label: '70', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Questions 69 and 70. You are studying the regulation of the gene Bog14 in a human cell line, and you have identified a mutant strain that contains a mutation in a gene related to RNA regulation. As shown in the table below, this mutant expresses Bog14 regularly under normal conditions, but responds differently to the addition of various molecules of RNA. Which of the following statements are plausible for Question 69 and Question 70? SELECT ALL THAT APPLY for each question. NOTE: ignore any cell-wide non-specific effects or compensation pathways for the proposed mutations. Assume mutations are detrimental to the function of the gene. Questions 69 and 70 should be considered independently of each other.\n\n![2023 semifinal, question 70, exhibit 23-1](/mocks/semifinals/23-23-1.webp)\n\nTable 69 and 70. Expression of Bog14 mutant.\n\n**Question 70 — Molecule II**",
    choices: ["If Molecule II is an mRNA of Bog14, the mutation could be in Drosha.", "If Molecule II is an mRNA of Bog14, the mutation could be in Dicer.", "If Molecule II is an mRNA of Bog14, the mutation could be in Argonaute.", "If Molecule II is an mRNA of Bog14, the mutation could be in RISC.", "If Molecule II is an mRNA of Bog14, the mutation could be in RNA Polymerase III."],
  },
  {
    label: '71', points: 2, format: 'single', key: 'b',
    prompt: "Glutathione (shown below) is an important antioxidant in many cells. It is known that glutathione is resistant to degradation by many proteases. Which of the following BEST explains why?\n\n![2023 semifinal, question 71, exhibit 24-1](/mocks/semifinals/23-24-1.webp)\n\nFigure 71. Glutathione.\n\nSource: https://www.epic4healthblog.com.",
    choices: ["The free thiol group inhibits the action of proteases.", "The bond between glutamate and cysteine is not a traditional peptide bond.", "The bond between cysteine and glycine is not a traditional peptide bond.", "Glutathione is not a polypeptide, and thus cannot be degraded by proteases.", "None of the above."],
  },
  {
    label: '72', points: 2, format: 'multiple', key: 'ac',
    prompt: "Derek is hiking in the dense redwood forests of northern California and comes across a specimen of Corallorhiza mertensiana. Several characteristics allow him to immediately identify it as a saprophytic orchid species. Which of the following features would you expect to see in saprophytic plants? SELECT ALL THAT APPLY.",
    choices: ["Increased proportion of pseudogenes and gene deletions in the plastid genome.", "Reduced or cryptic flowers lacking either androecia or gynoecia.", "Reduced root system infected by symbiotic soil fungi.", "Higher PSII to PSI ratio to compensate for a reduction in exposure to red wavelengths.", "Tubular flowers produce yellow, blue, or ultraviolet pigments in accordance to a bee/wasp pollination syndrome."],
  },
  {
    label: '73', points: 2, format: 'multiple', key: 'acd',
    prompt: "Which of the following statements are TRUE about cavitation in xylem tissue?",
    choices: ["Cavitation can be caused by changes in gas solubility with changes in temperature and freezing.", "Cavitation can be caused by changes in gas solubility with changes in pressure.", "Cavitation can be caused by air-seeding through gases being pulled through xylem walls.", "Perforation plates limit the spread of cavitation through xylem tissue.", "Cavitation can be caused by cells along the xylem that actively absorb gas bubbles."],
  },
  {
    label: '74', points: 2, format: 'multiple', key: 'abe',
    prompt: "![2023 semifinal, question 74, exhibit 25-1](/mocks/semifinals/23-25-1.webp)\n\nBooniel is studying the process behind sucrose uptake in plants. Specifically, he performs an experiment where he measures the rate of sucrose uptake as a function of the external sucrose concentration. His data is shown above. Which of the following statements provides a possible reason for why the data deviates from the line predicted by the Michaelis-Menten equation? SELECT ALL THAT APPLY.",
    choices: ["The transporter is allosterically activated by sucrose.", "There is a second transporter with higher affinity for sucrose.", "There is a second transporter with lower affinity for sucrose.", "The transporter is slower than diffusion above 10 mM..", "The gene for the sucrose transporter is expressed more after 10 mM"],
  },
  {
    label: '75', points: 2, format: 'multiple', key: 'ce',
    prompt: "Ludson Jam forgoes a career in computer science to become a commercial orchid farmer. To clone her award-winning Sobralia cultivar, she isolates meristematic tissue from the mother plant and induces it to form a callus in vitro. She then varies the proportions of certain plant hormones to produce fully formed clonal plantlets. Which of the following statements correctly describes the effect of various plant hormones on an undifferentiated callus? SELECT ALL THAT APPLY.",
    choices: ["If Ludson transfers her meristematic tissue to a medium containing neither auxins or cytokinins, a callus will form.", "Increasing the proportion of indole-3-acetic acid (IAA) would induce the formation of shoots.", "A very high concentration of auxins would repress shoot differentiation.", "Adding ethylene to the calli would induce the triple response in her cultures.", "If Ludson forgot to add zeatin to her medium, no shoot differentiation could occur."],
  },
  {
    label: '76', points: 2, format: 'single', key: 'd',
    prompt: "Nicholas is growing plants in a greenhouse with windowpanes that filter out blue light. What would you most expect him to observe?",
    choices: ["Hypocotyl elongation would not be initiated.", "Plants would become long and spindly with smaller leaves.", "Short day plants would be able to flower even when the day is longer than their critical period.", "Sunflowers would not be able to rotate toward the sun.", "Stomatal aperture during the day would increase due to lowered potassium concentration in guard cells."],
  },
  {
    label: '77', points: 2, format: 'multiple', key: 'ade',
    prompt: "A solution of phloroglucinol in hydrochloric acid is colorless but develops a brilliant red color in the presence of lignin. Select ALL the following which would be stained red by phloroglucinol.",
    choices: ["Pear fruit flesh.", "Potato flesh.", "Celery strings.", "Arabidopsis Casparian strip.", "Pine xylem."],
  },
  {
    label: '78', points: 2, format: 'multiple', key: 'c',
    prompt: "When a mature, sun-loving Arabidopsis plant becomes shaded by other plant leaves, which of the following responses does it undergo? SELECT ALL THAT APPLY.",
    choices: ["Accumulation of anthocyanin pigments to absorb alternate wavelengths of light for photosynthesis.", "Chloroplasts migrate to the walls of cells at the leaf surface, so that light can pass through more layers of leaf cells to maximize photosynthesis.", "The plant hormone auxin is produced to stimulate growth at the apical meristem.", "Plant metabolism shifts to production of underground storage compounds.", "Plants flower early as a bet-hedging technique."],
  },
  {
    label: '79', points: 2, format: 'multiple', key: 'ab',
    prompt: "You are studying how shade avoidance responses in newly germinated seedlings differ when seedlings are deprived of different wavelengths of light. Seedlings of Arabidopsis are planted in phytoagar and placed into light boxes with various combinations of blue, red, and green color filters. The seedlings are allowed to germinate and grow for 5 days. Which of the following would be good experimental readouts to monitor shade avoidance response? SELECT ALL THAT APPLY.",
    choices: ["Length of hypocotyl.", "Length of taproot.", "Width of cotyledon.", "Number of shoot apical meristems.", "Difference in blanching between first and second true leaves."],
  },
  {
    label: '80', points: 2, format: 'multiple', key: 'ace',
    prompt: "Which of the following flowers have the potential to form fruit? SELECT ALL THAT APPLY.",
    choices: ["Flowers with stamens and carpels.", "Flowers with stamens and sepals.", "Flowers with carpels and petals.", "Flowers with sepals and petals.", "Flowers with sepals and carpels."],
  },
  {
    label: '81', points: 2, format: 'multiple', key: 'ace',
    prompt: "Which of the following would increase the rate of NADPH synthesis in the light reactions compared to normal? SELECT ALL THAT APPLY.",
    choices: ["Adding Proton Leak Channels to the Thylakoid Membrane.", "Inhibiting ATP Synthase.", "Inhibiting Cyclic Photophosphorylation.", "Inhibiting Plastocyanin.", "Making the Thylakoid Membrane Potential more negative (inside - outside)."],
  },
  {
    label: '82', points: 2, format: 'single', key: 'a',
    prompt: "Which of the following statements accurately describes plants with cleistogamous flowers?",
    choices: ["Cleistogamous species have lower genetic diversity than chasmogamous species.", "Cleistogamous species have lower fertilization rates than chasmogamous species.", "Cleistogamous species tend to be associated with bird pollination syndrome.", "Cleistogamous species tend to be pollinated during the nighttime.", "Cleistogamous species tend to use sexual deception."],
  },
  {
    label: '83', points: 2, format: 'multiple', key: 'bc',
    prompt: "Which of the following are true about a plant with reticulate veins, trimerous flowers, and monosulcate pollen? SELECT ALL THAT APPLY.",
    choices: ["The plant could be a juniper.", "The plant could be a magnolia.", "The plant could be an orchid.", "The plant must be a monocot.", "This plant does not exist."],
  },
  {
    label: '84', points: 2, format: 'multiple', key: 'ac',
    prompt: "A patient comes to you complaining about darkening and thickening skin. Which of the following hormone deficiencies may be causing this? SELECT ALL THAT APPLY.",
    choices: ["Aldosterone.", "Angiotensin II.", "Cortisol.", "Epinephrine.", "MSH."],
  },
  {
    label: '85', points: 2, format: 'multiple', key: 'ad',
    prompt: "Which of the following can cause vasodilation? Select all that apply.",
    choices: ["Angiotensin.", "Antidiuretic Hormone.", "Epinephrine.", "Norepinephrine.", "Prostaglandins."],
  },
  {
    label: '86', points: 2, format: 'multiple', key: 'bd',
    prompt: "![2023 semifinal, question 86, exhibit 29-1](/mocks/semifinals/23-29-1.webp)\n\nFigure 86. Source:https://ars.els-cdn.com/content/image/3-s2.0-B9780124081345000184-f18-03-9780124081345.jpg The above diagram indicates the pathway for estrogen synthesis in granulosa cells through luteinizing hormone (LH) action. Which of the following statements are true? SELECT ALL THAT APPLY.",
    choices: ["The androgen synthesized in theca cells that travels to granulosa cells is dehydroepiandrosterone (DHEA).", "LH secretion is primarily controlled by a tropic hormone synthesized in the medial preoptic nucleus.", "Regulatory control of estrogen and androgen synthesis is performed by testosterone-sensitive GnRH-secreting neurons.", "Follicular fluid has high concentrations of hyaluronic acid and is similar in constitution to synovial fluid.", "Androstenedione plays an important role in regulating estrogen synthesis in the ovaries."],
  },
  {
    label: '87', points: 2, format: 'multiple', key: 'bce',
    prompt: "The following pressure-volume loops are taken from a healthy patient (Patient 1; black pressure-volume loop) and a patient suffering from an unknown condition (Patient 2; red-filled pressure-volume loop). SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 87, exhibit 30-1](/mocks/semifinals/23-30-1.webp)\n\nFigure 87. Pressure-volume loops.\n\nSource: https://www.cvphysiology.com.",
    choices: ["Patient 2 has a lower end-diastolic volume than Patient 1.", "Patient 2 is likely suffering from aortic stenosis.", "The ejection fraction of Patient 1 is between 40 and 50%.", "During Phase A on Patient 2, the left ventricular volume increases because blood is flowing in from the left atrium.", "The stroke volumes & end-diastolic volumes of the two patients satisfy the Frank-Starling law of the heart."],
  },
  {
    label: '88', points: 2, format: 'multiple', key: 'acd',
    prompt: "Which of the following conditions might result in a goiter? SELECT ALL THAT APPLY.",
    choices: ["Tumor of TSH-producing cells in the anterior pituitary gland.", "Inability of the hypothalamus to produce TRH.", "Inability of the thyroid to produce T3/T4.", "Graves’ disease.", "Deficient TSH receptors on the thyroid."],
  },
  {
    label: '89', points: 2, format: 'multiple', key: 'ace',
    prompt: "Which of the following statements are TRUE regarding axis formation in vertebrates? SELECT ALL THAT APPLY.",
    choices: ["Once the anterior-posterior axis and the dorsal-ventral axis are determined, the left-right axis can be deduced.", "In C. elegans, P granules are localized to the anterior end before the first cleavage.", "In frogs, the anterior-posterior axis is determined before fertilization.", "In frogs, the gray crescent forms on the posterior side of the egg.", "In chicks, gravity determines the anterior-posterior axis."],
  },
  {
    label: '90', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Which of the following statements about myelin sheaths is TRUE? SELECT ALL THAT APPLY.",
    choices: ["Mycobacterium leprosae, which requires myelin sheaths to replicate and propagate within a host, only infects the central nervous system (CNS) due to the absence of oligodendrocytes in the peripheral nervous system (PNS).", "There are sodium channels in the gaps between myelin sheaths.", "Myelin sheaths are required for saltatory conduction.", "In the CNS, myelin sheaths are produced by oligodendrocytes.", "The lack of nuclei in the Schwann cells that comprise some myelin sheaths allows them to wrap around the axon."],
  },
  {
    label: '91', points: 2, format: 'multiple', key: 'abd',
    prompt: "Without an active action potential, the interiors of our neurons have a negative resting membrane potential of approximately -70mV relative to outside the cell. Which of the following statements regarding membrane potential is TRUE? SELECT ALL THAT APPLY.",
    choices: ["Sodium-potassium ATP pumps transport Na⁺ out of the cell and K⁺ into the cell.", "K⁺ concentration is higher inside the cell, and K⁺ tends to go out of the cell.", "K⁺ concentration is lower inside the cell, and K⁺ tends to go into the cell.", "Na⁺ concentration is lower inside the cell, and Na⁺ tends to go into the cell.", "K⁺ and Na⁺ cannot cross the cell membrane except through a sodium-potassium pump."],
  },
  {
    label: '92', points: 2, format: 'single', key: 'a',
    prompt: "Retroviruses are viruses which transcribe an RNA template into DNA through the use of an enzyme called reverse transcriptase. The human immunodeficiency virus (HIV) is one such retrovirus. Place the following stages of the HIV life cycle in order:\n\nI. The HIV provirus is transcribed into mRNA and genomic RNA.\n\nII. HIV DNA migrates to the nucleus.\n\nIII. Envelope glycoproteins allow HIV to bind to the host cell.\n\nIV. HIV fuses with the host cell, releasing RNA and enzymes into the cell.\n\nV. Reverse transcriptase catalyzes the formation of double stranded DNA from a single stranded RNA.\n\nVI. HIV DNA is integrated into the host chromosome.\n\nVII. Viral components are assembled near the host cell's plasma membrane.\n\nVIII. Viral mRNA is translated into HIV proteins. IX. The new HIV virus buds from the host cell.",
    choices: ["III, IV, V, II, VI, I, VIII, VII, IX.", "III, I, VII, VI, IV, IX, VIII, II, V.", "VII, III, V, I, VI, IX, VIII, II, IV.", "IV, II, VI, IX, I, VIII, VII, III, V.", "III, I, VI, VII, VIII, IX, II, V, IV."],
  },
  {
    label: '93', points: 2, format: 'single', key: 'b',
    prompt: "When oxygen moves through the thin side of the blood-gas barrier from the alveolar gas to the hemoglobin of the red blood cell, it traverses the following layers in order:",
    choices: ["Epithelial cell, surfactant, interstitium, endothelial cell, plasma, red cell membrane.", "Surfactant, epithelial cell, interstitium, endothelial cell, plasma, red cell membrane.", "Surfactant, endothelial cell, interstitium, epithelial cell, plasma, red cell membrane.", "Epithelium cell, interstitium, endothelial cell, plasma, red cell membrane.", "Surfactant, epithelial cell, interstitium, endothelial cell, red cell membrane."],
  },
  {
    label: '94', points: 2, format: 'multiple', key: 'ce',
    prompt: "Chhenjamin Ben was studying his favorite organ in the body and found the following histological slide. Chenjamin uses an algorithm to determine which organ the tissue is from. His first step is figuring out the type of epithelium. Having figured out the epithelium on the slide, Chenjamin is then able to create a list of tissues that could match.\n\n![2023 semifinal, question 94, exhibit 32-1](/mocks/semifinals/23-32-1.webp)\n\nFigure 94. Tissue sample. https://webpath.med.utah.edu/jpeg4/GI229.jpg Which of the following organs could this epithelium type be from? SELECT ALL THAT APPLY.",
    choices: ["Esophagus.", "Renal medulla.", "Stomach..", "Liver.", "Uterus."],
  },
  {
    label: '95', points: 2, format: 'multiple', key: 'ace',
    prompt: "A patient presents to the emergency department complaining of progressive shortness of breath and lower extremity swelling over the past few days. She is unable to lie flat when she sleeps and often wakes up in the middle of the night gasping for air. She was diagnosed with acute systolic heart failure. Which of the following changes in physiology are most likely to be true in this patient?",
    choices: ["Decreased ejection fraction, the volume of blood moved per heart pump.", "Decreased heart rate.", "Increased systemic vascular resistance.", "Increased mixed venous oxygen saturation.", "Decreased pulse pressure."],
  },
  {
    label: '96', points: 2, format: 'single', key: 'c',
    prompt: "The Renin-Angiotensin-Aldosterone System (RAAS) is a series of physiological responses to low blood pressure. Which of the following statements is TRUE about the RAAS?",
    choices: ["Angiotensin I causes the release of aldosterone, signaling the kidneys to retain sodium.", "Angiotensin II causes the release of aldosterone, signaling the kidneys to retain potassium.", "Angiotensin II causes the proximal tubule cells in the nephron to reabsorb Na+ to increase blood pressure.", "Podocytes in Bowman’s capsule detect the blood pressure of the afferent arteriole, releasing renin in response to low blood pressure.", "Systemic vascular resistance increases because of increased blood volume which helps increase blood pressure."],
  },
  {
    label: '97', points: 2, format: 'multiple', key: 'bd',
    prompt: "The graph below shows the levels of antibody produced during primary and secondary response against the same pathogen (antigen A). Which of the following statements are TRUE? SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 97, exhibit 34-1](/mocks/semifinals/23-34-1.webp)\n\nFigure 97. Levels of antibody produced during primary and secondary response against the same pathogen.\n\nSource: https://hmmcollege.ac.in..",
    choices: ["The lag time between the initial infection and the production of antibody is due to the innate response slowing the infection process.", "The lag time between the initial infection and the production of antibody is due to clonal selection.", "A person who lacks the gene Activation Induced Deaminase (AID, responsible for isotype switching of immunoglobin in B cells), would likely be lacking IgM antibodies.", "The reason that antibodies produced during the secondary response are different than those produced during the primary response is due to isotype switching but not somatic hypermutation.", "A person taking the medication Montelukast, a leukotriene inhibitor, would exhibit a longer delay in antibody production to the secondary response to pathogen A."],
  },
  {
    label: '98', points: 2, format: 'multiple', key: 'b',
    prompt: "A student is performing an experiment using red blood cells to run in-vitro nuclear transport experiments. The student is trying to pick an organism to purify blood cells for this experiment. Which of the following statements regarding choice of organism is correct? SELECT ALL THAT APPLY.",
    choices: ["Fish would be a poor choice because red blood cells are not the most abundant cell type in fish blood.", "Fish and Frog blood cells would be better than mouse blood cells because they contain nuclei.", "Frog red blood cells would be a good choice as they are larger and easier to purify.", "Human red blood cells would be a good choice because they will not divide or synthesize new proteins, enabling more controlled studies.", "Fruit flies would be a good choice as they are easier to get approval for use by ethics approval boards."],
  },
  {
    label: '99', points: 2, format: 'multiple', key: 'ad',
    prompt: "A 50-year-old obese female presents to the emergency department complaining of abdominal pain. She has had intermittent abdominal pain over the past two weeks, usually lasting a few hours and self-resolves. However, this current bout started yesterday afternoon and has worsened. She also has nausea, vomiting, and subjective fever. This pain is worse after she eats. Her laboratory tests reveal high aspartate transaminase, alanine transaminase, bilirubin, and a very elevated lipase level. Which of the following could explain a patient’s presentation and lab findings? SELECT ALL THAT APPLY.",
    choices: ["Gallstone at the hepatopancreatic duct.", "Gallstone at the gallbladder neck.", "Acute hepatitis B infection.", "Hepatopancreatic sphincter dysfunction.", "Inflammation of duodenum."],
  },
  {
    label: '100', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Kin selection theory falls under the umbrella of inclusive fitness, and suggests, when considering the evolutionary development of specific traits, that not only the direct fitness of the individual needs to be considered, but also the fitness of other individuals in possession of that trait. Kin selection might be appropriately applied to all the following scenarios:",
    choices: ["Males fighting with unrelated males for access to mates.", "Ground squirrels vocally alerting members of their family group to the presence of a predator.", "Subordinate pack members helping to rear the offspring of the dominant pair in a wolf pack, without producing offspring of their own.", "The inability of the vast majority of the members of eusocial insect colonies to produce offspring.", "The ability of co-operative species to detect cheaters."],
  },
  {
    label: '101', points: 2, format: 'single', key: 'd',
    prompt: "Consider a species with two genetically-based polymorphic behavioral phenotypes: cheater and co-operator. Now, consider the following table outlining the outcomes for individuals having particular behavioral phenotypes encountering other individuals having the same or different phenotype. In this scenario, the acquisition of a valuable resource is not possible without help from another individual.\n\n![2023 semifinal, question 101, exhibit 35-1](/mocks/semifinals/23-35-1.webp)\n\nFigure 101. Table. Individual outcomes. In an organism with memory, what would you predict to be the relative frequency of the two phenotypes over time?",
    choices: ["The cheater phenotype will eventually totally outcompete the co-operator phenotype (co-operators go extinct).", "The co-operator phenotype will eventually totally outcompete the cheater phenotype (cheaters go extinct).", "Cheaters will generally outcompete co-operators, but a low level of co-operators will remain in the population in an evolutionarily stable system.", "Co-operators will generally outcompete cheaters, but a low level of cheaters will remain in the population in an evolutionarily stable system.", "Cheaters and co-operators will be about equally represented in an evolutionarily stable system."],
  },
  {
    label: '102', points: 2, format: 'single', key: 'd',
    prompt: "Evolutionary theory predicts that in sexually-reproducing animals, parents prefer to invest optimally such that all offspring are viable. However, each offspring would benefit from trying to increase its share of the parental investment by manipulating the parents. This leads to a conflict known as Parent-Offspring Conflict (POC). Due to this conflict, certain genes are under positive selection at times and under negative selection at other times. Which statement is likely FALSE?",
    choices: ["In most r-selected species, POC is weak.", "In most K-selected species, POC is weak.", "In polygamous species, selection favors any gene in the offspring that manipulates parents to invest in it more.", "In monogamous species, selection favors any gene in the offspring that manipulates parents to only invest in that offspring.", "In cuckoos, POC is weak."],
  },
  {
    label: '103', points: 2, format: 'multiple', key: 'ace',
    prompt: "A 2015 genome-wide association study identified that the Fanconi Anemia 1 (FAN1) gene is a significant modifier of Huntington’s Disease (HD) age of onset. Since then, many researchers have conducted analyses on FAN1 to determine the precise mechanism by which FAN1 influences Huntington’s Disease age of onset. In a 2015 study by Goold et al, researchers retrovirally transduced HD patient-derived iPSCs with either a small hairpin RNA (shRNA) targeting FAN1, an empty retroviral vector, or nothing at all. The study then measured the change in modal CAG length in the HTT gene. CAG repeats are known to form hairpin loops. Based on the results, which of the following are TRUE? SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 103, exhibit 37-1](/mocks/semifinals/23-37-1.webp)\n\nFigure 103. Study of Huntington’s Disease results. (Source: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6360275/).",
    choices: ["The FAN1-specific small-hairpin RNA knocks down FAN1 expression via RNA interference (RNAi).", "While it is valuable to have control groups, the “Empty” condition is not technically necessary for the experiment and can be removed without affecting the interpretation of the results.", "Based on this data, decreased expression of FAN1 is likely associated with an earlier Huntington’s Disease age of onset.", "Based on this data, increased expression of FAN1 is likely associated with a later Huntington’s Disease age of onset.", "Based on this data, it is reasonable to assume that FAN1 plays a role in DNA damage repair."],
  },
  {
    label: '104', points: 2, format: 'multiple', key: 'ce',
    prompt: "In the frog species C. Integral, the color of its eyes (clear, white, light blue, blue) is determined by an enzymatic pathway involving three genes (in no particular order: A, B, C). In order to determine the enzymatic pathway that determines the eye color of C. Integral, you conduct a series of crosses and document your results. SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 104, exhibit 37-2](/mocks/semifinals/23-37-2.webp)\n\n![2023 semifinal, question 104, exhibit 38-1](/mocks/semifinals/23-38-1.webp)\n\nTable 104. Crosses to determine enzymatic pathway in C. Integral.\n\nSource: Author.",
    choices: ["The enzyme produced by gene C comes before the enzyme produced by gene A in the pathway.", "Gene B is dominant to Gene C.", "Crossing frogs with genotypes AaBbCc x aabbCC will produce 25% offspring with blue eyes.", "Crossing two frogs with white eyes will always result in 100% offspring with white eyes.", "Gene A exhibits recessive epistasis on genes B and C."],
  },
  {
    label: '105', points: 2, format: 'multiple', key: 'ab',
    prompt: "In the Lac Operon of an E. coli cell, the Molecule X has a similar structure as Lactose and can bind to the same binding sites. Which of the following would occur if Molecule X but not lactose or glucose is present in the E. coli cell? SELECT ALL THAT APPLY.",
    choices: ["The inhibitor would be inactive and Genes Z, Y, A would be expressed.", "Lactose permease would be expressed.", "Molecule X would bind to the operator, which would inhibit expression of Genes Z, Y, A.", "Molecule X would bind to the promoter region and initiate transcription.", "lacI would not be expressed."],
  },
  {
    label: '106', points: 2, format: 'single', key: 'c',
    prompt: "Rolling Circle Amplification (RCA) is a technique similar to PCR that involves amplifying a piece of circular DNA. The general outline is shown in the diagram below.\n\n![2023 semifinal, question 106, exhibit 38-2](/mocks/semifinals/23-38-2.webp)\n\nFigure 106. General Outline of Rolling Circle Amplification.\n\nSource: https://www.researchgate.net Which of the following statements about Rolling Circle Amplification (RCA) is TRUE?",
    choices: ["The number of copies grows at an exponential rate.", "This technique requires thermal cycles with 3 temperatures.", "This technique does not require the use of a heat-resistant polymerase.", "This technique could be used to directly amplify the COVID-19 genome.", "The primary limiting reagent for amplification is the number of primers used."],
  },
  {
    label: '107', points: 2, format: 'multiple', key: 'ac',
    prompt: "As an intern in the Luo Lab, you are investigating a new X-linked disease that Dr. Luo has dubbed “Fragile Masculinity Syndrome” (FMS). Both men and women can suffer from Fragile Masculinity Syndrome. You obtain a pedigree of a family afflicted by FMS and conduct STR analysis on the family members for a locus that is correlated with FMS. Your results are presented below:\n\n![2023 semifinal, question 107, exhibit 39-1](/mocks/semifinals/23-39-1.webp)\n\nFigure 107. A diamond indicates unknown or undisclosed gender. STR analysis is conducted to obtain the gel electrophoresis data above, where the negative electrode is placed on the top. Computer generated. Which of the following statements must be true from the above analysis? SELECT ALL THAT APPLY.",
    choices: ["FMS is caused by a deletion.", "RT-PCR was conducted to produce the gel electrophoresis above.", "Having shorter STRs is generally linked to FMS.", "It’s impossible for females to have a single band on the gel electrophoresis.", "Individual III-1 has FMS."],
  },
  {
    label: '108', points: 2, format: 'single', key: 'b',
    prompt: "You have discovered a new species of plant, Emmande emess, whose seeds melt in your mouth but not your hand. You know that two traits of E. emess seeds: color (red or blue) and shape (spherical or oblate), are linked with r = 0.25. Populations I, II, III, and IV are individuals which are true-breeding red and spherical, red and oblate, green and spherical, and green and oblate respectively. Plant A is the offspring of an individual from population I and population\n\nIV. Plant B is the offspring of an individual from population II and population\n\nIII. What is the probability that the offspring of plants A and B is red and oblate?",
    choices: ["3/8", "13/64", "¼", "17/64", "5/8"],
  },
  {
    label: '109', points: 2, format: 'single', key: 'b',
    prompt: "A fitness landscape for a species with a relatively quick generation time living under relatively stable selective pressure for some period of time is most likely to be characterized by:",
    choices: ["Most members of the population clustered around the global optimum.", "Clusters of individuals around one or more local optimum (a).", "Clusters of individuals around one or more local minimum(a).", "Most members of the population clustered around the global minimum.", "A relatively homogeneous distribution of individuals across the fitness landscape."],
  },
  {
    label: '110', points: 2, format: 'multiple', key: 'bc',
    prompt: "Lack Jiu is a Pokemon geneticist attempting to map the genes of his favorite Pokemon, Teddiursa. He is studying three X-linked traits:\n\n- Pointed/rounded ears (XR/Xr).\n\n- Sharp/blunt claws (XB/Xb).\n\n- Black/pink nose (XP/Xp). He crosses two true-breeding Teddiursa to form a F1 generation. He selects female Teddiursas from the F1 generation and breeds them with males that have round ears, blunt claws, and a pink nose. These crosses produce a total of 1000 offspring. The phenotypic breakdown of the offspring are provided below:\n\n![2023 semifinal, question 110, exhibit 40-1](/mocks/semifinals/23-40-1.webp)\n\n![2023 semifinal, question 110, exhibit 41-1](/mocks/semifinals/23-41-1.webp)\n\nTable 110. phenotypic breakdown of the offspring. Source Author. In the above table, the left column drops the X chromosome notation and merely denotes the phenotype of the offspring (e.g. rbp corresponds to all recessive phenotypes). Which of the following are TRUE? SELECT ALL THAT APPLY.",
    choices: ["The order of the genes along the X chromosome is RBP.", "The distance between the gene for rounded ears and the gene for a pink nose is about 8.4 cM.", "Only 83% of the expected number of double crossovers actually occurred.", "Males and females in the F1 generation have the same phenotype.", "Crossing a male from the F1 generation with a homozygous recessive female would yield similar results as the above cross."],
  },
  {
    label: '111', points: 2, format: 'single', key: 'b',
    prompt: "Neutral mutations are mutations that neither increase nor decrease fitness. Which of the following statements is FALSE regarding neutral mutations?",
    choices: ["A silent point mutation is an example of a neutral mutation.", "The probability of a neutral mutation occurring is lower than the probability of a beneficial mutation occurring.", "The probability of a neutral mutation fixing in a population is lower than the probability of a beneficial mutation fixing in a population.", "If a neutral mutation is linked with a deleterious mutation, it is less likely to fix in the population.", "Neutral mutations occur more often in introns than in exons."],
  },
  {
    label: '112', points: 2, format: 'single', key: 'd',
    prompt: "Agricultural scientists have discovered a tomato plant that is resistant to the tomato disease called “bacterial spot.” To test the hypothesis that resistance to this disease is controlled by a single dominant gene, they first crossed a resistant tomato plant with a susceptible tomato plant. The outcome of this first cross resulted in an F1 generation that was entirely resistant to the disease. The researchers then crossed two of the F1 generation tomato plants. In this F2 generation they classified 196 plants as resistant or susceptible to bacterial spot, as marked in the table below.\n\n![2023 semifinal, question 112, exhibit 41-2](/mocks/semifinals/23-41-2.webp)\n\nFigure 112 a. F2 Plant data.\n\n![2023 semifinal, question 112, exhibit 42-1](/mocks/semifinals/23-42-1.webp)\n\nFigure 112 b.: Chi-Square Table. Based on the scientists’ observed results of resistant and susceptible F2 plants, what does a chi-squared goodness-of-fit test reveal about whether the tomato disease is controlled by a single dominant gene? Use a significance cutoff of 0.05.",
    choices: ["The disease is likely to be controlled by a single dominant gene because the test supports the hypothesis.", "The disease is not likely to be controlled by a single dominant gene because the test rejects the null hypothesis.", "The disease is likely to be controlled by a single dominant gene because the test rejects the null hypothesis.", "The disease is likely to be controlled by a single dominant gene because the test fails to reject the null hypothesis.", "The disease is not likely to be controlled by a single dominant gene because the test fails to reject the null hypothesis."],
  },
  {
    label: '113', points: 2, format: 'multiple', key: 'bde',
    prompt: "In 2015, Ruus et al. performed a study analyzing methylmercury biomagnification in an arctic food web relative to estimated trophic levels. Trophic level estimations were done via isotope fractionation analysis. The following graph shows trophic level versus log10- transformed concentrations of methylmercury (nanograms per gram dry wt) in the organisms from the pelagic food web of Kongsfjorden. Within the ecosystem are phytoplankton, zooplankton, krill, capelin (a member of the smelt family), polar cod (surprisingly, a cod), little auk (a small bird), and kittiwake (a type of seabird). Which of the following letters are correctly matched to an organism? SELECT ALL THAT APPLY.\n\n![2023 semifinal, question 113, exhibit 43-1](/mocks/semifinals/23-43-1.webp)\n\nFigure 113. A study analyzing methylmercury biomagnification in an arctic food web relative to estimated trophic levels (source: https://setac.onlinelibrary.wiley.com/doi/10.1002/etc.3143).",
    choices: ["Phytoplankton.", "Krill.", "Zooplankton.", "Polar Cod.", "Little Auk."],
  },
  {
    label: '114', points: 2, format: 'multiple', key: 'ad',
    prompt: "The Monod equation is an empirically derived formula that relates the aqueous growth rate of microorganisms to necessary nutrient concentration. The equation is defined through the maximum growth rate (μ), the nutrient concentration ([S]), and the half-velocity constant (Ks), defined as the concentration of nutrients where growth is ½ the maximum growth rate. For the purpose of this equation, consider μ/μmax to be the “growth efficiency”. Further, multiple limiting nutrients may have a cumulative effect on limiting growth. The equation is shown below.\n\n![2023 semifinal, question 114, exhibit 43-2](/mocks/semifinals/23-43-2.webp)\n\nFigure 114. Monod equation (source: https://en.wikipedia.org/wiki/Monod_equation). The following statements involve the application of the Monod equation to cultures of Paramecium aurelia and Paramecium caudatum. Which of the following statements are true? SELECT ALL THAT APPLY.",
    choices: ["Suppose that the nutrient concentration in a culture of P. caudatum is 600μM and P. caudatum has Ks = 400μM. Then, the growth efficiency exceeds 50%.", "It is expected that the Ks for P. aurelia is less than Ks for P. caudatum, as P. aurelia outcompeted P. caudatum.", "Suppose that the concentration of K⁺ in a culture of P. aurelia is 350μM and P. aurelia has Ks = 475μM. Further, the concentration of Na⁺ is 170μM with a Ks of 200μM. Then, the growth efficiency of P. aurelia is between 0.1 and 0.15.", "Suppose that the concentration of K⁺ in a culture of P. aurelia is 350μM and P. aurelia has Ks = 475μM. Further, the concentration of Na⁺ is 170μM with a Ks of 200μM. Then, the growth efficiency of P. aurelia is between 0.15 and 0.2.", "Suppose that the concentration of K⁺ in a culture of P. aurelia is 350μM and P. aurelia has Ks = 475μM. Further, the concentration of Na⁺ is 170μM with a Ks of 200μM. Then, the growth efficiency of P. aurelia is between 0.2 and 0.25."],
  },
  {
    label: '115', points: 2, format: 'multiple', key: 'cd',
    prompt: "Let assimilation efficiency be denoted as AE, exploitation efficiency as EE, and net production efficiency as NPE, and gross production efficiency of GPE. Assume the 10% rule holds. Which of the following are TRUE? SELECT ALL THAT APPLY.",
    choices: ["AE * EE = NPE.", "AE * EE * NPE = 0.1.", "AE * NPE = GPE.", "GPE * EE = 0.1.", "NPE * EE = GPE."],
  },
  {
    label: '116', points: 2, format: 'multiple', key: 'abc',
    prompt: "Select ALL the following that are examples of a result of character displacement?",
    choices: ["The snail species Satsuma largillierti lives on the eastern half of Okinawa Island, while Satsuma eucosmia lives on the western half. However, both populations overlap together at the middle of the island sympatrically, where their penis lengths differ significantly.", "Salamander species Plethodon hoffmani and P. cinereus are similar morphologically in allopatric populations, but in sympatric populations, P. hoffmani has a faster closing jaw to capture larger prey while P. cinereus has a slower jaw for capturing smaller prey.", "When the two species of finches Geospiza fortis and G. fuliginosa are found on the same island together, they can be easily distinguished by their beak size. However, where one species was found just by itself on a smaller island, it would have an intermediate beak size.", "The formation of the Grand Canyon separated a major population of squirrels, isolating two species: the Kaibab and Abert squirrels. The two species have similar sizes and diets.", "The northern spotted owl and the Mexican spotted owl live in geographically separate places with different climates and ecosystems, leading to different hunting habits and diets."],
  },
  {
    label: '117', points: 2, format: 'multiple', key: 'abce',
    prompt: "Which of the following pathways reduce nitrogen in some step of the nitrogen cycle? SELECT ALL THAT APPLY.",
    choices: ["Anammox.", "Ammonification.", "Denitrification.", "Nitrification.", "Nitrogen Fixation."],
  },
  {
    label: '118', points: 2, format: 'multiple', key: 'bd',
    prompt: "Kylari the intrepid explorer happens upon a strange plant on one of her arduous hikes. Inspecting it under the scanning electron microscope she keeps in the left thigh pocket of her cargo shorts, she notices that it contains vessel elements. Which of the following could NOT be her mystery plant? SELECT ALL THAT APPLY.",
    choices: ["Gnetum macrostachyum.", "Amborella trichopoda.", "Quercus chrysolepis.", "Pinus palustris.", "Lilium washingtonianum."],
  },
  {
    label: '119', points: 2, format: 'single', key: 'c',
    prompt: "The table below lists the number of pairwise differences between several DNA sequences from Influenza viruses found in a pig farm. Which of the following dendrograms (trees) explains the evolution of these viruses BEST?\n\n![2023 semifinal, question 119, exhibit 45-1](/mocks/semifinals/23-45-1.webp)\n\nTable 119. Pairwise differences between DNA sequences from Influenza viruses.\n\n![2023 semifinal, question 119, exhibit 46-1](/mocks/semifinals/23-46-1.webp)\n\nFigure 119. Dendrograms explaining the evolution of these viruses (source: Author)",
    choices: ["Dendrogram A.", "Dendrogram B.", "Dendrogram C.", "Dendrogram D.", "Dendrogram E."],
  },
  {
    label: '120', points: 2, format: 'multiple', key: 'ad',
    prompt: "You are interested in growing your own porcini mushrooms for consumption. You receive a packet of spores from a not-entirely-trustworthy man in an alleyway, who claims that these will grow into porcini mushrooms when grown in sterile, damp soil under a log. You follow his instructions, and are pleased to find extensive mycelium in the soil growing after a couple weeks. However, no visible fruiting bodies form, even after months of exhaustingly altering environmental conditions to try to trigger fruiting. Given this information, which of the following could have been what the shady man gave you? SELECT ALL THAT APPLY.",
    choices: ["Streptomyces.", "Claviceps.", "Puccinia.", "Penicillium.", "Rhizobium."],
  },
  {
    label: '121', points: 1, format: 'true-false', key: 'b',
    prompt: "The membrane potential of a cell is artificially held at -70 mV. The intracellular and extracellular concentration of sodium and calcium ions are shown in the table below. Assuming that sodium and calcium are the only relevant ions, indicate whether the following statements are TRUE or FALSE.\n\n![2023 semifinal, question 121, exhibit 47-1](/mocks/semifinals/23-47-1.webp)\n\nTable 121. Intracellular and extracellular concentration of sodium and calcium ions. Nernst Equation: Eion = 61 mV/z * log10 ([X]out/[X]in)",
    choices: ["If the membrane is equally permeable to Ca²⁺ and Na⁺, the membrane potential without outside intervention would be about 10 mV.", "Increasing the temperature of the cell would cause an increased net influx of Na⁺ but a decreased net influx of Ca²⁺.", "Making the membrane more permeable to Ca²⁺ would lead to hyperpolarization.", "There would be no net calcium flow at a membrane potential of around 30 mV."],
  },
  {
    label: '122', points: 1, format: 'true-false', key: 'ab',
    prompt: "The figure below shows the pentose phosphate pathway (PPP), an important anabolic pathway for carbohydrates.\n\n![2023 semifinal, question 122, exhibit 48-1](/mocks/semifinals/23-48-1.webp)\n\nFigure 122. Pentose phosphate pathway (PPP). Indicate whether the following statements are TRUE or FALSE.",
    choices: ["The conversion of glucose-6-phosphate into fructose-6-phosphate by PGI is chemically similar to that conversion of ribulose–5-phosphate into ribose-5-phosphate by RPI.", "The PPP enables the shunting of nucleotide catabolism intermediates into gluconeogenesis.", "Ribulose-5-phosphate and xylulose-5-phosphate differ stereochemically in multiple positions.", "This pathway primarily uses sugars in the L-isomer form."],
  },
  {
    label: '123', points: 1, format: 'true-false', key: 'ad',
    prompt: "The image below depicts the membrane voltage of a cell over time for an excitable cell.\n\n![2023 semifinal, question 123, exhibit 49-1](/mocks/semifinals/23-49-1.webp)\n\nFigure 123. Membrane voltage of a cell show over time for an excitable cell. Computer generated. Indicate whether the following statements are TRUE or FALSE.",
    choices: ["K⁺ channels open at phase 1 on the graph.", "The reason why membrane potential plateaus in phase 2 is due to inward movement of Na⁺.", "You would expect to find an action potential like this in the sinoatrial node of the heart.", "Different types of K⁺ channels result in different repolarization rates in phases 2 and 3."],
  },
  {
    label: '124', points: 1, format: 'true-false', key: 'abc',
    prompt: "Nick is an avid plant fan but he seems to have gotten his plant hormone vials mixed up. After some lab tests, he can determine only the chemical properties of his four vials. He knows that vial one contains an alkene, vial two contains an adenine derivative, vial three contains a serotonin-like structure, and vial four contains a benzoic acid-like structure. Indicate whether each of the following statements are TRUE or FALSE.",
    choices: ["Treatment of stamens of Cucumis sativus, a cucurbit, with the hormone in vial one may induce apoptosis.", "The hormone in vial two is involved in apical dominance and axillary bud growth.", "The hormone in vial three may be used as an herbicide.", "Application of the hormone in vial four to a seed is known to break dormancy and induce germination."],
  },
  {
    label: '125', points: 1, format: 'true-false', key: 'abd',
    prompt: "You are assembling a phylogenetic tree of species on an island that you have identified by 18s rRNA sequencing. For your initial tree, you did not include a root, resulting in the following phylogeny:\n\n![2023 semifinal, question 125, exhibit 50-1](/mocks/semifinals/23-50-1.webp)\n\nFigure 125. Phylogenetic tree of species. Computer generated. While this tree is useful, you decide that it would look better if it had a root species. Given the information provided, indicate by selecting TRUE or FALSE which of the following genera could be justified as a root species.",
    choices: ["Balaenoptera.", "Columba.", "Dasyatis.", "Escherichia."],
  },
  {
    label: 'C1', format: 'written',
    prompt: "Part C I – Biochemistry (15 points) Signal sequences play a large role in organelle compartmentalization within cells. Signal sequences may be at the N-terminus, C-terminus, or in the middle of a peptide. One example of a nuclear localization sequence (NLS) is PPKKKRKV, a short peptide sequence that can be found anywhere within the protein. Your team is assigned to study this NLS.\n\n**1.** [1 point] One amino acid within this sequence tells you that the NLS does not form an alpha helix. Which amino acid is it? Write out the full amino acid name.\n\n![2023 semifinal, response CI, exhibit 51-1](/mocks/semifinals/23-51-1.webp)\n\nFigure CI 1. pKa values for the 20 common proteogenic amino acids (Source: Author). The above table provides pKa values for the 20 common proteogenic amino acids.\n\n**2.** [2 points] What is the charge for this NLS at pH 10? Peptides are imported into nuclei through nuclear pores. Specifically, importin will bind to the NLS and move through the nuclear pore. When inside the nuclear envelope, Ran-GTP will bind to importin, releasing the NLS and peptide.\n\n**3.** [2 points] Given that cytoplasmic pH is typically between 7.6 and 7.8, what amino acid residues would you expect to find in the NLS-binding motif of importin? Use the full amino acid names. Your team now wishes to model the interactions between importin and the NLS of interest. You assume that NLS-importin interactions occur primarily through mass action and that formation of the NLS-importin complex always leads to transport through the nuclear pores. Further, nuclear importin is primarily dependent on saturation of a limited amount of importin by a much larger amount of NLS-containing peptides. With these assumptions, you can adopt a Michaelis-Menten-like model for NLS-importin interactions. You perform an experiment to model the maximum rate of NLS import into the nucleus and find it to occur at 1 × 10⁻² M/min. Further, you find that the concentration of NLS for which nuclear import occurs at 5 × 10⁻³ M/min is 5 mM. More data was obtained about import rate at various NLS concentrations. Your team lead tells you about a way to linearize Michaelis-Menten models: the Lineweaver-Burk plot (double reciprocal plot).\n\n**4.** [2 points] What are the x- and y-axes for a Lineweaver-Burk plot?\n\n**5.** [3 points] What rate of NLS nuclear import (in M/min) would you expect in M/min with an NLS concentration of 12 mM? You have found an inhibitor of NLS import that somehow binds to importin. The following data table was obtained for nuclear import rate at various concentrations of NLS with the inhibitor present.\n\n![2023 semifinal, response CI, exhibit 53-1](/mocks/semifinals/23-53-1.webp)\n\nTable CI 5. nuclear import rate at various concentrations of NLS with the inhibitor present.\n\nSource: author.\n\n**6.** [1 point] What type of inhibition is this?\n\n**7.** [4 points] What would you expect the import rate (in M/min) to be for an NLS concentration of 2.7 mM with the inhibitor present?",
    explanation: "1–3. Proline constrains the backbone and lacks an amide hydrogen in a peptide bond. At pH 10 the dominant-state approximation gives four positive lysines and one positive arginine. Free terminal charges approximately cancel. Using fractional ionization gives about +4 for this peptide. Acidic aspartate and glutamate side chains can interact with the basic signal.\n\n4–5. Plot 1 / [signal] horizontally and 1 / rate vertically. Half-maximal transport at 5 mM gives Km = 5 mM. At 12 mM the rate is 0.01 × 12/17 ≈ 0.00706 M/min.\n\n6–7. Both inhibited points fit an apparent Km of 20 mM and an unchanged maximum of 0.01 M/min, consistent with competitive inhibition. At 2.7 mM the predicted rate is 0.01 × 2.7/22.7 ≈ 0.00119 M/min.",
  },
  {
    label: 'C2', format: 'written',
    prompt: "Part C II - Molecular and Cellular Biology (15 points) Below are figures from a 2023 paper characterizing the role of gene PODXL in tumor metastasis.\n\n![2023 semifinal, response CII, exhibit 54-1](/mocks/semifinals/23-54-1.webp)\n\nFigure CII 1 A & B.: Results of gene knockdown using shRNA (short hairpin RNA) on a metastatic prostate cancer cell line. Scramble indicates a scrambled sequence of nucleotides for the injected shRNA. (A) A western blot for an SDS-PAGE of PODXL and GAPDH proteins following injection of shRNA. (B) ImageJ analysis of band intensity for PODXL.\n\n**1.** How many distinct polypeptide chains comprise PODXL and what are their molecular weights? (1 point)\n\n**2.** GAPDH is being used as a positive control. What type of gene is GAPDH? (1 point)\n\n**3.** In a replicate of the experiment, gene M1T is used in place of GAPDH. It is largely the same except this time, the M1T band for the Scramble shRNA lane is much lighter than its PODXL shRNA counterpart. Assuming no experimenter or manufacturer error, what could explain this? (1 point)\n\n**4.** In figure 1B, the numbers above the asterisks indicate p-value. What is the interpretation of the p-value for these experiments? (1 points)\n\n![2023 semifinal, response CII, exhibit 55-1](/mocks/semifinals/23-55-1.webp)\n\nFigure CII 2: Serial fluorescence activated cell sorting (FACS) was used to isolate high surface PODXL (High) and low surface PODXL (Low) cells. The original population of P3 cells is labeled “parental”. (A) A schematic showing the experimental technique for FACS. Plot shows side scatter (SSC-A) versus PODXL fluorescence. (B) Flow cytometry of control, parental, high, and low cells based on the fluorescence of the tag FITC. (C) Box plot of fluorescent intensity from flow cytometry.\n\n**5.** Is PODXL expression in Low cells always lower than in High cells? Cite evidence from the figure. (1 point)\n\n**6.** FACS generally involves the use of a vibrating nozzle to form droplets with singular cells that are tagged with either a negative or a positive charge by a charging wire. This is based on whether a detector identifies the droplet as passing certain thresholds. Assuming High cells were tagged positively and low cells negatively, what were the values set for the threshold of tagging? (1 point)\n\n**7.** Refer to the information in the above question. What would happen to a droplet that contained two high cells and one low cell (assume fluorescence is cumulative)? What is your reasoning? (2 points)\n\n**8.** Why does\n\nFigure CII 2 use the geometric mean instead of arithmetic mean? (1 point)\n\n![2023 semifinal, response CII, exhibit 57-1](/mocks/semifinals/23-57-1.webp)\n\nFigure CII 3: The group found a mutant associated with higher PODXL surface localization versus wild type (WT) p3 cells. (A) Images showing cells expressing GFP and GFP conjugated with WT and mutant PODXL as well as visualization for actin and nuclei. (B) Comparison of surface to total GFP intensity in cells expressing GFP conjugated PODXL for mutants and WT.\n\n**9.** Previous RNA-seq data for high and low PODXL surface expression cells did not differ significantly. Given this information, what is the most likely mechanism by which the mutation causes this difference in cell phenotype? (2 points)\n\n**10.** Below is a table showing codons and the amino acids they code for. Based on this table and the above figure, fill in the blanks: (1 point) A ____sense trans_______ of a codon position __ caused this mutation.\n\n![2023 semifinal, response CII, exhibit 58-1](/mocks/semifinals/23-58-1.webp)\n\nFigure CII 4. Codon chart: https://oertx.highered.texas.gov.\n\n**11.** How much, if at all, do you expect the mutation in PODXL shown here to affect the function of the proteins? How does it contribute to the mechanism you proposed\n\nQuestion 9? (2points)\n\n**12.** GFP lacks a signal peptide for localization to the cell surface. How can you elucidate this fact from Figure CII 3? (1 point)",
    explanation: "1–4. The blot shows PODXL-reactive species near 150, 65 and 55 kDa. Processing can produce multiple bands, so the blot alone does not prove three distinct chains. GAPDH is a housekeeping loading control. M1T may respond to the change in PODXL, making it an unsuitable control. A p-value measures how often a result at least this extreme would arise under the null model.\n\n5–8. The distributions overlap even though their centers differ. Read the low and high gates at the two dashed vertical lines bracketing 10³ on the fluorescence axis. The figure does not give exact cutoffs. Under the stated additive model a mixed droplet containing two high cells would score high. A geometric mean summarizes multiplicative variation on a log scale.\n\n9–12. Similar transcript levels point to altered trafficking or turnover. Substituting arginine for lysine can preserve positive charge while removing a site for ubiquitination. A single-base change AAA → AGA or AAG → AGG is a missense transition at position two. Greater surface retention is consistent with the images. GFP alone shows little surface staining compared with the fusion.",
  },
  {
    label: 'C3', format: 'written',
    prompt: "Part C III - Animal Anatomy and Physiology [15] The below graph shows the relative membrane permeabilities for different ions throughout the course of an action potential.\n\n![2023 semifinal, response CIII, exhibit 60-1](/mocks/semifinals/23-60-1.webp)\n\nFigure CIII. 1. Relative membrane permeabilities.\n\nSource: researchgate.net.\n\n**1.** What type of cell is this? [1]\n\n**2.** What is the time when the action potential starts? Round to the nearest 0.1 seconds. [1.5]\n\n**3.** What is the time when repolarization starts? Round to the nearest 0.1 seconds [1.5] You take one of the ions and graph the current produced for each voltage. The graph is shown below. Each notch on the voltage axis is 50 mV.\n\n![2023 semifinal, response CIII, exhibit 61-1](/mocks/semifinals/23-61-1.webp)\n\nFigure CIII. 2. Graph plotting current versus voltage.\n\nSource: Author\n\n**4.** Which ion is this? [2]\n\n**5.** What does the x-intercept represent? [2] Now you turn your attention to oxygen delivery using hemoglobin. Consider the following oxyhemoglobin curve.\n\n![2023 semifinal, response CIII, exhibit 62-1](/mocks/semifinals/23-62-1.webp)\n\nFigure CIII. 3. Oxyhemoglobin curve.\n\nSource: Researchgate.net.\n\n**6.** One of these curves represents the blood in the lungs and one represents blood at the muscles. Using this information, if the PO2 of blood at the lungs is 80 mmHg, what is the PO2 of the blood at the muscles when oxygen delivery is 40 percentage points? [2]\n\n**7.** What are the three factors that result in this shifted curve at the muscles compared with at the lungs? [3, 1 each]\n\n**8.** How does carbon monoxide impact the oxyhemoglobin dissociation curve? [2]",
    explanation: "1–3. The funny current and transient and long-lasting calcium currents indicate a cardiac pacemaker cell. The rapid calcium upstroke begins near 0.6 s. Potassium permeability overtakes calcium near 0.8–0.9 s.\n\n4–5. The intercept is the reversal potential, where net current is zero. The negative value near −35 mV is compatible with the mixed sodium and potassium funny current. A pure potassium equilibrium potential would typically be more negative.\n\n6–8. The left curve is about 98% saturated at 80 mmHg. Read 58% on the right curve at about 30 mmHg. Higher CO₂, lower pH and higher temperature promote unloading in muscle. Carbon monoxide reduces available binding sites and shifts the remaining sites toward higher affinity, impairing unloading.",
  },
  {
    label: 'C4', format: 'written',
    prompt: "Part CIV – Plant Anatomy and Physiology [15] Carnivorous plants are plants that derive a portion of their nutrition from trapping and consuming animals or protozoans. This feature has convergently evolved on at least twelve separate occasions, presumably in response to nutrient-poor soil conditions.\n\n**1.** [2 point] Larry, a budding botany student in the W. Nei Lab, is compiling different carnivorous plant species into a phylogenetic tree. Based on these floral diagrams of different carnivorous plant species, which is most likely to be the outgroup? Explain your reasoning.\n\n![2023 semifinal, response CIV, exhibit 63-1](/mocks/semifinals/23-63-1.webp)\n\nFigure CIV 1. Floral diagrams. (Source: Larry, a budding botany student in the W. Nei Lab).\n\n**2.** [3 points] Many carnivorous plants trap insects using modified leaves. The nutrients they absorb from trapped insects are crucial in photosynthetic pathways. Fawn Sei, a seed-sational graduate student in the Zei lab, plots carbon dioxide uptake (potential for growth) as a function of specialization in carnivory (growth of specialized leaf traps) in the graphs below. As exposure to sunlight decreases, the peak CO2 intake shifts downwards and to the left. Referring to the graphs below in your answer, explain why this occurs and provide reasoning based on bioenergetic trade-offs. A.\n\n![2023 semifinal, response CIV, exhibit 64-1](/mocks/semifinals/23-64-1.webp)\n\nFigure CIV 2. Sunny environment with low nutrients. (Source:Wikimedia.org) B.\n\n![2023 semifinal, response CIV, exhibit 64-2](/mocks/semifinals/23-64-2.webp)\n\nFigure CIV 3. Dimly lit environment with low nutrients. (Source:Wikimedia.org)\n\n**3.** [6 points] Plants in the genus Drosera, commonly known as the sundews, use sticky glands covering their leaves to lure, trap, and digest insects. Upon contact with a potential meal, species wrap their stalked glands, known as tentacles, around their prey. Several species also slowly curl their leaves around the entangled insect to further trap it in place; this process can take several hours. Professor D. Chen, an archrival who has always been a thorn in Professor Zei’s side, performs several experiments to determine how sundews curl their leaves.\n\n![2023 semifinal, response CIV, exhibit 65-1](/mocks/semifinals/23-65-1.webp)\n\nFigure CIV 4.: Behold here this cape sundew (Drosera capensis), its mucilaginous glands glistening like rubies – beautiful yet unexpectedly lethal, which hath wrapped its own ravenous leaf around its hapless prey. (Photo credit: Noah Elhardt).\n\n**a.** [1 point] An idea blossoms in Professor Chen’s head, and he uses a needle to make repeated mechanical wounds on the petiole of the leaf. He observes that wounding leads to convulsive movements of the glandular tentacles and believes that the molecule responsible for tentacle movement resembles a prostaglandin. Based on this evidence, what class of phytohormones most likely plays a role in Drosera tentacle movement?\n\nb. [2 points] Judy, a sage postdoc in Professor Zei’s lab, has stolen Professor Chen’s findings and believes that de novo synthesis of the phytohormone in part (a) causes leaf curling, and that an electrical signal triggers synthesis. Judy hypothesizes that this electrical signal depends on glutamate receptor-like proteins similar to the NMDA receptor. To prove this hypothesis, what inorganic ion should she measure changes in concentration of, and should its intracellular concentration increase or decrease?\n\nc. [1 point] Writhing in fury at Judy’s subterfuge, Professor Chen tasks his understudy Jason, whose research background is rooted in agriculture, with determining what other classes of hormones cause Drosera leaves to curl. Fiddling with his earrings, Jason hypothesizes that a chemical gradient along the abaxial and adaxial surfaces is inducing curling. What phytohormone is likely distributed along this gradient?\n\nd. [2 point] Leaving no stone unturned, Jason records in his sprout-standing detailed notes that Drosera leaves always bend adaxially no matter where the leaves are stimulated. Do you expect the upper or lower surface of curled leaves to have a lower pH? Explain your reasoning.\n\n**4.** [4 points] Larry, ever the peacemaker, resolves to restore tranquil-leaf-ty to the Zei and Chen labs and organizes a joint lab outing to the California Sierra Nevadas, where there are native Drosera rotundifolia and Drosera anglica. On the trip, Professor Zei takes many photos of native plant species that the intrepid trail guide, Kylari, points out, but after the trip, Larry and Judy notice that they are all unlabeled! Help them match the pictures below to the correct plant family. A list of plant families is provided below. Family names may be used more than once or not at all. Plant Family Word Bank: Amaryllidaceae, Araceae, Arecaceae, Asteraceae, Brassicaceae, Bromeliaceae, Cactaceae, Cyperaceae, Euphorbiaceae, Fabaceae, Lamiaceae, Liliaceae, Magnoliaceae, Malvaceae, Myrtaceae, Orchidaceae, Poaceae, Ranunculaceae, Rosaceae, Rubiaceae, Solanaceae\n\n![2023 semifinal, response CIV, exhibit 67-1](/mocks/semifinals/23-67-1.webp)\n\nFigure CIV 5a. Photo credit: Nicholas Wei\n\n![2023 semifinal, response CIV, exhibit 67-2](/mocks/semifinals/23-67-2.webp)\n\nFigure CIV 5b. Photo credit: Nicholas Wei\n\n![2023 semifinal, response CIV, exhibit 68-1](/mocks/semifinals/23-68-1.webp)\n\nFigure CIV 5c. Photo credit: Nicholas Wei\n\n![2023 semifinal, response CIV, exhibit 68-2](/mocks/semifinals/23-68-2.webp)\n\nFigure CIV 5d. Photo credit: Nicholas Wei\n\n![2023 semifinal, response CIV, exhibit 69-1](/mocks/semifinals/23-69-1.webp)\n\nFigure CIV 5e. Photo credit: Nicholas Wei\n\n![2023 semifinal, response CIV, exhibit 69-2](/mocks/semifinals/23-69-2.webp)\n\nFigure CIV 5f. Photo credit: Nicholas Wei\n\n![2023 semifinal, response CIV, exhibit 70-1](/mocks/semifinals/23-70-1.webp)\n\nFigure CIV 5g. Photo credit: Walter Siegmund\n\n![2023 semifinal, response CIV, exhibit 70-2](/mocks/semifinals/23-70-2.webp)\n\nFigure CIV 5h. Photo Credit: Nicholas Wei",
    explanation: "1. B is a plausible outgroup because of the two whorls of three perianth parts and the three-part center. The diagrams alone cannot establish ancestry.\n\n2. Traps cost carbon and displace photosynthetic tissue. In dim light extra prey nutrients yield less additional fixed carbon, so the optimum shifts toward less investment and the peak falls.\n\n3. Wounding suggests jasmonates. A glutamate-linked electrical response can raise cytosolic calcium. An auxin gradient can promote wall acidification and elongation. For an upward curl, the lower, outer surface must extend farther and should have the lower wall pH under this model.\n\n4. Suggested identifications in photo order are Asteraceae, Fabaceae, Liliaceae, Brassicaceae, a possible bilobed Brassicaceae fruit, Poaceae, Ranunculaceae and Rosaceae. Check the uncertain fruit and the last flower against a specimen key. A composite head, a lupine raceme and a spurred columbine are especially useful landmarks.",
  },
]
