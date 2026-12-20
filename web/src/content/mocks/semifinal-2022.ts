import type { SemifinalEntry } from './semifinals'

export const entries2022: SemifinalEntry[] = [
  {
    label: '1', points: 1, format: 'single', key: 'b',
    prompt: "The spontaneous alkylation of Guanosine to 7-Methylguanosine is corrected by which of following repair mechanisms? Assume alkylation does not distort the double helix or occur during DNA replication.",
    choices: ["Nucleotide Excision Repair (NER).", "Base Excision Repair (BER).", "Non-Homologous End Joining (NHEJ).", "Mismatch Excision Repair (MER).", "Homologous Recombination."],
  },
  {
    label: '2', points: 1, format: 'single', key: 'a',
    prompt: "Hormones act on cells via two major pathways: they can either bind to cell-surface receptors to trigger cascade signals, or directly activate cells by passing through the cell membrane and binding to an intracellular receptor. Which one of the following hormones can enter cells through plasma membrane?",
    choices: ["Glucocortisol.", "Growth hormone.", "Triiodothyronine (T3).", "Melatonin (N-acetyl-5-methoxy tryptamine).", "Oxytocin."],
  },
  {
    label: '3', points: 1, format: 'single', key: 'b',
    prompt: "Dr. Paul Smith is attempting to sequence a mystery protein from a bacterium. He finds that this protein has 122 amino acids, with only basic amino acids from residues 21-40. However, his sequencer broke so he decided to use a computer to find all the possible sequences. How many possible sequences are there for this protein?",
    choices: ["2²⁰ x 20¹⁰².", "3²⁰ x 20¹⁰².", "5²⁰ x 20¹⁰².", "20¹⁰².", "20¹²²."],
  },
  {
    label: '4', points: 1, format: 'single', key: 'c',
    prompt: "Which of the following microscopes would be MOST suitable for visualizing cisternae in the Golgi apparatus?",
    choices: ["Phase contrast microscope.", "Scanning electron microscope.", "Transmission electron microscopy.", "Confocal microscopy.", "Differential interference contrast microscopy."],
  },
  {
    label: '5', points: 1, format: 'single', key: 'e',
    prompt: "Parvovirus B19 is a single-stranded DNA virus that uniquely infects human erythroid progenitor cells. The ability of Parvovirus B19 to infect erythroid progenitor cells implies that the erythroid progenitor cells:",
    choices: ["Are likely to be nucleated and derived from a common lymphoid progenitor.", "Share DNA sequence homology with the virus.", "Are from the myeloid lineage and will differentiate into monocytes.", "Are derived from a totipotent stem cell in the blood.", "Express a surface protein that serves as a receptor for viral entry."],
  },
  {
    label: '6', points: 1, format: 'single', key: 'c',
    prompt: "Glycolysis, the tricarboxylic acid cycle, and the electron transport chain are processes that are ubiquitous in many organisms. If a mutation renders DHAP and G3P isomerase inactive, how many net ATP molecules will be produced at the end of glycolysis?",
    choices: ["-2.", "-1.", "0.", "1.", "2."],
  },
  {
    label: '7', points: 1, format: 'single', key: 'a',
    prompt: "You are a molecular biologist studying a DNA sample of unknown human origin. After running a set of common assays, you find a distinguishing factor of this sample is that it is highly enriched for CpG islands. From this observation, which of the following DNA structures is likely to be highly represented within this sample?",
    choices: ["Gene promoters.", "Splice sites.", "5′ UTR.", "3′ UTR.", "Transposable element."],
  },
  {
    label: '8', points: 1, format: 'single', key: 'a',
    prompt: "In 2004, Princeton’s Rose Lab elucidated a yeast mating mechanism by which the organism undergoes morphological changes—yeast fanatics might recognize these changes as “shmoo-building.” This signal cascade involves a series of receptors, signaling proteins, and structural proteins. Which of the following mutations would NOT inhibit the formation of these “shmoos” in yeast?",
    choices: ["Constitutively active G protein.", "Mutation in Fus3 plasma membrane localization signal.", "Deletion of Formin gene.", "Constitutively active phosphatase.", "Mutation in actin that prevents polymerization."],
  },
  {
    label: '9', points: 1, format: 'single', key: 'd',
    prompt: "What would be the expected result of depolarizing (i.e., holding membrane voltage at 0) an axon bathed in Na⁺-free (Na⁺ replaced by the non-permeating cation choline) seawater?",
    choices: ["The ionic current would be like a normal depolarization event.", "There would be no ionic current initially, but the later outward ionic current would be unaffected.", "There would be no ionic current at all.", "The initial ionic current would be outward, and it would be augmented by a second outward current.", "The initial ionic current would be outward, and the second current would be inward."],
  },
  {
    label: '10', points: 1, format: 'single', key: 'b',
    prompt: "Human metabolism depends on highly regulated acid-base chemistry. Using your knowledge of amino acids and mitochondrial structure, rank the following values from lowest to highest (increasing order):\n\nI. pKa of arginine side chain.\n\nII. pKa of lysine side chain.\n\nIII. pKa of tyrosine carboxyl group.\n\nIV. pH of mitochondrial intermembrane space.\n\nV. pH of mitochondrial matrix.",
    choices: ["I, II, V, IV, III.", "III, IV, V, II, I.", "III, V, IV, II, I.", "III, V, IV, I, II.", "I, V, IV, II, III."],
  },
  {
    label: '11', points: 1, format: 'single', key: 'b',
    prompt: "Which of the following bacterial genetic processes would be most affected by a loss of function mutation in the Mob relaxase protein?",
    choices: ["Binary fission.", "Conjugation.", "Transformation.", "Transduction.", "Transposition."],
  },
  {
    label: '12', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following best explains why we should not expect 3' to 5' DNA polymerases to be as common as 5' to 3' polymerases?",
    choices: ["The energetic driver of DNA polymerization is hydrolysis of the triphosphate moiety in dNTPs. This cleavage does not occur if a dNTP is added to the 5' end of a strand.", "The energetic driver of DNA polymerization is hydrolysis of ATP. It is unfavorable for this to happen near an existing triphosphate group.", "Primers synthesized by most RNA primases do not have a 5'-triphosphate moiety. Therefore, they cannot be extended by a 3' to 5' polymerase.", "DNA ligase would be unable to join Okazaki fragments produced by a 3' to 5'. polymerase due to the lack of a triphosphate moiety at the gaps.", "If a 3' to 5' polymerase adds the wrong nucleotide and then subsequently removes it, the 5' end will lack a triphosphate moiety. Thus, the strand can no longer be extended."],
  },
  {
    label: '13', points: 1, format: 'single', key: 'e',
    prompt: "Vernalization is a process where plants are exposed to cold temperatures for a certain period to accelerate flowering. Two genes, Flowering Locus C(FLC) and FRIGIDA (FRI) locus, are involved in the vernalization response. FLC inhibits certain floral activators involved in flowering and FRI is required to express FLC. Which of the following strategies is NOT a valid method a plant could use to induce flowering?",
    choices: ["Producing a miRNA that is complementary to the 5' untranslated region of FRI mRNA.", "Producing a miRNA that is complementary to the Kozak consensus sequence of FLC.", "Methylating the promoter of the FLC gene.", "Tagging FRI with ubiquitin, a protein recognized by proteasomes.", "Acetylating the histones around the FLC gene."],
  },
  {
    label: '14', points: 1, format: 'single', key: 'c',
    prompt: "Which of the following is NOT a difference between linear and cyclic electron flow in the light-dependent reactions of photosynthesis?",
    choices: ["Photosystem II is only involved in linear electron flow.", "NADPH is only made in linear electron flow.", "Ferredoxin is only involved in cyclic electron flow.", "Some organisms only have one photosystem and perform cyclic electron flow to generate ATP.", "Both use the electron transport chain that moves protons into the thylakoid."],
  },
  {
    label: '15', points: 1, format: 'single', key: 'e',
    prompt: "You are conducting experiments on the effect of light on germination in lettuce seeds. You place 10 seeds in 10 separate petri dishes and expose the seeds to brief periods of random sequences of red (R) and far-red (FR) light. Five days later, you count the number of seeds that have germinated with each treatment. If the germination rate is more than 90%, you know that…",
    choices: ["The first light exposure in the sequence was far-red.", "There were more red exposures in the sequence than far-red.", "The first light exposure in the sequence was red.", "The last light exposure in the sequence was far-red.", "The last light exposure in the sequence was red."],
  },
  {
    label: '16', points: 1, format: 'single', key: 'c',
    prompt: "Which of the following describes the location of the endodermis in the Casparian strip?",
    choices: ["Lining periclinal primary walls.", "Lining periclinal secondary walls.", "Lining anticlinal primary walls.", "Lining anticlinal secondary walls.", "None of the above."],
  },
  {
    label: '17', points: 1, format: 'single', key: 'd',
    prompt: "Which of the following statements is NOT TRUE regarding the plant life cycle?",
    choices: ["All plants except seed plants have a homosporous life cycle.", "Moss have a dominant gametophytic stage and short sporophyte stage.", "Rosaceae have a diplontic life cycle.", "Alternation of Generation refers to the life cycle of a few complex plants.", "Most ferns are homosporous."],
  },
  {
    label: '18', points: 1, format: 'single', key: 'd',
    prompt: "You genetically modify a plant such that red light is unable to convert Pr into Pfr. Otherwise, the Pr functions properly. Which property below would you expect this plant to exhibit?",
    choices: ["Seeds of this plant will germinate upon exposure to red light.", "Seeds of this plant will germinate upon exposure to far-red light.", "The plant will branch out more and produce more leaves even in the presence of shade.", "The plant will allocate most resources towards growing taller even in the presence of excess sunlight.", "The plant will not survive."],
  },
  {
    label: '19', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following statements is FALSE about gymnosperms?",
    choices: ["Ginkgo biloba is a gymnosperm.", "Gymnosperms are heterosporous.", "The sporophyte is dominant in gymnosperms.", "The male gametophyte is found inside the pollen grain.", "Gymnosperms megasporangia are surrounded by two integuments."],
  },
  {
    label: '20', points: 1, format: 'single', key: 'b',
    prompt: "Which of the following nutrients would you LEAST expect chlorosis to be a symptom in plants?",
    choices: ["Nitrogen.", "Phosphorus.", "Iron.", "Manganese.", "Nickel."],
  },
  {
    label: '21', points: 1, format: 'single', key: 'e',
    prompt: "Which of the following processes is NOT regulated in some fashion by auxins?",
    choices: ["Phototropism.", "Gravitropism.", "Cell Elongation and Growth.", "Shoot/Root Ratio.", "Salicylic acid synthesis."],
  },
  {
    label: '22', points: 1, format: 'single', key: 'd',
    prompt: "What is an example of hemostasis?",
    choices: ["Perspiration on a hot day.", "Antidiuretic hormone production.", "Glucagon-stimulated glycogenolysis.", "Blood clotting from a knife cut.", "Dilated pupils in a dark room."],
  },
  {
    label: '23', points: 1, format: 'single', key: 'e',
    prompt: "The blood-brain barrier describes a type of microvasculature in the brain that tightly regulates the movement of solutes and water across the blood vessel wall. Which three cell types primarily compose the blood-brain barrier?",
    choices: ["Endothelial cells, interneurons, and podocytes.", "Interneurons, astrocytes, and podocytes.", "Endothelial cells, podocytes, and astrocytes.", "Interneurons, pericytes, and astrocytes.", "Endothelial cells, pericytes, and astrocytes."],
  },
  {
    label: '24', points: 1, format: 'single', key: 'e',
    prompt: "You receive a sample of urine from an unknown animal. Osmolarity tests indicate that the urine has an osmolality of 3,200 mOsm/L. Which one of the following statements is most likely to be TRUE? The animal:",
    choices: ["Is a bird.", "Is frugivorous.", "Lives in a lentic system.", "Lacks antidiuretic hormone (ADH).", "Burrows in the ground."],
  },
  {
    label: '25', points: 1, format: 'single', key: 'b',
    prompt: "Which of the following pieces of nucleic acid is most likely to be present in both a human red blood cell (circulating erythrocyte) and an epidermal leaf cell from an oak tree?",
    choices: ["DNA coding for RNA polymerase II.", "mRNA coding for glyceraldehyde 3-phosphate dehydrogenase.", "DNA coding for topoisomerase 2.", "DNA coding for hemoglobin.", "mRNA coding for ribulose-1,5-bisphosphate carboxylase-oxygenase."],
  },
  {
    label: '26', points: 1, format: 'single', key: 'b',
    prompt: "In 2090, a human population is found that is resistant to HIV due to a mutation interfering with HIV entry. Mutations in which of the following genes could be responsible for HIV resistance in this population?",
    choices: ["CD8, which encodes a T cell co-receptor.", "CCR5, which encodes a chemokine co-receptor.", "HLA-DP, which encodes part of the MHC-II complex.", "Pol, which encodes reverse transcriptase and integrase.", "Env, which encodes gp120."],
  },
  {
    label: '27', points: 1, format: 'single', key: 'a',
    prompt: "Which of the following cell surface proteins would be most useful in differentiating between normal cells and infected cells?",
    choices: ["MHC I.", "MHC II.", "CD4.", "CD8.", "TLR4."],
  },
  {
    label: '28', points: 1, format: 'single', key: 'e',
    prompt: "Which matches a classical encapsulated mechanoreceptor with its sensation?",
    choices: ["Meissner’s corpuscle; texture and shape.", "Merkel disc; stretch.", "Ruffini ending; light touch.", "Vanilloid receptor; capsaicin.", "Pacinian corpuscle; high-frequency vibration."],
  },
  {
    label: '29', points: 1, format: 'single', key: 'e',
    prompt: "A defect in which of the following structures is primarily responsible for situs inversus, which results in flipped positioning of organs in relation to each other?",
    choices: ["Trophoblast.", "Chorionic villi.", "Somites.", "Bronchiole.", "Cilium."],
  },
  {
    label: '30', points: 1, format: 'single', key: 'e',
    prompt: "Myelinated axons conduct action potentials without decrement, but when myelinated axons lose myelin in demyelinating diseases, conduction of action potentials is blocked. Which of the following does not play a role in this difference between demyelinated (i.e., previously myelinated) and unmyelinated (i.e., never myelinated) axons?",
    choices: ["Transmembrane current flow in a demyelinated axon is no longer restricted to the nodes of Ranvier.", "Action potentials in myelinated axons can only be generated at the nodes of Ranvier.", "Unmyelinated axons generate action potentials along their entire length.", "Schwann cells increase resistance of the axon.", "Myelinated axons have a higher conduction velocity."],
  },
  {
    label: '31', points: 1, format: 'single', key: 'e',
    prompt: "Omeprazole is used to treat certain conditions where there is too much acid in the stomach which causes gastric reflux and stomach ulcers by inhibiting hydrogen ion release from parietal cells during digestion. During a summer internship, you found a patient, who accidentally took an excessive dose of omeprazole. What aspect of digestion will change because of this action?",
    choices: ["Chief cells will diminish release of gastrin.", "Hydrochloric acid will diminish and understimulate the release of pepsinogen from parietal cells to initiate acid hydrolysis.", "Secretin release will become excessive and will overstimulate the release of bicarbonate solution from the pancreas.", "Gastrin release will diminish, which in turn will under stimulate the release of chymotrypsin and trypsin from the pancreas.", "Hydrochloric acid release will be diminished, reducing the number of proteins digested by pepsin."],
  },
  {
    label: '32', points: 1, format: 'single', key: 'e',
    prompt: "Natural killer cells are most similar to ________________ in that they ___________________.",
    choices: ["Effector B cells; can secrete antibodies.", "Dendritic cells; are professional antigen presenting cells", "Neutrophils; can secrete copious number of inflammatory cytokines.", "Helper T cells; can activate other immune cells, such as B cells and cytotoxic T cells.", "Cytotoxic T cells; can secrete cytolytic molecules, such as granzymes and perforins."],
  },
  {
    label: '33', points: 1, format: 'single', key: 'd',
    prompt: "In T cells, CD4 and CD8 molecules are important because:",
    choices: ["They are co-expressed by professional antigen presenting cells.", "They participate in the formation of membrane attack complex.", "CD4 is a co-receptor for MHC Class I, whereas CD8 is a coreceptor for MHC Class II.", "They help to stabilize the binding of T-Cell Receptors to MHC molecules during peptide antigen recognition.", "They are intracellular proteins that play roles during peptide loading into MHC molecules."],
  },
  {
    label: '34', points: 1, format: 'single', key: 'd',
    prompt: "Certain members of the Toll Like Receptors (TLRs) are trafficked to the endosome expressed within vesicles, rather than the plasma membrane. Which of the following molecules will be recognized by TLRs located in endosomes, rather than TLRs located at the cell surface?",
    choices: ["Peptidoglycan.", "Lipomannan.", "Lipopolysaccharide.", "dsRNA.", "Lipoteichoic acid."],
  },
  {
    label: '35', points: 1, format: 'single', key: 'd',
    prompt: "Which of the following does NOT occur when humans adapt to high altitudes?",
    choices: ["A decrease in pulmonary vascular resistance.", "Increased secretion of erythropoietin.", "Hyperventilation.", "A decreased [2,3-BPG] in the blood.", "Increased arterial pH."],
  },
  {
    label: '36', points: 1, format: 'single', key: 'a',
    prompt: "Identify the option that explains how cancer cells may metastasize from their primary site to form secondary tumors.",
    choices: ["Cancer cells secrete proteases that degrade the basement membrane and extracellular matrix.", "Cancer cells exhibit apical-basal polarity, which enables tissue invasion and intravasation into blood vessels.", "Cancer cells show increased expression of the Snail transcription factor that promotes the expression of cadherin, a cell-cell tight junction protein.", "Cancer cells have homozygous loss-of-function mutations in the RB tumor retinoblastoma protein that normally inhibits the G1/S transition.", "Cancer cells upregulate MHC-I to mimic normal cells and evade detection by the immune system."],
  },
  {
    label: '37', points: 1, format: 'single', key: 'b',
    prompt: "Which of the following behaviors is NOT an example of important features of parasitoid lifestyle?",
    choices: ["Manipulating the host behavior to take care of the brood.", "Killing the host quickly so that its immune system does not kill the larvae.", "Hiding the host somewhere safe from other predators.", "Paralyzing the host to stop self-grooming behaviors.", "Injecting eggs into the body of the host instead of on its body’s external surface so that eggs won’t die off."],
  },
  {
    label: '38', points: 1, format: 'single', key: 'b',
    prompt: "Use this information for Question 38-40. Gray catbirds (Dumetella carolinensis) are maintained in an exterior cage. They are released to determine the direction they will migrate for various experiments and manipulations below. Use the following answers for the three sets of experiments/manipulations below:\n\nAt 9 AM, the migratory direction of the gray catbird is south. It remains outdoors so that the sun is visible throughout the day and is retested at 3 PM, what direction would one expect it to migrate?",
    choices: ["North", "South", "East", "West", "Northeast"],
  },
  {
    label: '39', points: 1, format: 'single', key: 'b',
    prompt: "Use this information for Question 38-40. Gray catbirds (Dumetella carolinensis) are maintained in an exterior cage. They are released to determine the direction they will migrate for various experiments and manipulations below. Use the following answers for the three sets of experiments/manipulations below:\n\n**Context from question 38**\n\nAt 9 AM, the migratory direction of the gray catbird is south.\n\n**Question 39**\n\nAt 9 AM, the bird in Question 38 is tested again, but this time is immediately placed in a light-tight black box for a day so that it cannot see the sun. At 3 PM, it is tested in the sun. Which direction would one expect it to migrate?",
    choices: ["North", "South", "East", "West", "Northeast"],
  },
  {
    label: '40', points: 1, format: 'single', key: 'b',
    prompt: "Use this information for Question 38-40. Gray catbirds (Dumetella carolinensis) are maintained in an exterior cage. They are released to determine the direction they will migrate for various experiments and manipulations below. Use the following answers for the three sets of experiments/manipulations below:\n\n**Context from question 38**\n\nAt 9 AM, the migratory direction of the gray catbird is south.\n\n**Question 40**\n\nDuring this testing period, several birds are born in the exterior cage. Please note the birds have never flown. Assuming that these birds are native to the region of the exterior cage, what direction would one expect them to go when released to the normal daytime sky?",
    choices: ["North", "South", "East", "West", "Northeast"],
  },
  {
    label: '41', points: 1, format: 'single', key: 'c',
    prompt: "In squirrels, tail stripes are controlled by the gene Stripey (S). A female with two mutant alleles of the gene (s/s) has no tail stripe. She is mated with a true-breeding male with a tail stripe (S/S). All their offspring have striped tails. A different true-breeding female, with a tail stripe (S/S) is mated with a male that has no tail stripe (s/s). All the resulting offspring have tails with no stripe. How can you explain this pattern of inheritance?",
    choices: ["Incomplete dominance.", "Incomplete penetrance.", "Epigenetic imprinting.", "Maternal effect.", "Complementation."],
    explanation: "The published key marks C with an asterisk. The sheet gives no footnote for the asterisk.",
  },
  {
    label: '42', points: 1, format: 'multiple', key: 'a',
    prompt: "A certain dominant-recessive trait in fruit flies, Judson, exhibits frequency-dependent selection: the normalized fitness (i.e., sum of all fitness equals 1) of the dominant phenotype can be described as 0.6 * (1-p), where p is the frequency of the dominant allele. Assuming all generations arise from random mating, choose ALL the following frequencies with the dominant allele that will result in an increase in the dominant allele frequency in the next generation.",
    choices: ["0.10.", "0.20.", "0.30.", "0.40.", "0.50."],
  },
  {
    label: '43', points: 1, format: 'single', key: 'c',
    prompt: "Albert is studying tryptophan synthesis in yeast. To do this, he finds 6 different mutant strains of yeast that cannot synthesize tryptophan. He crosses these strains and determines if the offspring can live on minimal medium without tryptophan. He gets the results shown below:\n\n![2022 semifinal, question 43, exhibit 12-1](/mocks/semifinals/22-12-1.webp)\n\nTable 1: Survival test of the yeast strains. Wild Type (+), unable to live on minimal media (black); able to live on minimal media (white). According to this experiment, what is the minimum number of genes that could be involved in tryptophan synthesis in yeast?",
    choices: ["1.", "2.", "3.", "4.", "5."],
  },
  {
    label: '44', points: 1, format: 'single', key: 'a',
    prompt: "On average, what type of mutation do you expect would be subjected to natural selection?",
    choices: ["Non-synonymous because these mutations result in phenotypic changes.", "Synonymous because these mutations result in phenotypic changes.", "Non-synonymous because the exome codes for proteins.", "Synonymous because the exome codes for proteins.", "Synonymous because non-synonymous mutations result in disease."],
  },
  {
    label: '45', points: 1, format: 'single', key: 'e',
    prompt: "Catherine has just been diagnosed with an extremely rare genetic condition, SUPERSPEEDREADER, that is inherited in an autosomal recessive pattern with full penetrance and causes affected individuals to read twice as fast as the average person. Catherine now believes that there is an 80% chance that her father also had SUPERSPEEDREADER, and an 80% chance that her mother also had SUPERSPEEDREADER. Based on this estimation, what is the chance that Catherine’s brother has SUPERSPEEDREADER?",
    choices: ["45%.", "56%.", "63%.", "72%.", "81%."],
  },
  {
    label: '46', points: 1, format: 'single', key: 'c',
    prompt: "Squirrel monkeys have a recessive mutation that results in blue eyes like mirror-clear pools of water (B/b). Wild type eyes are brown. They also have a recessive mutation that results in batwings (that’s where the Wicked Witch of the West gets her pets) (W/w). Wild type monkeys are wingless. A true breeding winged, brown-eyed male mates with a true breeding wingless, blue-eyed female to produce all heterozygous wingless, brown-eyed offspring. What would you expect to be the phenotypic ratio if the F1 heterozygotes are crossed and the genes are entirely linked?",
    choices: ["1:1.", "3:1.", "1:2:1.", "9:3:3:1.", "1:4:6:4:1."],
  },
  {
    label: '47', points: 1, format: 'single', key: 'b',
    prompt: "A large population of aliens from the planet Zonkloxis has a mean height of 25cm (they are little aliens!) with a range between 10cm-40cm. Running out of resources on their home planet, the aliens move to the plant Vortrox. After one year, the aliens have a mean height of 20 cm and a range between 10cm-40cm. Two years after their move to Vortrox, a meteorite crash introduces a species of alien rhino to Vortrox. This species of rhino is 25cm tall (they are small rhinos, too!) with fixed eyes that stare straight ahead, just like the aliens. The rhino charges and tramples any other organism that makes direct eye contact with it. As a result, our initial alien population begins to change as some of the medium-height aliens are helplessly trampled. What type of selection was the population under I) One year after moving to Vortrox and II) after the rhinos appeared?",
    choices: ["I) Disruptive, II) Stabilizing.", "I) Directional, II) Disruptive.", "I) Stabilizing, II) Directional.", "I) Directional, II) Directional.", "I) Stabilizing, II) Disruptive."],
  },
  {
    label: '48', points: 1, format: 'single', key: 'd',
    prompt: "Two albino flies are mated and produce all black (wild type) offspring. Which of the following I) explain this pattern of inheritance and II) correctly predict the fraction of albino offspring if two of the black F1 offspring are mated?",
    choices: ["I) Recessive epistasis II) 1:16.", "I) Recessive epistasis II) 3:16.", "I) Recessive epistasis II) 1:4.", "I) Complementation II) 7:16.", "I) Complementation II) 1:16."],
  },
  {
    label: '49', points: 1, format: 'single', key: 'd',
    prompt: "Your roommate Jason has discovered a new strain of Drosophila that differs from the laboratory strain of Drosophila melanogaster by a 15kb insertion from an unknown source into Chromosome 2. In this 15kb region, only one likely potential gene has been identified. However, Jason has noticed phenotypic distinctions X, Y, and Z in all organisms between the new strain of Drosophila and the laboratory strain. Which of the following mechanisms could possibly explain the differences?",
    choices: ["Alternative RNA splicing of the insertion results in separate protein products which individually cause phenotypes X, Y, and Z.", "The insertion results in the formation of snRNA, which cause off-target effects throughout the organism.", "Proteins in pathways responsible for phenotypes X, Y, and Z are epistatic to a protein product of the insertion.", "A and B only.", "A, B, and C."],
  },
  {
    label: '50', points: 1, format: 'single', key: 'e',
    prompt: "In which of the following circumstances could the Hardy-Weinberg equilibrium be properly used as an appropriate null model? (Note: some gene names are hypothetical)",
    choices: ["The occurrence of a twisting phenotype controlled by the gene crk2 in Caenorhabditis elegans (C. elegans), a roundworm where hermaphroditic individuals can mate with self or males.", "The frequency of an antibiotic resistance gene kanR in E. coli without drug selection.", "The diversity in various plumage colorations in Paradisaea decora, the Goldie’s bird-of-paradise.", "The blood types of residents of the Caribbean Island Aruba.", "The Hardy-Weinberg equilibrium cannot be used as a null model for any of the above."],
  },
  {
    label: '51', points: 1, format: 'multiple', key: 'a',
    prompt: "Which of the following statements are TRUE about sex-linked genes? SELECT ALL THAT APPLY.",
    choices: ["Some male humans can have a recessive allele for a X-linked recessive phenotype and not exhibit the phenotype.", "Female progeny are required to determine whether a phenotype is X-linked dominant or a mitochondrial defect in humans.", "Y-linked genes only occur in species where the Y chromosome is necessary for male sex determination.", "An adolescent lethal Y-linked allele can be propagated in humans.", "Both male and female progeny are required to determine whether a phenotype is X-linked incomplete dominant or Y-linked."],
  },
  {
    label: '52', points: 1, format: 'single', key: 'd',
    prompt: "Which of these traits is likely to have evolved through genetic drift?",
    choices: ["Body color in birds of paradise.", "Body color in polar bears.", "Body color in jungle frogs.", "Body color in cave fish.", "Body color in humans."],
  },
  {
    label: '53', points: 1, format: 'single', key: 'c',
    prompt: "A population of humans has 350 men and 250 women. However, 25 of these men are sterile. What is the effective population size?",
    choices: ["500.", "533.33.", "565.22.", "583.33.", "600."],
  },
  {
    label: '54', points: 1, format: 'single', key: 'd',
    prompt: "You decide to perform a mark and recapture an ant population. You capture 100 ants and tag them then release them back in the wild. These marked ants are more susceptible to predation. A month later, you capture 50 ants and 6 of them are marked. Which choice correctly describes the ant population?",
    choices: ["Estimated population size is 667 which is an underestimate.", "Estimated population size is 667 which is an overestimate.", "Estimated population size is 833 which is an underestimate.", "Estimated population size is 833 which is an overestimate.", "Estimated population size is 5000 which is an overestimate."],
  },
  {
    label: '55', points: 1, format: 'single', key: 'c',
    prompt: "A seal and six of its pups are being hunted by a polar bear. Without any intervention, the seal and its pups each have a 5/8 chance of surviving. Instead, the seal chooses to sacrifice itself, increasing the chance that its pups survive. If the seal acted to maximize its reproductive success through kin selection, what is the minimum new average chance that each of its pups survives?",
    choices: ["3/4.", "4/5.", "5/6.", "6/7.", "1."],
  },
  {
    label: '56', points: 1, format: 'single', key: 'c',
    prompt: "You find a new ant species that has workers that have brightly colored abdomens but queens and males that have inconspicuously colored abdomens. What is the most likely reason for this trait to have evolved?",
    choices: ["Sexual selection.", "Signaling in the nest.", "Aposematic coloration.", "Batesian mimicry (ants mimicking a local peacock spider).", "Light absorption for symbiotic bacteria."],
  },
  {
    label: '57', points: 1, format: 'single', key: 'e',
    prompt: "Dr. Alejandro Kacelnik closely studied the optimal foraging behavior of starlings. You are studying two populations of starlings, located at different distances from a patch of prey. Which of the following is TRUE?",
    choices: ["The starlings will experience diminishing returns in optimal load only up to a certain searching time.", "The starlings with a longer travel time will have a shorter gross searching time compared to the starlings with a shorter travel time.", "The starlings with a longer travel time will have a greater load to searching time ratio compared to the starlings with a shorter travel time.", "The starlings with the shorter travel time will have two optimal loads, while the starlings with a longer travel time will only have one.", "The starlings will optimize behavior to maximize their net rate of energy gain."],
  },
  {
    label: '58', points: 1, format: 'single', key: 'd',
    prompt: "Sporogony in all the parasites that belong to the same phylum as Toxoplasma requires:",
    choices: ["Environmental cues.", "Blood.", "Different stimuli in the salivary glands of the definitive host.", "Gametogony.", "Binary fission."],
  },
  {
    label: '59', points: 1, format: 'single', key: 'b',
    prompt: "Since both Staphylococcus aureus and our cells possess ribosomes, how is it possible to use antibiotics against the ribosomes when treating infections caused by this bacterium?",
    choices: ["The eukaryotic ribosomes are 70S whereas the prokaryotic ones are 80S.", "The prokaryotes have 70S ribosomes and eukaryotes have 80S cytoplasmic ribosomes.", "The ribosomes present in the mitochondria are 70S whereas the prokaryotic ribosomes are 80S.", "Prokaryotes do not possess a rough endoplasmic reticulum.", "Ribosomes are unnecessary in humans."],
  },
  {
    label: '60', points: 1, format: 'single', key: 'b',
    prompt: "Bootstrapping is a statistical method of randomly sampling your dataset, often with the goal of creating 95% confidence intervals. What do phylogenetic bootstrapping values indicate?",
    choices: ["Estimates of the posterior probability of branches in a phylogenetic tree by sampling with replacement.", "Estimates of the confidence of branches in a phylogenetic tree by sampling with replacement.", "Estimates of the posterior probability of branches in a phylogenetic tree by sampling without replacement.", "Estimates of the confidence of branches in a phylogenetic tree by sampling without replacement.", "Estimates of the confidence in the time since two species diverged by sampling without replacement."],
  },
  {
    label: '61', points: 2, format: 'multiple', key: 'ad',
    prompt: "In which method below would you be particularly nervous about RNAse contamination? Consider the full process, from native tissue to data readout.",
    choices: ["RT-qPCR.", "Giemsa banding.", "Southern blot.", "Gene expression microarray.", "Western Blot."],
  },
  {
    label: '62', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Your collaborator sends you a plasmid for a gene you are studying. This plasmid was made by a student 15 years ago, so he doesn’t have a plasmid map. All he told you is the 500-base pair (bp) gene is flanked by two enzyme cleavage sites and he provided the sequence below. [The printed exam shows a gel but no DNA sequence.] Since there are already three enzymes in your lab, you decide to digest the fragment and run the products on a gel.\n\n![2022 semifinal, question 62, exhibit 19-1](/mocks/semifinals/22-19-1.webp)\n\nFigure 1: Gel image for the digested plasmid. Created using Biorender.com Select all that apply:",
    choices: ["The enzyme cleavage sites are specific to BamHI.", "The duplicate enzyme cleavage sites flanking the gene would result in bi-directional insertion.", "The gel results indicate there is a third NotI cleavage site somewhere in the plasmid.", "There is not a SacI cleavage site on the plasmid.", "The reaction with BamHI was allowed to proceed for too long."],
  },
  {
    label: '63', points: 2, format: 'single', key: 'b',
    prompt: "What are the two nested elements in endonuclease gene drives?",
    choices: ["Cas9 protein and payload gene.", "Endonuclease and guide RNA.", "Cas9 protein and endonuclease.", "Endonuclease and payload gene.", "Guide RNA and payload gene."],
  },
  {
    label: '64', points: 2, format: 'single', key: 'c',
    prompt: "The following information will be used for Question 64-67. You are a scientist working for the American Institute of Virology Research (AIVR) who has been assigned to study a virus that is causing an epidemic in the town of Rock Valley, NY. The epidemic started a week ago. All you know, according to the local physicians and epidemiologists, is that the patients develop sudden fever, tiredness, followed by yellowing of the skin and eyes. No one knows for sure where the virus came from, or potential treatments. The first thing you do is to collect samples to identify the virus. You collect serum, plasma, nasal swab, saliva, urine, and stool samples from 20 individuals that have an active infection (symptomatic), 20 individuals that recovered from the infection, and 20 individuals that claim they have never been infected, as a control. You extract DNA and RNA from your samples. The director of the AIVR suggests that the outbreak may be caused by a hepatitis virus, due to the symptoms of the affected individuals. You start by screening all the samples for Hepatitis A, B, and C.\n\nHepatitis A and C are RNA viruses, whereas hepatitis B is a DNA virus. You have the specific primers and probes for molecular amplification of all these viruses. What technique(s) would you use to amplify the genetic material of the viruses?",
    choices: ["PCR (Polymerase Chain Reaction).", "RT-PCR (reverse transcriptase PCR).", "PCR for hepatitis B and RT-PCR for hepatitis A and C.", "PCR for hepatitis A and C and RT-PCR for hepatitis B.", "A and B for all the viruses."],
  },
  {
    label: '65', points: 2, format: 'single', key: 'a',
    prompt: "The following information will be used for Question 64-67. You are a scientist working for the American Institute of Virology Research (AIVR) who has been assigned to study a virus that is causing an epidemic in the town of Rock Valley, NY. The epidemic started a week ago. All you know, according to the local physicians and epidemiologists, is that the patients develop sudden fever, tiredness, followed by yellowing of the skin and eyes. No one knows for sure where the virus came from, or potential treatments. The first thing you do is to collect samples to identify the virus. You collect serum, plasma, nasal swab, saliva, urine, and stool samples from 20 individuals that have an active infection (symptomatic), 20 individuals that recovered from the infection, and 20 individuals that claim they have never been infected, as a control. You extract DNA and RNA from your samples. The director of the AIVR suggests that the outbreak may be caused by a hepatitis virus, due to the symptoms of the affected individuals. You start by screening all the samples for Hepatitis A, B, and C.\n\nA summary of the results from the tests performed in the opening description are found below.\n\n![2022 semifinal, question 65, exhibit 20-1](/mocks/semifinals/22-20-1.webp)\n\nTable 2. Sample Data. Which virus is or which viruses are the most likely cause of the epidemic?",
    choices: ["Hepatitis A.", "Hepatitis B.", "Hepatitis C.", "Hepatitis A and Hepatitis B.", "Hepatitis A and Hepatitis C."],
  },
  {
    label: '66', points: 2, format: 'single', key: 'b',
    prompt: "The following information will be used for Question 64-67. You are a scientist working for the American Institute of Virology Research (AIVR) who has been assigned to study a virus that is causing an epidemic in the town of Rock Valley, NY. The epidemic started a week ago. All you know, according to the local physicians and epidemiologists, is that the patients develop sudden fever, tiredness, followed by yellowing of the skin and eyes. No one knows for sure where the virus came from, or potential treatments. The first thing you do is to collect samples to identify the virus. You collect serum, plasma, nasal swab, saliva, urine, and stool samples from 20 individuals that have an active infection (symptomatic), 20 individuals that recovered from the infection, and 20 individuals that claim they have never been infected, as a control. You extract DNA and RNA from your samples. The director of the AIVR suggests that the outbreak may be caused by a hepatitis virus, due to the symptoms of the affected individuals. You start by screening all the samples for Hepatitis A, B, and C.\n\n**Context from question 64**\n\nHepatitis A and C are RNA viruses, whereas hepatitis B is a DNA virus.\n\n**Question 66**\n\nYou suspect that the source of the epidemic may be a water source. You go back to Rock Valley, NY and collect water samples from different sources, as described below, and make molecular amplifications using the same technique you used in Question 64. As a control, you use the amplified material from a patient infected with the virus that caused the outbreak. A molecular weight marker is used in the gel to estimate the size of the amplified bands in base pairs (bp). Which is/are the infection source(s)?\n\n![2022 semifinal, question 66, exhibit 21-1](/mocks/semifinals/22-21-1.webp)\n\nFigure 2. Gel image for samples taken from three locations in Rock Valley (RV). Base pair (bp), Wastewater treatment plant (WTP). Created using Biorender.com",
    choices: ["Rock Valley Wastewater Treatment Plant (RV WTP).", "Rock Valley River (RVR).", "Rock Valley Amusement Park Pool (RVAP).", "Rock Valley Lake (R.VL)", "B and D."],
  },
  {
    label: '67', points: 2, format: 'single', key: 'c',
    prompt: "The following information will be used for Question 64-67. You are a scientist working for the American Institute of Virology Research (AIVR) who has been assigned to study a virus that is causing an epidemic in the town of Rock Valley, NY. The epidemic started a week ago. All you know, according to the local physicians and epidemiologists, is that the patients develop sudden fever, tiredness, followed by yellowing of the skin and eyes. No one knows for sure where the virus came from, or potential treatments. The first thing you do is to collect samples to identify the virus. You collect serum, plasma, nasal swab, saliva, urine, and stool samples from 20 individuals that have an active infection (symptomatic), 20 individuals that recovered from the infection, and 20 individuals that claim they have never been infected, as a control. You extract DNA and RNA from your samples. The director of the AIVR suggests that the outbreak may be caused by a hepatitis virus, due to the symptoms of the affected individuals. You start by screening all the samples for Hepatitis A, B, and C.\n\nTo help the citizens of Rock Valley, you collaborate with the director of research and development of Rock Valley Biotech Company, who has 3 monoclonal antibodies that may work against the virus causing the epidemic. These monoclonal antibodies could be subsequently used as a therapeutic. You do an initial viral plaque reduction neutralization test using viruses that you isolated from the Rock Valley individuals and the monoclonal antibodies and get the results below. Which monoclonal antibody would you suggest for a potential therapeutic candidate? Number of viral plaques measured by neutralization\n\n![2022 semifinal, question 67, exhibit 22-1](/mocks/semifinals/22-22-1.webp)\n\nTable 3. Results from viral plaque assay.",
    choices: ["Monoclonal Antibody 1.", "Monoclonal Antibody 2.", "Monoclonal Antibody 3.", "All the above.", "None of the above."],
  },
  {
    label: '68', points: 2, format: 'multiple', key: 'ad',
    prompt: "The following images depict four human cells in various stages of meiosis. Select ALL the following statements that are TRUE.\n\n![2022 semifinal, question 68, exhibit 23-1](/mocks/semifinals/22-23-1.webp)\n\nFigure 3. Human cells undergoing meiosis Created using Biorender.com",
    choices: ["Recombination between homologous chromosomes occurs in Cell (1).", "Within meiosis, these steps occur in the order Cells (1), (3), (2), (4).", "Assume that a neuron has s units of DNA. Cells (1), (2), (3), and (4) have 2s, s, 2s, and s units of DNA, respectively.", "Nondisjunction occurring in Cell (3) in certain individuals can cause monosomy 22.", "Nondisjunction occurring in Cell (3) in certain individuals can cause XYY syndrome."],
  },
  {
    label: '69', points: 2, format: 'multiple', key: 'ac',
    prompt: "Interested in targeting the EGF receptor (EGFR) ligand-binding domain to treat cancer, you study the dissociation kinetics of EGF from EGFR by incubating EGFR with radiolabeled EGF, washing away unbound EGF with an excess of buffer solution, and following the amount of labeled EGF bound to the receptor over time. You repeat this in the presence of a potential inhibitor, AHG13851, and obtain the results below. Note that the vertical axis is on a logarithmic scale.\n\n![2022 semifinal, question 69, exhibit 24-1](/mocks/semifinals/22-24-1.webp)\n\nFigure 4. Dissociation kinetics in the presence and absence of +AGH13851. Source Anonymous. Based on these results, select ALL the following which are TRUE about the dissociation of EGF from EGFR.",
    choices: ["The EGF-EGFR complex has at least two conformations with different dissociation rates.", "EGFR has at least two EGF-binding sites with different affinities for EGF.", "AHG13851 increases the dissociation rate of some but not all EGF molecules.", "These results are consistent with AHG13851 binding some but not all free EGF molecules to prevent their association with EGFR.", "These results are consistent with AHG13851 being a competitive inhibitor of the EGF-binding site."],
  },
  {
    label: '70', points: 2, format: 'multiple', key: 'ad',
    prompt: "Initiation of DNA replication in metazoans is a multi-step process. The multi-subunit origin recognition complex (ORC) recognizes DNA origins and binds to Cdc6 and Cdt1 before recruiting two Mcm2-7 replicative helicases, forming the ORC/Cdc6/Cdt1/Mcm2-7 (OCCM) complex and enabling bidirectional replication. You are interested in understanding the mechanism by which each Mcm2-7 helicase is loaded. There are two models for Mcm2-7 loading. In Model 1, ORC loads one Mcm2-7, detaches, and reattaches while the other Mcm2-7 is recruited to the DNA. In Model 2, ORC loads one Mcm2-7 and then flips over the bound helicase to attach the other helicase.\n\n![2022 semifinal, question 70, exhibit 25-1](/mocks/semifinals/22-25-1.webp)\n\nFigure 5. Models explaining formations of the OCCM complex.\n\nSource: Gupta et al. eLife 2021\n\nYou label the ORC C-terminus with a green fluorophore and prepare two samples of Mcm2-7, one labeled with a red fluorophore at the C-terminus and one red-labeled at the N-terminus, as seen in Figure 6. You then combine labeled ORC, DNA, and both Mcm2-7 samples. You observe the following FRET traces.\n\n![2022 semifinal, question 70, exhibit 25-2](/mocks/semifinals/22-25-2.webp)\n\nFigure 6. FRET analysis for OCCM complex formation. The letters in bold indicate the order of arrival of Mcm2-7 helicases. For example, in the leftmost FRET trace, a C-terminus-labeled Mcm2-7 arrived first, followed by another C-terminus-labeled Mcm2-7. Higher FRET values indicate increased fluorophore proximity.\n\nSource: Gupta et al. eLife 2021\n\nSelect ALL that apply.",
    choices: ["The CC- and NN-labeled Mcm2-7 helicase FRET traces will be identical for both models, and so these two labeling schemes cannot be used to distinguish between the two models.", "These data do not support either model for Mcm2-7 loading where each Mcm2-7 is loaded by a unique ORC protein.", "These data provide greater support for Model 1 because FRET only increases when the second Mcm2-7 is loaded in the NC-labeling scheme.", "These data provide greater support for Model 2 because FRET only increases when the first Mcm2-7 is loaded in the CN-labeling scheme.", "If these experiments were conducted with an ORC mutant that could not recognize DNA origins, all FRET traces would look like the CC-labeled Mcm2-7 data."],
  },
  {
    label: '71', points: 2, format: 'single', key: 'b',
    prompt: "Chemical biologists have become increasingly interested in the myriad links between cellular metabolic state and the timing of cell division. You do not want to miss the excitement, so you begin to study the effect of cell metabolic extracts on S. cerevisiae topoisomerase IIα. You incubate the purified enzyme with ATP, Mg²⁺, supercoiled DNA, and a molecule you suspect may modulate enzyme function for 1 hour. Then, you separate relaxed DNA from supercoiled DNA using SDS-PAGE. You identify several molecules that have a significant effect on topoisomerase IIα function. Your summarized results are shown below. Which of the following small molecules would reverse the results below if used in vivo?\n\n![2022 semifinal, question 71, exhibit 27-1](/mocks/semifinals/22-27-1.webp)\n\nFigure 7. Relaxation of DNA in the presence of various molecules. Adapted from Lee et al. Chem Cell Bio 2021",
    choices: ["Dinitrophenol.", "Cyanide.", "Paclitaxel (Taxol).", "Penicillin.", "Thermogenin."],
  },
  {
    label: '72', points: 2, format: 'single', key: 'c',
    prompt: "Which of the following are translated in the rough endoplasmic reticulum?\n\nI. Ribosomal proteins.\n\nII. Pancreatic digestive enzymes.\n\nIII. Growth factor receptors.\n\nIV. Citrate synthase.",
    choices: ["II only.", "IV only.", "II and III.", "IV and II.", "I, II and IV."],
  },
  {
    label: '73', points: 2, format: 'multiple', key: 'abc',
    prompt: "Which of the following plant hormones are involved in plant growth after germination? SELECT ALL THAT APPLY.",
    choices: ["Gibberellin.", "Auxin.", "Cytokinin.", "Ethylene.", "Abscisic acid."],
  },
  {
    label: '74', points: 2, format: 'multiple', key: 'bc',
    prompt: "Which of these plant characteristics are symptoms of calcium deficiency?",
    choices: ["Distortion of old leaves.", "Blossom-end rot.", "Distortion of new leaves.", "Interveinal chlorosis.", "Formation of witches’ brooms."],
  },
  {
    label: '75', points: 2, format: 'single', key: 'e',
    prompt: "What is the order in which you would encounter these tissue as you proceed from the outside to the inside of a woody stem?\n\nI. Cork cambium.\n\nII. Vascular cambium.\n\nIII. Phelloderm.\n\nIV. Phellem.\n\nV. Primary phloem.\n\nVI. Secondary phloem.\n\nVII. Primary xylem.\n\nVIII. Secondary xylem.",
    choices: ["III → I → IV → VII → VIII → II → V → VI", "IV → II → III → VI → V → I → VIII → VII", "IV → I → III → VI → V → II → VIII → VII", "III → I → IV → V → VI → II → VIII → VII", "IV → I → III → V → VI → II → VIII → VII"],
  },
  {
    label: '76', points: 2, format: 'single', key: 'c',
    prompt: "What is NOT TRUE about water movement in plants?",
    choices: ["The Casparian strip prevents apoplastic movement across the endodermis.", "Lignified cell walls are impermeable to water.", "Water flow through tracheids is more susceptible to blockage due to embolisms than water flow through vessel elements.", "Vessel elements contain perforations that are characterized by the lack of both a primary and secondary cell wall.", "The vertical movement of water from the roots to the leaves is dependent on both the cohesive and adhesive properties of water."],
  },
  {
    label: '77', points: 2, format: 'multiple', key: 'abd',
    prompt: "You are growing an Arabidopsis mutant which has no root hairs. What do you expect to be the most visible consequence when you examine the mature plant?",
    choices: ["It won’t be able to form lateral roots.", "It will have fallen over.", "It will be wilted.", "It won’t grow as extensively.", "It won’t be able to form root storage compounds."],
  },
  {
    label: '78', points: 2, format: 'single', key: 'd',
    prompt: "The ABCDE model of floral development extends the traditional ABC model by introducing two new classes of genes. Class D genes are expressed exclusively in the developing ovules. The expression of Class D genes and the gene classes normally involved in carpal development are required for proper ovule formation. Expression of Class E genes are required in all flower parts for proper development. From outermost floral whorl to the innermost floral whorl, what would be the floral pattern of a mutant that has lost both Class A and Class D function?",
    choices: ["Sepal, petal, petal, sepal.", "Sepal, petal, stamen, carpel with no ovules.", "Sepal, sepal, carpal with no ovules, carpel with no ovules.", "Carpal with no ovules, stamen, stamen, carpel with no ovules.", "Carpal with ovules, sepal, sepal, carpel with ovules."],
  },
  {
    label: '79', points: 2, format: 'single', key: 'd',
    prompt: "Which of the following statements is FALSE regarding pollen?",
    choices: ["The microsporangia found in the anther eventually give rise to the pollen grain.", "The spore wall of eudicots often contains three openings.", "Before reaching the stigma, the pollen grain only contains two cells inside of the spore wall.", "The tube cell inside the pollen grain is diploid whereas the generative cell is haploid.", "Some plants do not rely on animals for pollination."],
  },
  {
    label: '80', points: 2, format: 'multiple', key: 'ab',
    prompt: "Which of the following plant cell types have a nucleus at full maturity? Select ALL that apply.",
    choices: ["Parenchyma cells.", "Collenchyma cells.", "Sclerenchyma cells.", "Tracheids.", "Sieve-tube elements."],
  },
  {
    label: '81', points: 2, format: 'multiple', key: 'ae',
    prompt: "“Sun plant” refers to a plant grown in high-light conditions, while a “shade plant” refers to a shade-adapted genotype or acclimated phenotype. These types of plants have different light response curves. Which of the following statement(s) is/are TRUE regarding sun and shade plants?",
    choices: ["Sun plants have higher light compensation points and higher potential rates of CO2 assimilation versus shade plants.", "Sun plants have higher light compensation points but lower potential rates of CO2 assimilation versus shade plants.", "Sun plants have lower light compensation points and higher potential rates of CO2 assimilation versus shade plants.", "Shade leaves are more likely to have larger palisade mesophyll layers compared with sun leaves.", "Shade leaves will have chloroplasts with more granal stacks than sun leaf chloroplasts."],
  },
  {
    label: '82', points: 2, format: 'multiple', key: 'cde',
    prompt: "Many species of plants that are favored by gardeners have silver foliage. The whitish cast to the leaves is due to the presence of white trichomes. Examples include silver sage and lamb’s ear. The purpose of the hairs for the plant is to",
    choices: ["Be attractive to humans so they continue to propagate them.", "Protect the endodermal layer.", "Reflect incoming sunlight.", "Control the temperature of the leaf and protect the photosynthetic machinery.", "Secrete metabolites for the plant."],
  },
  {
    label: '83', points: 2, format: 'single', key: 'b',
    prompt: "Which of the following is NOT TRUE of ethylene?",
    choices: ["Its synthesis is stimulated by high auxin concentrations.", "It exerts synergistic effects with auxin on the abscission layer.", "It promotes leaf abscission.", "It is associated with apoptosis.", "It is involved in fruit ripening."],
  },
  {
    label: '84', points: 2, format: 'single', key: 'c',
    prompt: "Which of the following is FALSE about stomata?",
    choices: ["Stomata are a common site of pathogen entry.", "Abscisic acid promotes closure of the stomata by causing an efflux of K⁺ from the guard cells.", "Both C4 and CAM plants open their stomata at night.", "Blue light triggers stomatal opening.", "Stomatal opening is dependent upon ATP."],
  },
  {
    label: '85', points: 2, format: 'single', key: 'a',
    prompt: "Which of the following statements is TRUE regarding the ability of plants to uptake water?",
    choices: ["Bulk flow of sap through the xylem is primarily controlled by differences in pressure potential.", "Root pressure is the primary mechanism that causes ascent of xylem sap.", "An increase in temperature causes a decrease in magnitude of the solute potential.", "When placed in a hypertonic solution, the turgor pressure of plant cells increases.", "Guttation typically occurs during the daytime."],
  },
  {
    label: '86', points: 2, format: 'multiple', key: 'abc',
    prompt: "Which of the following compounds contain a conjugated carbon system central to its function?",
    choices: ["Hemoglobin.", "Chlorophyll.", "Vitamin B12.", "Chitin.", "Sialic acid."],
  },
  {
    label: '87', points: 2, format: 'multiple', key: 'ade',
    prompt: "DDT, the pesticide banned by the US EPA in 1972, was dangerous in part because of its fat-solubility, leading to bioaccumulation in high trophic level organisms such as peregrine falcons. Which of the following vitamins would be soluble in the same tissues as DDT?",
    choices: ["Retinol.", "Niacin.", "L-ascorbic acid.", "Ergocalciferol.", "Phylloquinone."],
  },
  {
    label: '88', points: 2, format: 'multiple', key: 'acd',
    prompt: "After suffering through almost 2 weeks of localized redness and rashes on your digits and forearms, loss of appetite, loss of weight and persistent diarrhea you decide to have a blood test at your local pathology lab. Since you know the lab technician, you ask him to send a visual of the sample as soon as they fix it and view it under a high-powered microscope. The following cell culture visual is what you see in the report.\n\n![2022 semifinal, question 88, exhibit 31-1](/mocks/semifinals/22-31-1.webp)\n\nImage 1. Blood sample. Source Wikipedia You see elevated levels of the cells (stained red by an acidic dye – carbol chromotrope). This may be an indication of which of the following:",
    choices: ["Parasitic Infection.", "Shingles.", "Allergic Reaction.", "Cancer.", "Contact Dermatitis."],
  },
  {
    label: '89', points: 2, format: 'single', key: 'b',
    prompt: "Blood vessels in the kidney are known to have openings or pores along the endothelium to facilitate the regulated movement of larger molecules across the vessel wall and allow for their clearance via urine production. These kidney microvessels are known as…",
    choices: ["Discontinuous.", "Fenestrated.", "Dichotomous.", "Continuous.", "Saphenous."],
  },
  {
    label: '90', points: 2, format: 'single', key: 'd',
    prompt: "Arteriosclerosis is a human disease in which major blood vessels develop plaques that can grow and impede blood flow to downstream tissues. These plaques can also become unstable and break free from the vessel wall, lodging in vessels at distant locations. When this occurs in the brain, it is known as a…",
    choices: ["Hemorrhagic stroke.", "Myocardial infarction.", "Cerebral aneurysm.", "Acute ischemic stroke.", "Intracranial hypertension."],
  },
  {
    label: '91', points: 2, format: 'multiple', key: 'ab',
    prompt: "Camptothecin is a topoisomerase Ib inhibitor and a chemotherapeutic drug. Which processes does this DIRECTLY inhibit?",
    choices: ["DNA replication.", "Transcription.", "Translation.", "Posttranslational modification.", "Protein turnover."],
  },
  {
    label: '92', points: 2, format: 'multiple', key: 'abce',
    prompt: "Select ALL the following which are TRUE about vision in fish.",
    choices: ["Fish living in turbid environments have retinas with more red-sensing cones than fish living in turbid environments.", "Fish living in the abyssopelagic zone have more convex (converging) lenses than fish living in the bathypelagic zone.", "Fish lenses are denser and more spherical than the lenses of terrestrial vertebrates.", "Nocturnal fish have retinas with less rods than diurnal fish.", "Anadromous fish may change the cone-composition of their retinas over the course of their lives."],
  },
  {
    label: '93', points: 2, format: 'multiple', key: 'ae',
    prompt: "Mr. Yang presents with mitral stenosis, a condition in which the mitral valve narrows, usually due to calcification. As a med student, having crammed all your physiology into a few months, you do not remember the details of the cardiac cycle! You open a textbook to find the following image. Which component(s) of the cardiac cycle is/ are impaired in patients with mitral stenosis?\n\n![2022 semifinal, question 93, exhibit 33-1](/mocks/semifinals/22-33-1.webp)\n\nFigure 8. Cardiac Cycle. Image adapted from Wikipedia.",
    choices: ["A.", "B.", "C.", "D.", "E"],
  },
  {
    label: '94', points: 2, format: 'single', key: 'd',
    prompt: "Mr. Parsan pays a visit to his cardiologist. After a work-up, he is prescribed Verapamil, a calcium channel blocker. Given the below graph of membrane potential changes in a contractile cardiomyocyte, which stage is most affected by Verapamil?\n\n![2022 semifinal, question 94, exhibit 33-2](/mocks/semifinals/22-33-2.webp)\n\nFigure 9. Membrane potential changes. Image adapted from Wikipedia.",
    choices: ["A.", "B.", "C.", "D.", "E."],
  },
  {
    label: '95', points: 2, format: 'multiple', key: 'acd',
    prompt: "Reproductive hormones such as estrogen, progesterone, and prolactin have complex interacting effects. Identify ALL the following statements that are true regarding these effects.",
    choices: ["In the uterus, estrogen increases the effect of progesterone.", "In the uterus, progesterone increases the effect of estrogen.", "In the breast, progesterone has inhibitory effects on prolactin.", "Prolactin has inhibitory effects on progesterone.", "During the luteal phase, increased progesterone increases the release of estrogen."],
  },
  {
    label: '96', points: 2, format: 'multiple', key: 'ade',
    prompt: "Cirrhosis is a chronic liver disease marked by general disorganization of the hepatic architecture and scarring of the liver. Choose ALL the following cause/symptom pairs that occur during cirrhosis:",
    choices: ["Decreased albumin synthesis by liver -> peripheral edema.", "Decreased erythropoietin synthesis by liver-> anemia.", "Decreased synthesis of coagulation factors by liver -> fatigue.", "Decreased metabolism of bilirubin -> jaundice.", "Portal hypertension -> rectal varices."],
  },
  {
    label: '97', points: 2, format: 'single', key: 'c',
    prompt: "The hair cells of the inner ear have a resting membrane potential of approximately -50 mV relative to the endolymph. The concentration of ions in the endolymph in the hair cells are shown below.\n\n![2022 semifinal, question 97, exhibit 34-1](/mocks/semifinals/22-34-1.webp)\n\n![2022 semifinal, question 97, exhibit 35-1](/mocks/semifinals/22-35-1.webp)\n\nTable 4. Concentrations of ions in the endolymph and hair cells Using the Nernst equation (shown below), what is the direction of the driving forces on each ion?\n\n![2022 semifinal, question 97, exhibit 35-2](/mocks/semifinals/22-35-2.webp)\n\nFigure 10. Nernst Equation. Image from Wikipedia",
    choices: ["Na⁺: Inward, K⁺: Outward, Ca²⁺: Outward.", "Na⁺: Inward, K⁺: Inward, Ca²⁺: Inward.", "Na⁺: Outward, K⁺: Inward, Ca²⁺: Inward.", "Na⁺: Outward, K⁺: Outward, Ca²⁺: Inward.", "Na⁺: Outward, K⁺: Inward, Ca²⁺: Outward."],
  },
  {
    label: '98', points: 2, format: 'single', key: 'b',
    prompt: "Place these steps of thyroid hormone synthesis in the correct order:\n\nI. Colloid endocytosis\n\nII. Iodide Trapping\n\nIII. Coupling reactions\n\nIV. Oxidation of Iodide to Iodine",
    choices: ["II → IV → I → III.", "II → IV → III → I.", "I → II → IV → III.", "III → II → IV → I.", "I → II → III → IV."],
  },
  {
    label: '99', points: 2, format: 'multiple', key: 'acde',
    prompt: "Celiac is an autoimmune disorder which causes destruction of the villa in the small intestines. A person with Celiac disease may present with which of the following?",
    choices: ["Failure to thrive.", "Jaundice.", "Steatorrhea.", "Anemia.", "Abdominal pain."],
  },
  {
    label: '100', points: 2, format: 'single', key: 'd',
    prompt: "Infants were presented with a repeated flickering light at a recurring time each day. For the first three days, they fixated on the light, but afterwards, they began to ignore the light stimulus. Which of the following types of learning did the infants display?",
    choices: ["Associative learning.", "Classical learning.", "Imprinting.", "Habituation.", "Operant conditioning."],
  },
  {
    label: '101', points: 2, format: 'single', key: 'c',
    prompt: "The selfish herd theory describes a phenomenon in which members of a species reduce their own predation risk by putting other members of the species between themselves and predators. Which of the following is NOT an example of the selfish herd theory?",
    choices: ["Sheep move to the center of a herd when predators are present.", "Minnows aggregate in large groups called schools.", "Geese flock when migrating seasonally.", "Caterpillars forage in groups.", "Penguins wait to form an aggregate before jumping into water."],
  },
  {
    label: '102', points: 2, format: 'multiple', key: 'acd',
    prompt: "As an ethologist, you are intrigued by the social interactions of field mice that on occasion find their way into your home. You decide to capture some and determine their social rankings using a mouse dominance test called the tube test (Figure 11). In this test a mouse is placed at each end of a tube, and you record their interactions. When the mice meet in the tube, the dominant mouse stays in the tube while the less dominant mouse runs out. Your results are below:\n\n![2022 semifinal, question 102, exhibit 36-1](/mocks/semifinals/22-36-1.webp)\n\nFigure 11. Tube test to determine mouse dominance. Created using Biorender.com\n\n![2022 semifinal, question 102, exhibit 37-1](/mocks/semifinals/22-37-1.webp)\n\nTable 5. Depicting the results of the dominance tests. The results indicated are the responses by the mice on the top row. Ex. 1 v. 2 mouse 1 stays in the tube while mouse 2 runs away. Run (R) Stays (S)\n\nSelect ALL that apply.",
    choices: ["Field mice can be both commensal and non-commensal.", "Mouse 3 is dominant over mouse 1 and mouse 2.", "Mouse 4 is the second most dominant mouse.", "Out of the 6 mice, mouse 2 is the least dominant.", "Mouse 5 is the third most dominant mouse."],
  },
  {
    label: '103', points: 2, format: 'multiple', key: 'ae',
    prompt: "In snapdragons, flower color is determined by incomplete dominance where heterozygotes are pink, and homozygotes are red or white. Given a population of snapdragons in Hardy-Weinberg Equilibrium where 32% of flowers are pink, which of the following is fractions of the population that could be red?",
    choices: ["0.2.", "0.4.", "0.5.", "0.6.", "0.8."],
  },
  {
    label: '104', points: 2, format: 'single', key: 'd',
    prompt: "Judson has returned with more octopuses to breed. Yet again, he crosses a true-breeding blue, happy octopus with a true-breeding green, angry octopus, and gets an F1 generation of 100% blue happy octopuses. When he crosses the F1 generation with itself, however, he gets the following offspring counts for each set of traits:\n\n![2022 semifinal, question 104, exhibit 38-1](/mocks/semifinals/22-38-1.webp)\n\nTable 6. F2 generation He assumes that the genes for color and mood are unlinked and performs a Chi-squared test. What is the Chi-squared value and does this reject or fail to reject Judson’s hypothesis using p = 0.05? A Chi-squared table has been provided below.\n\n![2022 semifinal, question 104, exhibit 39-1](/mocks/semifinals/22-39-1.webp)\n\nTable 7. Chi-Square Distribution.",
    choices: ["1.91, reject.", "1.91, fail to reject.", "2.15, reject.", "2.15, fail to reject.", "7.81, fail to reject."],
  },
  {
    label: '105', points: 2, format: 'single', key: 'c',
    prompt: "Use the pedigree to answer questions 105–107.\n\n![2022 semifinal, question 105, exhibit 39-2](/mocks/semifinals/22-39-2.webp)\n\nFigure 12. Pedigree for unknown organism. Source Anonymous.\n\nWhat is the coefficient of relatedness between individuals II-1 and III-1?",
    choices: ["1/8.", "1/4.", "3/8.", "1/2.", "3/4."],
  },
  {
    label: '106', points: 2, format: 'multiple', key: 'abc',
    prompt: "Use the pedigree to answer questions 105–107.\n\n![2022 semifinal, question 106, exhibit 39-2](/mocks/semifinals/22-39-2.webp)\n\nFigure 12. Pedigree for unknown organism. Source Anonymous.\n\nWhich of the following inheritance patterns is consistent with this pedigree?",
    choices: ["Autosomal Dominant.", "Autosomal Recessive.", "X-linked Dominant.", "X-linked Recessive.", "Y-linked."],
  },
  {
    label: '107', points: 2, format: 'single', key: 'd',
    prompt: "Use the pedigree to answer questions 105–107.\n\n![2022 semifinal, question 107, exhibit 39-2](/mocks/semifinals/22-39-2.webp)\n\nFigure 12. Pedigree for unknown organism. Source Anonymous.\n\nYou learn later that the trait shown is autosomal dominant with a penetrance of 80%. Given that Individual II-2 is homozygous for the trait, and the trait is rare, what is the probability that the offspring of II-2 and II-3 exhibits the trait?",
    choices: ["2/5.", "3/8.", "1/2.", "3/5.", "3/4."],
  },
  {
    label: '108', points: 2, format: 'single', key: 'b',
    prompt: "A population of crayfish is struck by a Wolbachia infection that wipes out 50% of all newborn males but leaves females unaffected. What would you expect to happen in two generations?",
    choices: ["The population will eventually stabilize with individuals giving birth to more males and returning the sex ratio to 1:1.", "While population sizes will return to normal, the effective population size will take much longer to recover.", "Following an initial reduction in reproductive output, the population will now have returned to a normal level of fecundity.", "Genes for anti-Wolbachia antibody chains will increase in frequency in the population.", "The reproductive value of producing male and female is distorted and creates selective pressure against biased sex determination systems."],
  },
  {
    label: '109', points: 2, format: 'single', key: 'b',
    prompt: "In this experiment, Caenorhabditis elegans (C. elegans) was subject to repeated bottleneck events each generation to reduce their effective population size (N). Following 409 generations of this treatment the experimental worms were measured for their relative fitness and survivorship to control worms who were not subjected to the bottlenecks.\n\n![2022 semifinal, question 109, exhibit 41-1](/mocks/semifinals/22-41-1.webp)\n\nFigure 13. Fitness of C. elegans.\n\nSource: Katju et al., 2015. Evolution.\n\n![2022 semifinal, question 109, exhibit 41-2](/mocks/semifinals/22-41-2.webp)\n\nFigure 14. Mutations in C. elegans.\n\nSource: Katju et al., 2015. Evolution. What best describes the data shown above?",
    choices: ["Bottlenecking always reduces reduced the fitness of the worms.", "Figure A reveals the effects of forces other than selection while selection masks those same effects in Figure B.", "The changes in fitness correlate directly with the effective population sizes of the worms.", "Survivorship is not under the same selective pressure as productivity.", "Difficulties in reducing N to 1 account for the increased variance seen in\n\nFigure 13A."],
  },
  {
    label: '110', points: 2, format: 'single', key: 'a',
    prompt: "In modern phylogenetics many taxa are defined by their shared molecular markers rather than by physical synapomorphies. Yet scientists will nonetheless return to newly established molecular clades and search out these features. Which of the following is NOT a valid reason this is done?",
    choices: ["It gives credibility to computational method.", "It aids in the provisional placement of newly discovered or as-of-yet sequenced clades.", "It allows the placement of fossils into clades or in relation to clades.", "It reduces the risk of clades with only spurious evolutionary relation from established.", "It gives insight into the evolutionary forces that formed the clade."],
  },
  {
    label: '111', points: 2, format: 'single', key: 'b',
    prompt: "A family of hypotheses for the origin of life on Earth postulates that life began in undersea alkaline hydrothermal mounds (UAHM). Which of the following statements BEST characterizes these hypotheses?",
    choices: ["The earliest steps in the origin of life required the synthesis of nucleic acids because nucleic acids are required for catalysis.", "UAHM contain hollow tubes that provide containment for complex organic chemicals and generate proton gradients.", "UAHM are only theoretical because none have been observed.", "UAHM are also known as black smokers because they emit black clouds with high levels of sulfides.", "The synthesis of lipids was required early because cellular evolution requires containment."],
  },
  {
    label: '112', points: 2, format: 'single', key: 'd',
    prompt: "Derek is performing Sanger Sequencing (dideoxy chain termination) and wants to know what ratio of dNTP to ddNTPs he should use for his experiment. To calculate this, Derek assumes that the following equation is TRUE:\n\n![2022 semifinal, question 112, exhibit 42-1](/mocks/semifinals/22-42-1.webp)\n\nFigure 15. Equation to calculate nucleotide ratios for Sanger Sequencing. p is the probability that the next nucleotide added to a growing strand is a dNTP. Source Anonymous. Derek also knows that his laser detector can only detect the fluorescence if greater than 10,000 DNA fragments are present and that the sequence, he is analyzing is 30 base pairs long. Assume that there are excess nucleotides (i.e., concentration of nucleotides stays constant through the whole reaction) and primers. If Derek generates 1 million DNA fragments, which of the following ddNTP:dNTP ratios should Derek use so he can read his whole sequence with the detector after doing Sanger sequencing?",
    choices: ["5:1.", "1:1.", "1:10.", "1:50.", "1:100."],
  },
  {
    label: '113', points: 2, format: 'multiple', key: 'ade',
    prompt: "A plethora of fish have evolved to be able to move between terrestrial and aquatic environments. Which of the following would NOT be helpful for these species?",
    choices: ["Highly vascular skin.", "High ammonia tolerance.", "Increased gill filament length.", "High anoxia tolerance.", "Lung."],
  },
  {
    label: '114', points: 2, format: 'single', key: 'c',
    prompt: "You are studying foxes in a national park that has a large lake. You find four populations with different paw colors and note their mating habits and hybridization tendencies. Which of the following describes your findings correctly?\n\n![2022 semifinal, question 114, exhibit 44-1](/mocks/semifinals/22-44-1.webp)\n\nFigure 16. Mating habits and hybridization zones of the four fox populations. Source Anonymous.",
    choices: ["The different populations of Red Fox are affected by temporal isolation.", "The offspring in the hybrid zones are affected by hybrid unviability.", "The fox populations can be considered a ring species.", "The fox populations can be considered an adaptive radiation.", "The fox populations are affected by vicariance isolation."],
  },
  {
    label: '115', points: 2, format: 'multiple', key: 'ce',
    prompt: "Which of the following is an example of Gause’s Law of Competitive Exclusion?",
    choices: ["Male ducks in competition for females will form temporary alliances to exclude a weaker male from the sparring displays.", "Sibling rivalry can be fatally intense among nestling raptors – sometimes resulting in siblicide.", "Two species of darters that live in the same stream have the same habitat requirements for laying their eggs (cool water, shallow riffles), but they have staggered reproduction windows. One species lays their eggs in mid-March, the other in mid-April.", "Giant Pandas often have a seasonal mini-migration up and down different altitudes to select the freshest bamboo and avoid over-grazing.", "Paramecium aurelia and Paramecium caudatum grown in the same habitat with a fixed amount of nutrients grow poorly."],
  },
  {
    label: '116', points: 2, format: 'single', key: 'b',
    prompt: "When performing mark-recapture which is not an assumption?",
    choices: ["Marks are not lost between capture events.", "Marks do not decrease predation.", "There is no immigration or emigration in the population.", "There is no death between capture events.", "Marks are not trap-happy or trap-afraid."],
  },
  {
    label: '117', points: 2, format: 'multiple', key: 'bcd',
    prompt: "Which of the following assumptions can be made utilizing the Wilson-MacArthur Theory of Island Biogeography? SELECT ALL THAT APPLY.",
    choices: ["Island is a major factor that does not affect immigration rate but does affect extinction rate.", "The immigration rate is affected by isolation.", "The continual turnover of species occurs due to recurrent colonization’s and extinctions.", "As the number of island species increases, a larger fraction of new immigrants will be members of species already present.", "The distance from the mainland plays no role in the immigration rate."],
  },
  {
    label: '118', points: 2, format: 'single', key: 'd',
    prompt: "You have identified a new woody plant called B. olympia, which possesses a eustele and tracheids but no vessel elements. Upon further study, you find that this plant is heterosporous and produces multi-flagellated sperm. In which phylum does this plant belong ?",
    choices: ["Coniferophyta.", "Anthophyta.", "Lycophyta.", "Cycadophyta.", "Pterophyta."],
  },
  {
    label: '119', points: 2, format: 'single', key: 'c',
    prompt: "What do all deuterostomes have in common?",
    choices: ["Adults are bilaterally symmetrical.", "All have a spinal column.", "The pore (blastopore) formed during gastrulation becomes the anus.", "Embryos have pharyngeal pouches that may or may not form gill slits.", "All have specialized head and tail regions."],
  },
  {
    label: '120', points: 2, format: 'multiple', key: 'bd',
    prompt: "You created a dendrogram for a new genus of bird. Based on the dendrogram that you created for all seven species, select all observations that are true:\n\n![2022 semifinal, question 120, exhibit 46-1](/mocks/semifinals/22-46-1.webp)\n\nFigure 17. Dendrogram for new Genus of bird. Source Anonymous.",
    choices: ["The Newick tree format for this tree is ((A,F)((C,E,B)(G,D)).", "The last universal common ancestor is more closely related to G than C.", "Species C, G, and B are all a part of the same monophyletic group.", "Species A evolved earlier than species B.", "The length of the branches has no meaning."],
  },
  {
    label: '121', points: 1, format: 'true-false', key: 'abcd',
    prompt: "Indicate whether the following statements are TRUE or FALSE regarding animal development.",
    choices: ["The embryonic precursor to the human spinal cord is the neural tube.", "The blastocoel is replaced by the expanding archenteron in frog development.", "The zona pellucida is a layer of glycoproteins that surround the embryo.", "Migratory neural crest cells are important for formation of a variety of neural and non-neural structures."],
  },
  {
    label: '122', points: 1, format: 'true-false', key: 'cd',
    prompt: "You wish to identify the localization of your membrane bound protein and follow a standard cellular fractionation protocol for gram negative bacteria. After the second round of ultracentrifugation, your sample has two separate bands. Indicate whether the following statements are TRUE or FALSE.",
    choices: ["The outer membrane fraction is represented by the bottom band because it contains more proteins and has a higher density.", "Sucrose is used because slight variability in the concentrations does not impact the separation.", "While homogenizing membranes the formation of bubbles is to be avoided because this causes a loss of sample.", "Another cheaper and rapid method of determining sample purity is to test for NADPH-oxidase activity. NADPH-oxidase activity should only be detected in the inner membrane fraction."],
  },
  {
    label: '123', points: 1, format: 'true-false', key: 'a',
    prompt: "Indicate whether the following statements are TRUE or FALSE regarding the immune system:",
    choices: ["Lymphedema is a non-life-threatening illness that is caused by the buildup of lymphatic drainage.", "Both CD4+ lymphocytes and erythrocytes enter the lymph node via afferent lymphatic vessels into the subcapsular sinus.", "Damaged red blood cells contribute to innate immunity by releasing PAMPs and free radical species.", "During an inflammatory response, neutrophils release histamine which causes vasodilation."],
  },
  {
    label: '124', points: 1, format: 'true-false', key: 'b',
    prompt: "The Species Area hypothesis proposes that larger areas inhabit more species due to more resources and variety of habitats. Sugar cane planted around the world demonstrates species richness of pests is more correlated with the area where planted rather than time since planted. Which of the following areas would also be prime examples supporting the Species-Area hypothesis? Indicate whether the following statements are TRUE or FALSE.",
    choices: ["Ocean waters.", "Tropical surface waters.", "Tundra.", "Temperate zone."],
  },
  {
    label: '125', points: 1, format: 'true-false', key: 'acd',
    prompt: "Which of the following statements is correct regarding the Species-Time, Species-Productivity, and Species-Area hypotheses? Indicate whether the following statements are TRUE or FALSE.",
    choices: ["Species richness increases with decreasing latitude, from polar regions to tropical regions.", "Species richness increases with increasing latitude, from tropical regions to polar regions.", "Species richness can be predicted by the total amount of plant material produced over time.", "Large lakes tend to have larger species richness than nearby small lakes."],
  },
  {
    label: '126', points: 1, format: 'true-false', key: 'ac',
    prompt: "Use Figure 18 to answer question 126. Developed by ecologist MacArthur and biologist E. O. Wilson, the Theory of Island Biogeography explains how plants and animals distribute in a new environment. The diagram below depicts the island equilibrium model, which proposes that island biodiversity is dependent on its distance from the mainland.\n\n![2022 semifinal, question 126, exhibit 49-1](/mocks/semifinals/22-49-1.webp)\n\nFigure 18. Diagram of Island Biodiversity. S* represents the equilibrium species number where species richness remains constant. Source Wikipedia.\n\nWhich of the following statements can be assumed using Figure 18? Indicate whether the following statements are TRUE or FALSE.",
    choices: ["S*2 is the highest equilibrium point.", "At S*, the number of species remains constant.", "Large and close islands have the highest diversity.", "The number of species present on an island is only measured by the immigration force."],
  },
  {
    label: '127', points: 1, format: 'true-false', key: 'ad',
    prompt: "The diagram below shows the result of an experiment in which an RNA molecule is allowed to mix with genomic DNA that has been denatured by boiling, and the two molecules are allowed to hybridize. The DNA strand is presumed to be the lighter-shaded line on the top and only one strand of DNA is shown. Indicate whether the following statements are TRUE or FALSE.\n\n![2022 semifinal, question 127, exhibit 50-1](/mocks/semifinals/22-50-1.webp)\n\nFigure 19. Diagram of DNA/RNA interaction. Source Anonymous.",
    choices: ["This result was the first evidence of splicing.", "This result was the first evidence of replication.", "The 5′ end of the RNA is to the left.", "There is not enough information to determine the 5′ end of the RNA."],
  },
  {
    label: '128', points: 1, format: 'true-false', key: 'ac',
    prompt: "You are interested in studying the kinetics of a particular metallo-beta-lactamase in the presence of a potential inhibitor. You obtain the Lineweaver-Burk plot below.\n\n![2022 semifinal, question 128, exhibit 51-1](/mocks/semifinals/22-51-1.webp)\n\nFigure 20. Lineweaver-Burke plot for potential inhibitors. Different I values correspond to different inhibitor concentrations.\n\nSource: Ge et al The Journal of Antibiotics (2021). Indicate whether the following statements are TRUE or FALSE regarding the kinetics of the enzyme.",
    choices: ["The uninhibited enzyme has a Km of around 18 μM.", "At an inhibitor concentration of 2.5 μM and a substrate concentration of 20 μM, the enzyme achieves a rate of approximately 0.002 μmol/min/mg after an arbitrarily long period of time.", "The IC50 for this enzyme is likely between 1 and 2.5 μM.", "The Lineweaver Burk plot provides a poor estimate of kinetic parameters if the data consist of many data points obtained at low substrate concentrations."],
  },
  {
    label: '129', points: 1, format: 'true-false', key: 'bcd',
    prompt: "Researchers often mathematically model phenomena in the cell, for purposes that include whole-cell modeling. A simple example of this is the following equations that model the transcription and translation of a gene, with mRNA concentration m, protein concentration p, transcription factor concentration X, affinity constant K, and rate constants ktranscr, ktransl, kmloss, kploss:\n\n![2022 semifinal, question 129, exhibit 52-1](/mocks/semifinals/22-52-1.webp)\n\nFigure 21. Equation for modeling the transcription and translation of a gene. Indicate whether the following statements are TRUE or FALSE regarding this model:",
    choices: ["If the transcription factor were CAP (catabolite activator protein), aka CRP (cAMP receptor protein), this protein could plausibly be β-galactosidase.", "The model assumes cooperativity in the transcription factor activity.", "The N-terminal residue of the protein is much more useful in predicting kploss than ktransl.", "Given a constant mRNA concentration, the protein concentration will eventually reach steady state."],
  },
  {
    label: '130', points: 1, format: 'true-false', key: 'b',
    prompt: "Proinsulin undergoes proteolytic cleavage to release the C-peptide, leaving A- and B-peptides which comprise insulin. Additionally, insulin is stored as a hexamer.\n\n![2022 semifinal, question 130, exhibit 53-1](/mocks/semifinals/22-53-1.webp)\n\nFigure 22. A. Structure of insulin hexamer. B. Close up of the dashed region. Zinc ions are shown as spheres; a single alpha helix is highlighted. Created using Pymol v. 2.5.2 based on 1AI0. Indicate whether the following statements are TRUE or FALSE.",
    choices: ["The Cα atom of the residue labeled \"a\" in Figure 22B has the S configuration.", "An A>K mutation in the dark grey helix at position \"b2\" in Figure 22A is likely more thermodynamically favorable than an A>K mutation at position \"b1\" in Figure 22A.", "Addition of EDTA to an insulin solution increases the equilibrium proportion of insulin molecules found in hexamers.", "The equilibrium of proteolytic cleavage of proinsulin into mature insulin is shifted toward mature insulin by dehydrating conditions."],
  },
  {
    label: '131', points: 1, format: 'true-false', key: 'acd',
    prompt: "Indicate whether the following statements are TRUE or FALSE regarding derived trait of land plants.",
    choices: ["Alternation of generations.", "Lateral Meristems.", "Matrotrophic embryo.", "Spore walls impregnated with sporopollenin."],
  },
  {
    label: '132', points: 1, format: 'true-false', key: 'abcd',
    prompt: "Indicate whether the following statements are TRUE or FALSE regarding water transport in plants.",
    choices: ["The cohesion-tension theory of sap ascent posits that a combination of large negative hydrostatic pressure at the top of the tree pulls water up.", "Water in the xylem is under such a low pressure that it should be in the gaseous phase, however it is maintained by the formation of a physically metastable state localized in each vascular stele.", "Cavitation bubbles are often limited to a single tracheid or vessel element due to the narrowness of pores and perforations and can dissipate when pressure in the xylem increases.", "The evaporation of from leaves happens quickly due to the large difference in vapor pressure between leaves and air."],
  },
  {
    label: '133', points: 1, format: 'true-false', key: 'cd',
    prompt: "Indicate whether the following statements are TRUE or FALSE.",
    choices: ["Pattern formation of lateral root locations is controlled by the apical meristem.", "Lateral root growth is stimulated by the accumulation of IAA near the stele.", "Lateral root initiation is from the pericycle.", "The number of xylem/protoxylem poles controls the potential location and number of lateral roots which can form at a point along a mother root."],
  },
  {
    label: '134', points: 1, format: 'true-false', key: 'ad',
    prompt: "Indicate whether the following statements are TRUE or FALSE.",
    choices: ["The fungi and the choanoflagellates are part of a group called Opisthokonts.", "All fungi are part of a single monophyletic group.", "Karyogamy precedes plasmogamy.", "Septate fungus has dikaryons forming from fusion of two haploid mating strains."],
  },
  {
    label: '135', format: 'written',
    prompt: "The table below shows five plant species and similar traits they contain. [8 points]\n\n![2022 semifinal, response 135, exhibit 55-1](/mocks/semifinals/22-55-1.webp)\n\nTable 8: Traits for plant species.\n\nA. Draw the phylogenetic tree for the 5 plant species above. [3 points]\n\nB. Which traits are synapomorphies for this tree? [1 point]\n\nC. Which traits are autoapomorphies for this tree? [1.5 points]\n\nD. What phylum are each of these species in? [2.5 points]",
    explanation: "A–C. One plausible rooting places E outside the chlorophyll b group. Within A–D, B and C share resin ducts. A has flowers and D has microphylls. These are unique derived states in the table. If flagellated sperm are ancestral, the loss in D and the loss in the seed plants need separate consideration. These few characters do not resolve every branch.\n\nD. A fits flowering plants, B resembles a cycad, C a conifer and D a lycophyte. Real lycophytes have motile sperm, in tension with the printed minus sign. E could be a flagellated alga lacking chlorophyll b. These characters alone do not identify its phylum uniquely.",
  },
  {
    label: '135b', format: 'written',
    prompt: "You have reconstituted purified bacteriorhodopsin, which is a light-drive H+ pump from a photosynthetic bacterium, and purified ATP synthase from ox heart mitochondria. Assume that all molecules of bacteriorhodopsin and ATP synthase are oriented as shown below, so that protons are pumped into the vesicle and ATP synthesis occurs on the outer surface. (9 points)\n\n![2022 semifinal, response 135b, exhibit 56-1](/mocks/semifinals/22-56-1.webp)\n\nA. If you add ADP and phosphate to the external medium and shine light into the suspension of vesicles, would you expect ATP to be generated? Support your answer. (5 points)\n\nB. If the ATP synthase molecules were randomly oriented so that about half faced the outside of the vesicle and half faced the inside. Would you expect ATP to be synthesized? Support your answer. (4 points)\n\nFigure 23: Experimental Design. Source Anonymous.",
    explanation: "A. Yes. Light drives protons into the vesicle. Their return through outward-facing ATP synthase supplies the free energy for ATP formation on the side containing ADP and phosphate.\n\nB. Some synthesis remains possible. Only the correctly oriented fraction can exploit this gradient with substrates outside. Inward-facing enzymes do not simply cancel the others, and the data do not establish an exact rate.",
  },
  {
    label: '136', format: 'written',
    prompt: "You are working to optimize growth conditions of iceberg lettuce in Brazil. You know there are two major issues growing a non-native plant in tropical regions: temperature and solar radiation. You devise an experiment to determine what type of shading screen will help increase the edible yield of the lettuce. See the experimental design in\n\nFigure 24. (7 points)\n\n![2022 semifinal, response 136, exhibit 57-1](/mocks/semifinals/22-57-1.webp)\n\nFigure 24: Experimental Design. Four heads of iceberg lettuce were subjected to different shading conditions. No Screen, Red Screen, Black Screen, or Cool Screen (CS) Screen. The CS screen is composed of special trademarked material. Created using Biorender.com. While the lettuce was growing, solar radiation and temperature measurements were taken. Use the data in Figure 25 to answer the questions.\n\n![2022 semifinal, response 136, exhibit 57-2](/mocks/semifinals/22-57-2.webp)\n\nFigure 25.\n\nA) Measurement of Solar Radiation.\n\nB) Measurement of Temperature. No Screen (NS), Red Screen (RS), Black Screen (BS), and CS Screen. Modified from Aires et al. Horticulture (2021).\n\nA. What is the purpose of the unshaded lettuce in the experiment? (0.25)\n\nB. Which factor, solar radiation or temperature had a greater impact on lettuce growth?? (0.25) After you harvested the lettuce, you investigated the impact of the shading screens on activity of the enzymes associated with the oxidative stress response. Below is a table summarizing the impact of environment, cultivars, and environmental impact on cultivars on the activity of these enzymes. To determine which enzyme showed the most variability fill in the missing values (C, D, E) below: (1 point each)\n\n![2022 semifinal, response 136, exhibit 58-1](/mocks/semifinals/22-58-1.webp)\n\nTable 9: Impact on enzyme activity by three different factors; environment, cultivars, or environment + cultivars.\n\nF. Which enzyme was most impacted by the environment and cultivar (1 point)?\n\n![2022 semifinal, response 136, exhibit 58-2](/mocks/semifinals/22-58-2.webp)\n\nTable 10: Fresh consumable parts. No Screen (NS), Red Screen (RS), Black Screen (BS), and CS Screen. Modified from Aires et al. Horticulture 2021\n\nG. Based on the information above, select the ranking for the screens below (2.5 points):\n\nA. CS > BS > RS > NS\n\nB. RS > CS > NS > BS\n\nC. CS > RS > NS > BS\n\nD. CS > RS > NS > BS\n\nE. NS > BS > CS > RS",
    explanation: "A–B. The unshaded plants are the reference. Radiation separates the screens more clearly than temperature does, but the plots alone cannot isolate a causal effect on growth.\n\nC–F. If each column is treated as a sample of three numbers, 100 × sample standard deviation / mean gives 85.39%, 67.67% and 63.14%. Population standard deviations instead give 69.72%, 55.25% and 51.55%. Neither calculation estimates the original experimental residual variation without raw observations. Catalase has the largest environment × cultivar term, 28.88.\n\nG. Mean fresh masses in g per plant are CS 170.7, RS 146.0, BS 121.2 and NS 79.4. None of the printed rankings matches that order. C and D are duplicates.",
  },
  {
    label: '137', format: 'written',
    prompt: "Study the diagram/ graph below and answer the questions. (16 points)\n\n![2022 semifinal, response 137, exhibit 59-1](/mocks/semifinals/22-59-1.webp)\n\nFigure 26. Immune response to HIV. Source Anonymous. The graph above represents the relationship among serum concentrations of the HIV RNA, anti-HIV antibody, CD4+ and CD8+ T-cells over a 10-year period following infection of an individual with the virus.\n\nA. What is the primary explanation for the drop in HIV concentration during the 6 to 12-week period following the infection? (4 points)\n\nB. Based on the data during which time period is an individual considered infectious? (4 points)\n\nC. What is the best explanation for the gradual rise in HIV concentration after 1 year of being infected? (8 points)",
    explanation: "A. The initial peak is followed by expanding virus-specific CD8 T cells, which remove infected cells, and an antibody response. Viral RNA falls without disappearing.\n\nB. Transmission is possible during acute and chronic infection in this untreated example, including the period before antibodies are detectable. The graph does not measure individual transmission events.\n\nC. Persistent replication and declining CD4 helper function gradually undermine immune control. Antibody levels alone do not establish that the remaining virus has been cleared.",
  },
]
