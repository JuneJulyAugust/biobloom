// Within each source, items progress from identifying a relationship to applying it.
export const transferSkills: Record<string, { reasonPrompt: string; members: Record<string, number[]> }> = {
  "White blood cell families": {
    reasonPrompt: "Which term names the larger family? Can you place one example inside it and outside the smaller group?",
    members: {
      "tp-immune-nk-lineage": [1],
      "immune-cell-hierarchy": [2, 1, 4],
      "2023-Q03": [1, 2, 5, 10],
      "lab-immune-cell-identity": [1, 4, 6],
      "lab-histology-atlas": [2, 7],
    },
  },
  "Antiviral signals and their recipients": {
    reasonPrompt: "Which cell sends the warning, and what changes in the cell that receives it?",
    members: {
      "2023-Q03": [3],
      "lab-immune-cell-identity": [5, 7],
    },
  },
  "Phagocyte uptake and antigen presentation": {
    reasonPrompt: "Where is the material before uptake, and where would a T cell later encounter a piece of it?",
    members: {
      "immune-cell-hierarchy": [3, 2, 6],
      "2023-Q03": [4],
      "t-cell-recognition": [2],
      "lab-complement-antibodies": [8],
      "lab-immune-cell-identity": [8],
    },
  },
  "B-cell specificity, secretion and recall": {
    reasonPrompt: "Are you tracking what the original B cell recognizes, what its descendants secrete, or what persists after exposure?",
    members: {
      "tp-immune-plasma-cell": [1],
      "b-cell-response": [1, 3, 2, 6, 4, 5],
      "immune-cell-hierarchy": [5],
      "2023-Q03": [6, 9],
      "lab-immune-cell-identity": [3],
    },
  },
  "Antibody binding versus effector function": {
    reasonPrompt: "Which part of the antibody recognizes its target, and which part explains what happens after binding?",
    members: {
      "tp-comp-jchain": [1],
      "tp-comp-polyclonal": [1],
      "immune-complement-antibodies": [1, 2, 3, 6, 4, 5],
      "lab-complement-antibodies": [2, 1, 5, 7],
    },
  },
  "Surface tagging and terminal pores": {
    reasonPrompt: "What would you observe on the target surface if the process you chose had occurred?",
    members: {
      "tp-comp-mac-gramneg": [1],
      "complement-activation": [2, 3, 1, 5, 6],
      "immune-inflammation-route": [3, 6],
      "2022-Q27": [3, 7],
      "lab-complement-antibodies": [4, 3, 6],
      "lab-exam-disease-mechanisms": [7],
    },
  },
  "Who recognizes a target cell?": {
    reasonPrompt: "What must the responding cell recognize on the target before it can act?",
    members: {
      "tp-immune-mhc-rule": [1],
      "immune-cell-hierarchy": [4],
      "t-cell-recognition": [1, 2, 3, 5, 6],
      "2023-Q03": [5, 8],
      "lab-complement-antibodies": [8],
      "lab-immune-cell-identity": [2, 4, 8],
    },
  },
  "Recruitment, clotting and local drainage": {
    reasonPrompt: "What moves in your explanation: a circulating cell, fluid from tissue, or material sealing a break?",
    members: {
      "tp-inflam-swollen-node": [1],
      "tp-inflam-clot-parallel": [1],
      "immune-inflammation-route": [1, 2, 4, 5],
      "2022-Q27": [1, 2, 4, 5, 6, 8],
      "lab-acute-inflammation": [2, 5, 6, 7, 4, 3, 8],
      "capillary-exchange": [4],
    },
  },
  "Carbon storage and release after a meal or fast": {
    reasonPrompt: "What happened to blood glucose first, and what movement of carbon would oppose that change?",
    members: {
      "tp-glucose-fasting-liver": [1],
      "tp-glucose-glut4-block": [1],
      "endocrine-glucose-homeostasis": [1, 2, 3, 4, 5, 6],
      "lab-glucose-homeostasis": [1, 2, 3, 6, 5, 7, 4, 8],
    },
  },
  "Tropic hormones and negative feedback": {
    reasonPrompt: "Which organ changed first, and which upstream signal should respond to the change?",
    members: {
      "tp-hpa-exogenous-cortisol": [1],
      "tp-hpa-iodine-goiter": [1],
      "endocrine-hpa-feedback": [1, 2, 3],
      "thyroid-feedback": [1, 2, 3, 4, 5, 6],
      "lab-hpa-endocrine-feedback": [2, 1, 3, 4, 5, 6],
      "lab-exam-disease-mechanisms": [8],
    },
  },
  "Calcium balance across gut, bone and kidney": {
    reasonPrompt: "Where would calcium have to move for the blood concentration to change in the direction you chose?",
    members: {
      "tp-hpa-pth-kidney": [1],
      "endocrine-calcium-thyroid": [1, 3, 2, 4, 5, 6],
      "lab-hpa-endocrine-feedback": [7],
    },
  },
  "Salt retention, potassium secretion and renin": {
    reasonPrompt: "Which clue distinguishes the cause of salt retention from the kidney’s response to the resulting volume?",
    members: {
      "tp-nephron-salt-feedback-2": [1],
      "aldosterone-feedback": [1, 3, 2, 4, 5, 6],
      "2021-Q30": [1, 2, 3, 4, 5, 6, 7, 9],
      "lab-nephron-salt-feedback": [1, 3, 5, 9],
      "lab-exam-disease-mechanisms": [4],
    },
  },
  "Osmotic driving force and water permeability": {
    reasonPrompt: "What would drive water to move, and can it cross the membrane described?",
    members: {
      "tp-nephron-salt-feedback-1": [1],
      "renal-water-control": [1, 2, 5, 3, 6],
      "osmo-nephron-countercurrent": [1, 2, 3, 4, 5, 6],
      "2021-Q30": [8],
      "lab-nephron-salt-feedback": [2, 6, 4, 7, 8, 10],
      "osmosis-cell-volume": [1, 2, 3],
    },
  },
  "Filtration, reabsorption and secretion": {
    reasonPrompt: "Which compartment contains the solute first, and which compartment gains it?",
    members: {
      "filtration-and-excretion": [6, 3, 1, 2, 4, 5],
      "lab-nephron-salt-feedback": [1],
      "2021-Q30": [2, 3],
    },
  },
  "Blood flow through the two circuits": {
    reasonPrompt: "What chamber or vessel comes immediately before and after the point you picked?",
    members: {
      "tp-circ-pulmonary-vein": [1],
      "tp-heart-vessel-atlas-application": [1],
      "circ-double-circulation": [3, 1, 2, 4, 5, 6],
      "lab-circulation-routes": [1, 2, 4],
      "lab-heart-vessel-atlas": [1, 2, 8, 9],
    },
  },
  "Pressure changes and one-way valves": {
    reasonPrompt: "Which side of the valve has the higher pressure at this instant?",
    members: {
      "cardiac-valves": [1, 2, 4],
      "lab-circulation-routes": [8],
      "lab-heart-vessel-atlas": [1, 5, 7],
    },
  },
  "Volume flow, cross-sectional area and speed": {
    reasonPrompt: "Which quantity is held constant when you compare the two cross sections?",
    members: {
      "tp-circ-capillary-velocity": [1],
      "cardiac-valves": [3, 6],
      "capillary-exchange": [6],
      "lab-circulation-routes": [3, 5, 6],
    },
  },
  "Capillary filtration and lymph return": {
    reasonPrompt: "Which change favors fluid leaving the capillary, and which route could return it?",
    members: {
      "capillary-exchange": [1, 2, 3, 4],
      "tissue-pressure": [1, 2, 3, 4],
      "lab-acute-inflammation": [1],
      "lab-cell-chemistry-calculations": [9],
    },
  },
  "Portal blood and lymph from the intestine": {
    reasonPrompt: "Which vessel receives the absorbed material, and which organ will it reach next?",
    members: {
      "tp-inflam-lipids": [1],
      "tp-circ-portal-glucose": [1],
      "circ-lymph-lipid-route": [1, 2, 3, 5, 6, 4],
      "lab-heart-vessel-atlas": [4],
      "lab-circulation-routes": [7],
    },
  },
  "Oxygen content, affinity and diffusion pressure": {
    reasonPrompt: "Which measurement in the stem describes dissolved oxygen, and which describes oxygen carried on hemoglobin?",
    members: {
      "tp-gas-transfer-gradients-2": [1],
      "circ-gas-exchange-bohr": [1, 2, 3, 5, 4, 6],
      "lab-gas-transfer-gradients": [2, 3, 4, 6, 8, 9],
    },
  },
  "Carbon dioxide, ventilation and pH": {
    reasonPrompt: "What happens to dissolved carbon dioxide in your explanation, and how should that affect pH?",
    members: {
      "tp-glucose-dka-ph": [1],
      "respiratory-acid-base": [1, 2, 3, 4, 5, 6],
      "lab-hpa-endocrine-feedback": [8],
      "brain-localization": [1, 2],
    },
  },
  "Diffusion across an exchange surface": {
    reasonPrompt: "Which difference across the surface drives exchange, and what feature changes the distance or area available?",
    members: {
      "tp-gas-transfer-gradients-1": [1],
      "countercurrent-exchange": [1, 2, 4, 5, 6],
      "lab-gas-transfer-gradients": [1, 5, 7, 10],
      "lab-histology-atlas": [3],
      "lab-cell-chemistry-calculations": [5],
    },
  },
  "Structure of a tissue section": {
    reasonPrompt: "Which visible feature distinguishes your tissue from the closest alternative?",
    members: {
      "animal-tissues": [1, 2, 3, 4, 5, 6],
      "lab-histology-atlas": [1, 3, 5],
    },
  },
  "Somatic and autonomic output": {
    reasonPrompt: "Which target tissue receives the motor signal, and what neurons lie along that path?",
    members: {
      "tp-autonomic-organ-responses-1": [1],
      "tp-autonomic-organ-responses-2": [1],
      "neuro-brain-autonomic": [5, 2, 1, 3, 4, 6],
      "lab-autonomic-organ-responses": [1, 2, 5, 6, 3, 4, 7, 8, 9],
      "endocrine-hpa-feedback": [4],
    },
  },
  "Resetting an internal clock": {
    reasonPrompt: "What observation would distinguish an internal rhythm from an immediate response to a cue?",
    members: {
      "circadian-clock": [1, 2, 4, 3, 5, 6],
      "lab-brain-function-atlas": [3, 7],
    },
  },
  "Sensory input, movement and cortical location": {
    reasonPrompt: "Which function is altered, which is spared, and where is the relevant pathway?",
    members: {
      "brain-localization": [3, 4, 5, 6],
      "lab-brain-function-atlas": [2, 5, 4, 8, 9],
    },
  },
  "Skill acquisition and explicit memory": {
    reasonPrompt: "Which observation tests improved performance, and which tests conscious recall of the experience?",
    members: {
      "lab-brain-function-atlas": [1],
    },
  },
  "Electrical gradients and membrane voltage": {
    reasonPrompt: "Which ion can cross, and in what direction do its chemical and electrical forces act?",
    members: {
      "electrical-gradients": [2, 1, 3, 4, 5, 6],
      "neuro-action-potential-synapse": [4, 5, 6],
    },
  },
  "Calcium, actin and cross-bridges": {
    reasonPrompt: "Which event changes actin accessibility, and which changes the attachment of an individual myosin head?",
    members: {
      "tp-muscle-rigor": [1],
      "tp-muscle-ca-pump": [1],
      "muscle-excitation": [2, 3, 4, 6],
      "muscle-sarcomere-crossbridge": [6, 4, 5],
      "lab-sarcomere-crossbridge": [1, 5, 2, 6, 7],
    },
  },
  "Sarcomere geometry during shortening": {
    reasonPrompt: "Which endpoints define the band or distance you are comparing as filaments slide?",
    members: {
      "tp-muscle-aband": [1],
      "muscle-sarcomere-crossbridge": [1, 2, 3],
      "lab-sarcomere-crossbridge": [4, 3, 8],
      "lab-histology-atlas": [8],
    },
  },
  "A transmitter and its postsynaptic effect": {
    reasonPrompt: "Which receptor or ion current determines what the target cell does after transmitter release?",
    members: {
      "synaptic-signals": [1, 2, 6],
      "muscle-excitation": [1],
      "neuro-brain-autonomic": [6],
    },
  },
  "A behavioral trigger versus a fitness benefit": {
    reasonPrompt: "Does the evidence identify what sets off this behavior or how it affects reproductive success?",
    members: {
      "tp-behavior-explanations-1": [1],
      "behavior-proximate-ultimate": [3, 1, 2, 4, 5, 6],
      "lab-behavior-explanations": [1, 6, 4, 8, 5, 9],
    },
  },
  "Acquiring a behavior across development": {
    reasonPrompt: "Which experience or developmental window would have to change for your explanation to be true?",
    members: {
      "tp-behavior-explanations-2": [1],
      "behavior-learning": [2, 3, 4, 5, 6],
      "lab-behavior-explanations": [2, 3, 7, 10],
    },
  },
  "Ionizable side chains and binding": {
    reasonPrompt: "At the pH in the question, what charge would the side chain carry near its binding partner?",
    members: {
      "tp-amino-acid-chemistry-application": [1],
      "protein-charge": [1, 2, 3, 4, 5, 6],
      "lab-amino-acid-chemistry": [1, 3, 8],
      "macro-polymers-folding": [3],
    },
  },
  "Protein side chains, folding and covalent bridges": {
    reasonPrompt: "What interaction can these particular side chains make in the surroundings described?",
    members: {
      "tp-er-disulfide": [1],
      "lab-amino-acid-chemistry": [2, 4, 5, 7],
      "lab-protein-processing": [1],
      "macro-polymers-folding": [1, 4, 5, 6],
    },
  },
  "Microscopy, size and resolution": {
    reasonPrompt: "Which physical distance must the instrument distinguish for the proposed observation to be possible?",
    members: {
      "cell-organelles-cytoskeleton": [4, 5],
      "lab-cell-chemistry-calculations": [2],
      "lab-histology-atlas": [2],
    },
  },
  "Membrane transport and gradients": {
    reasonPrompt: "Which substance crosses, in which direction relative to its gradient, and where could the energy come from?",
    members: {
      "membrane-transport-osmosis": [2, 5, 1, 3, 4, 6],
      "electrical-gradients": [3, 4],
      "capillary-exchange": [5],
    },
  },
  "Osmolarity and tonicity": {
    reasonPrompt: "Which solute stays on one side long enough to change cell volume?",
    members: {
      "osmosis-cell-volume": [2, 1, 3, 4],
      "fish-osmoregulation": [1, 2, 3, 4, 5, 6],
      "lab-cell-chemistry-calculations": [3, 8],
    },
  },
  "Secretory cargo location and membrane topology": {
    reasonPrompt: "Which side of the membrane does the marked region face before and after the vesicle fuses?",
    members: {
      "tp-er-m6p-lysosome": [1],
      "tp-er-smooth-lipids": [1],
      "cell-secretory-er-golgi": [1, 2, 5, 3, 4, 6],
      "lab-protein-processing": [1, 2, 3, 4, 5, 6, 7, 8],
    },
  },
  "Reaction rates and saturating enzymes": {
    reasonPrompt: "Which molecule is limiting under the stated conditions, and what rate would you measure?",
    members: {
      "metabolism-enzyme-kinetics": [1, 2, 5, 6],
      "lab-cell-chemistry-calculations": [4],
    },
  },
  "Respiratory electron flow and proton coupling": {
    reasonPrompt: "Where are the electrons going, and which side of the membrane gains protons?",
    members: {
      "tp-etc-fadh2-entry": [1],
      "tp-etc-uncoupler-dnp": [1],
      "resp-electron-transport": [1, 2, 3, 4, 5, 6],
      "lab-electron-transport": [3, 7, 2, 1, 4, 6, 8],
      "cell-organelles-cytoskeleton": [3],
      "lab-respiration-ledger": [7],
    },
  },
  "Substrate-level ATP and NAD⁺ regeneration": {
    reasonPrompt: "Which molecule transfers a phosphate or accepts electrons at the particular reaction in the stem?",
    members: {
      "resp-glycolysis-fermentation": [2, 3, 1, 6],
      "lab-respiration-ledger": [1, 4, 5, 8],
    },
  },
  "Tracking carbon and reducing equivalents in the citric acid cycle": {
    reasonPrompt: "Where did you start and stop counting, and how many turns occur for the stated input?",
    members: {
      "resp-glycolysis-fermentation": [5, 4],
      "lab-respiration-ledger": [3, 2],
      "lab-electron-transport": [8],
    },
  },
  "Electron donors and the thylakoid proton gradient": {
    reasonPrompt: "Where does the electron originate, and on which side of the thylakoid do protons accumulate?",
    members: {
      "tp-etc-ps2-dark": [1],
      "photo-light-reactions-calvin": [1, 2, 3, 5],
      "photosynthetic-pigments": [4],
      "lab-photosynthesis-ledger": [1, 2, 4, 5, 7],
      "lab-electron-transport": [5],
    },
  },
  "Fixing carbon and regenerating the acceptor": {
    reasonPrompt: "How many carbon atoms enter, leave as product, and return to the acceptor pool?",
    members: {
      "tp-photosynthesis-ledger-application": [1],
      "photo-light-reactions-calvin": [4, 6, 5],
      "photo-c3-c4-cam": [1, 2, 4],
      "lab-photosynthesis-ledger": [3, 8],
    },
  },
  "Water potential and pressure flow in plants": {
    reasonPrompt: "What are the water potentials or pressures at the two locations you connected?",
    members: {
      "tp-plant-sink-switch": [1],
      "tp-plant-xylem-cavitation": [1],
      "tp-plant-casparian": [1],
      "plant-water-phloem-transport": [1, 2, 3, 4, 5, 6],
      "lab-phloem-water-potential": [3, 1, 2, 4, 5, 6, 7, 8, 9, 10],
      "lab-histology-atlas": [4],
    },
  },
  "Plant cell identity and anatomy": {
    reasonPrompt: "Which structural feature supports the job you assigned to this plant cell?",
    members: {
      "plant-anatomy-meristems": [2, 3, 4, 6],
      "plant-support-cells": [1, 2, 3, 4, 5, 6],
      "lab-histology-atlas": [4, 9],
    },
  },
  "Inheritance probabilities and conditioning": {
    reasonPrompt: "Who remains in the denominator after applying the information in the stem?",
    members: {
      "tp-gen-conditional-lethal": [1],
      "tp-inheritance-denominators-1": [1],
      "tp-inheritance-denominators-2": [1],
      "genetics-mendel-pedigree-epistasis": [1, 2, 3, 4, 5],
      "gene-interactions": [4, 5],
      "lab-inheritance-denominators": [1, 3, 2, 6, 8],
      "lab-exam-disease-mechanisms": [5],
    },
  },
  "Epistasis, sex-influenced traits and phenotype classes": {
    reasonPrompt: "Which genotypes are grouped into the same visible class under the inheritance rule?",
    members: {
      "gene-interactions": [1, 2, 3, 6],
      "genetics-mendel-pedigree-epistasis": [6],
      "lab-inheritance-denominators": [4, 5, 7],
    },
  },
  "Sex-linked allele transmission": {
    reasonPrompt: "Which parent supplied the chromosome carrying the allele in this offspring?",
    members: {
      "x-linked-inheritance": [1, 2, 3, 4, 5, 6],
      "lab-inheritance-denominators": [5, 6],
      "x-inactivation": [3, 4],
    },
  },
  "Segregation errors in meiosis": {
    reasonPrompt: "Which pair should separate at this division, and what would each resulting gamete receive?",
    members: {
      "tp-gen-nd-meiosis1": [1],
      "tp-exam-disease-mechanisms-application": [1],
      "genetics-meiosis-nondisjunction": [1, 2, 3, 4, 5, 6],
      "lab-chromosome-linkage": [5],
      "lab-exam-disease-mechanisms": [9],
    },
  },
  "Recombination fractions and linkage phase": {
    reasonPrompt: "Which classes are parental, and which offspring belong in the recombinant numerator?",
    members: {
      "tp-gen-middle-gene": [1],
      "genetics-linkage-mapping": [1, 2, 5, 3, 4, 6],
      "lab-chromosome-linkage": [1, 2, 4, 3, 8, 7, 6],
    },
  },
  "Parent of origin and gene expression": {
    reasonPrompt: "Which parent's copy is active in the individual whose phenotype you are predicting?",
    members: {
      "genomic-imprinting": [1, 2, 3, 4, 5, 6],
      "maternal-effect": [3, 6],
      "lab-exam-disease-mechanisms": [1],
    },
  },
  "RNA synthesis, protein abundance and turnover": {
    reasonPrompt: "Which measurement reports new synthesis, and which reports how much material remains?",
    members: {
      "tp-gene-expression-evidence-1": [1],
      "tp-gene-expression-evidence-2": [1],
      "molgen-eukaryotic-regulation": [1, 2, 3, 4, 5, 6],
      "lab-gene-expression-evidence": [1, 2, 5, 6, 7, 3, 8],
    },
  },
  "Reading frames, codons and charged tRNAs": {
    reasonPrompt: "Which triplet is read in this frame, and what is physically attached to the tRNA that pairs with it?",
    members: {
      "tp-codon-decoder-application": [1],
      "lab-codon-decoder": [1, 2, 3, 4, 5, 7],
    },
  },
  "Allele counts and genotype proportions": {
    reasonPrompt: "Are you counting allele copies, individuals, or an expected genotype frequency?",
    members: {
      "tp-popgen-inbreeding-p": [1],
      "evo-hardy-weinberg": [1, 2, 3, 4, 5, 6],
      "lab-population-genetics": [1, 6, 3, 7, 9],
    },
  },
  "Selection, migration and random sampling": {
    reasonPrompt: "Which observation distinguishes differential reproduction, movement, or random sampling in this population?",
    members: {
      "tp-popgen-het-advantage": [1],
      "tp-popgen-founder-drift": [1],
      "evo-selection-drift-flow": [1, 2, 3, 4, 5, 6],
      "lab-population-genetics": [2, 4, 5, 8, 10],
    },
  },
  "Community richness, evenness and species roles": {
    reasonPrompt: "Which measurement changed: the number of species, their relative abundances, or their effects on the community?",
    members: {
      "tp-eco-keystone-vs-dominant": [1],
      "tp-community-niches-evidence-1": [1],
      "lab-community-niches-evidence": [1, 2, 8, 4, 7, 10],
      "lab-ecology-foundations": [5, 8, 3],
    },
  },
  "Experimental evidence for a species interaction": {
    reasonPrompt: "What changed between treatments, and which organism’s response actually measures the proposed interaction?",
    members: {
      "tp-community-niches-evidence-2": [1],
      "lab-community-niches-evidence": [3, 5, 6, 7, 9],
      "lab-ecology-foundations": [3],
    },
  },
  "Ecosystem production, standing stock and transfer efficiency": {
    reasonPrompt: "Is the quantity a pool at one instant or a rate over an interval, and what belongs in the denominator?",
    members: {
      "tp-ecosystem-energy-budgets-1": [1],
      "tp-ecosystem-energy-budgets-2": [1],
      "lab-ecosystem-energy-budgets": [1, 2, 4, 5, 6, 7, 8, 9, 10],
      "lab-ecology-foundations": [7],
    },
  },
  "Matter cycling through food webs": {
    reasonPrompt: "Which pool loses the element, which gains it, and what process connects them?",
    members: {
      "tp-eco-energy-vs-matter": [1],
      "lab-ecology-foundations": [2],
      "lab-ecosystem-energy-budgets": [3],
    },
  },
  "Chemotaxis and local recruitment": {
    reasonPrompt: "Who releases the signal, and which cell moves along its gradient?",
    members: {
      "complement-activation": [4],
      "lab-acute-inflammation": [2, 6],
      "2022-Q27": [1, 6],
    },
  },
  "Peptide presentation and recognition specificity": {
    reasonPrompt: "Which cell displays the peptide, and which receptor inspects it?",
    members: {
      "t-cell-recognition": [2, 3, 4],
      "lab-complement-antibodies": [8],
    },
  },
  "A signaling molecule and the organ that responds": {
    reasonPrompt: "Which tissue releases the signal, and which target produces the measured change?",
    members: {
      "endocrine-hpa-feedback": [4, 5, 6],
      "lab-autonomic-organ-responses": [3, 10],
      "lab-brain-function-atlas": [6],
    },
  },
  "Return of sodium and secretion of potassium": {
    reasonPrompt: "For each ion, does the lumen or the blood gain it at this step?",
    members: {
      "renal-water-control": [4],
      "lab-nephron-salt-feedback": [1],
      "2021-Q30": [2, 3],
    },
  },
  "Flow direction versus jet velocity": {
    reasonPrompt: "Which evidence establishes the direction of flow, and which gives its speed?",
    members: {
      "cardiac-valves": [5, 3, 6],
      "lab-circulation-routes": [6],
    },
  },
  "Blood cell abundance, lifespan and concentration": {
    reasonPrompt: "Could the observation reflect production, survival, or a change in the volume of plasma?",
    members: {
      "blood-cell-turnover": [1, 5, 2, 3, 4, 6],
      "lab-histology-atlas": [2],
    },
  },
  "Heat exchange and size-dependent energy costs": {
    reasonPrompt: "What changes with surface area, and what changes with body volume in this comparison?",
    members: {
      "countercurrent-exchange": [3],
      "animal-form-thermoregulation": [4, 1, 2, 3, 5, 6],
    },
  },
  "Vessel compression, flow and tissue oxygenation": {
    reasonPrompt: "What happens to flow past the compressed segment, and which tissue depends on that flow?",
    members: {
      "tissue-pressure": [1, 2, 3, 5, 6],
      "lab-heart-vessel-atlas": [3],
    },
  },
  "Absorption, digestive secretions and micronutrients": {
    reasonPrompt: "Which step makes the nutrient available, and where would it then be absorbed?",
    members: {
      "nutrition-digestion-compartments": [1, 2, 6, 3, 4, 5],
      "circ-lymph-lipid-route": [1, 2],
    },
  },
  "Joint surfaces and permitted movement": {
    reasonPrompt: "Which axis or range of movement do the shapes of the contacting surfaces permit?",
    members: {
      "synovial-joints": [1, 2, 3, 6, 4, 5],
    },
  },
  "Conduction along a myelinated or unmyelinated axon": {
    reasonPrompt: "Where does local current spread, and where must the next action potential be regenerated?",
    members: {
      "neuro-action-potential-synapse": [1, 3, 2],
    },
  },
  "A circuit’s output and the evidence for its effect": {
    reasonPrompt: "What changed in the circuit, and which recorded response supports the proposed output?",
    members: {
      "synaptic-signals": [3, 4, 5],
    },
  },
  "Excitation and calcium release in muscle": {
    reasonPrompt: "Where does the electrical signal travel before calcium reaches the contractile machinery?",
    members: {
      "muscle-excitation": [2, 3, 5, 6],
      "muscle-sarcomere-crossbridge": [6],
    },
  },
  "Retinal circuitry and perception": {
    reasonPrompt: "Which retinal signal changes first, and how does the downstream cell respond to it?",
    members: {
      "sensory-transduction": [2, 1, 3, 6, 4, 5],
    },
  },
  "Linear and angular acceleration": {
    reasonPrompt: "Is the head tilting, accelerating in a straight line, or changing its rate of rotation?",
    members: {
      "vestibular-sensing": [1, 6, 3, 2, 5, 4],
    },
  },
  "Compass direction versus position": {
    reasonPrompt: "Would the cue tell an animal which way to head, where it is, or both?",
    members: {
      "animal-navigation": [1, 6, 3, 2, 4, 5],
    },
  },
  "Sensory cues that release behavior": {
    reasonPrompt: "Which part of the stimulus could be varied independently to test what triggers the response?",
    members: {
      "behavior-learning": [1, 5, 6],
      "lab-behavior-explanations": [1, 6],
    },
  },
  "Mate choice and differential reproductive success": {
    reasonPrompt: "What evidence links the trait to differences in mating or offspring production?",
    members: {
      "sexual-selection": [1, 2, 4, 3, 5, 6],
      "behavior-proximate-ultimate": [5, 6],
    },
  },
  "Kin relatedness and the costs of helping": {
    reasonPrompt: "Whose reproductive gain enters the benefit term, and how is it weighted against the helper’s cost?",
    members: {
      "kin-selection": [3, 4, 1, 2, 5, 6],
    },
  },
  "Energy return per unit foraging time": {
    reasonPrompt: "What energy gain and what search or handling time enter the comparison?",
    members: {
      "optimal-foraging": [1, 2, 4, 5, 3, 6],
    },
  },
  "Backbone hydrogen bonds and turn geometry": {
    reasonPrompt: "Which atoms can make the hydrogen bond, and does the local backbone fit the proposed shape?",
    members: {
      "macro-polymers-folding": [2, 4],
      "lab-amino-acid-chemistry": [4],
    },
  },
  "Polymer structure reveals its subunits": {
    reasonPrompt: "What unit repeats across the linkage, and what would cleavage release?",
    members: {
      "macromolecule-identification": [1, 2, 3, 4, 5, 6],
      "lab-gene-expression-evidence": [4],
    },
  },
  "The hydrophobic interior and membrane-spanning proteins": {
    reasonPrompt: "Which side chains face the membrane core, and which could face an aqueous compartment?",
    members: {
      "membrane-structure": [1, 5, 2, 3, 4, 6],
      "cell-junctions": [6],
    },
  },
  "Identifying cellular structures by their work": {
    reasonPrompt: "Which visible structure or product ties this compartment to the job you selected?",
    members: {
      "cell-organelles-cytoskeleton": [1, 2, 3, 6],
    },
  },
  "Channels connecting adjacent cells": {
    reasonPrompt: "What moves between the two cells, and which boundary must the connecting structure cross?",
    members: {
      "cell-junctions": [1, 2, 3, 4, 5],
    },
  },
  "Protection during desiccation": {
    reasonPrompt: "Which cellular structure is at risk as water is lost, and what would preserve it?",
    members: {
      "osmosis-cell-volume": [5, 6],
    },
  },
  "Feedback inhibition in a metabolic pathway": {
    reasonPrompt: "Which reaction is regulated, and how would an increase in the end product affect its flux?",
    members: {
      "metabolism-enzyme-kinetics": [3, 4, 6],
    },
  },
  "Absorption spectrum versus action spectrum": {
    reasonPrompt: "What is plotted on the vertical axis: light absorbed or a biological response to light?",
    members: {
      "photosynthetic-pigments": [1, 2, 3, 4, 5, 6],
      "lab-photosynthesis-ledger": [2],
    },
  },
  "Spatial and temporal separation of carbon fixation": {
    reasonPrompt: "In the proposed plant, do the two fixation steps occur in different cells or at different times?",
    members: {
      "photo-c3-c4-cam": [1, 2, 3, 4, 5, 6],
    },
  },
  "Meristems and secondary growth": {
    reasonPrompt: "Where are the dividing cells, and does their activity add length or girth?",
    members: {
      "plant-anatomy-meristems": [1, 3, 2, 4, 5, 6],
    },
  },
  "Floral whorls and their combinations of gene activity": {
    reasonPrompt: "Which genes act together in this whorl, and which floral organ would that combination specify?",
    members: {
      "floral-identity": [2, 1, 3, 4, 5, 6],
    },
  },
  "Ploidy and the fern life cycle": {
    reasonPrompt: "Which event changed chromosome-set number on the path you traced?",
    members: {
      "plant-alternation-generations": [2, 1, 3, 6],
    },
  },
  "Comparative evidence for plant relationships": {
    reasonPrompt: "Which trait is shared, and where would its acquisition fit on the proposed tree?",
    members: {
      "plant-alternation-generations": [4, 5],
    },
  },
  "Maternal products in eggs": {
    reasonPrompt: "Was the material placed in the egg before fertilization, or made from the embryo’s own genes afterward?",
    members: {
      "maternal-effect": [1, 3, 2, 5, 4, 6],
    },
  },
  "X inactivation and cell lineage": {
    reasonPrompt: "Which X was active in the founding cell, and what would its descendants inherit?",
    members: {
      "x-inactivation": [3, 1, 2, 4, 5, 6],
    },
  },
  "Resolution and controls in chromosome assays": {
    reasonPrompt: "What scale of change could this assay resolve, and what comparison verifies the signal?",
    members: {
      "biotech-methods-comparison": [1, 2, 4, 3, 5, 6],
    },
  },
  "Repeat orientation, dosage and rearrangement": {
    reasonPrompt: "How are the repeated segments oriented, and does the proposed product change copy number?",
    members: {
      "genomes-evolution-elements": [1, 2, 4, 3, 5, 6],
    },
  },
  "Estimating abundance from marked individuals": {
    reasonPrompt: "Which fish count as recaptures, and how does that count enter the estimate?",
    members: {
      "lab-ecology-foundations": [10],
    },
  },
  "Population growth versus a change in census size": {
    reasonPrompt: "Which changes to the count come from births, deaths, immigration or emigration during this interval?",
    members: {
      "tp-eco-logistic-peak": [1],
      "lab-ecology-foundations": [4, 6, 1, 9],
    },
  },
  "Coronary supply and venous return": {
    reasonPrompt: "Are you tracing oxygen delivery to the heart muscle or blood returning from that muscle?",
    members: {
      "lab-heart-vessel-atlas": [3, 6],
    },
  },
  "Acidity and the logarithmic pH scale": {
    reasonPrompt: "Which way did pH move? What factor does that change imply for hydrogen ion activity?",
    members: {
      "lab-cell-chemistry-calculations": [10],
      "tp-glucose-dka-ph": [1],
    },
  },
  "Concentration, dilution and conserved amounts": {
    reasonPrompt: "What quantity stays constant between the two measurements, and what units did you use?",
    members: {
      "lab-cell-chemistry-calculations": [1, 3],
    },
  },
  "Purine salvage and breakdown": {
    reasonPrompt: "Which substrate could be reused, and where would it go if the salvage reaction were lost?",
    members: {
      "lab-exam-disease-mechanisms": [2, 6],
    },
  },
  "A substitution in hemoglobin and its consequences": {
    reasonPrompt: "How does the substituted side chain affect interactions between hemoglobin molecules in the stated oxygen condition?",
    members: {
      "lab-amino-acid-chemistry": [6],
      "lab-exam-disease-mechanisms": [3, 10],
    },
  },
  "Barrier defenses before antigen-specific expansion": {
    reasonPrompt: "Where is the material when the first defense meets it, and has a specific lymphocyte clone expanded yet?",
    members: {
      "2023-Q03": [7, 4, 6],
      "immune-inflammation-route": [6],
    },
  },
  "The last steps before entry into the citric acid cycle": {
    reasonPrompt: "Which carbons enter acetyl-CoA, and which reaction supplies the reducing equivalent counted here?",
    members: {
      "tp-respiration-ledger-application": [1],
      "lab-respiration-ledger": [5, 6],
      "resp-glycolysis-fermentation": [1, 2],
    },
  },
  "Cyclic electron flow and its products": {
    reasonPrompt: "Where does the excited electron return, and which products can still form along that route?",
    members: {
      "lab-photosynthesis-ledger": [2, 4, 5, 6],
      "photo-light-reactions-calvin": [2, 3],
    },
  },
  "Reading frame and translation termination": {
    reasonPrompt: "From the specified start, which three bases fall together at the position you chose?",
    members: {
      "lab-codon-decoder": [1, 4, 6, 8],
    },
  },
  "Gas exchange surfaces in lungs and leaves": {
    reasonPrompt: "Which cells or air spaces shorten the route between the air and the exchanging surface?",
    members: {
      "tp-histology-atlas-application": [1],
      "lab-histology-atlas": [3, 6],
      "lab-gas-transfer-gradients": [7],
    },
  },
  "Hypothalamic input and homeostatic output": {
    reasonPrompt: "What variable is being sensed, and which output could bring it toward its previous value?",
    members: {
      "tp-brain-function-atlas-application": [1],
      "lab-brain-function-atlas": [3, 6],
      "endocrine-hpa-feedback": [1],
    },
  },
  "Scaling with length, area and volume": {
    reasonPrompt: "When length doubles, which factor applies to the measured quantity: length, area or volume?",
    members: {
      "tp-cell-chemistry-calculations-application": [1],
      "lab-cell-chemistry-calculations": [2, 5, 6, 7],
      "animal-form-thermoregulation": [3],
    },
  },
}
