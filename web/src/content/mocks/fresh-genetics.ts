import type { FreshItem } from './fresh-item'

export const genetics: FreshItem[][] = [
  [ // Form D
    [
      "Tall stems and red fruit are dominant traits at two linked loci. A double heterozygote is crossed with a short, yellow-fruited tester. If all offspring survive equally, which phenotypes reveal recombinant gametes?\n\n![Counts for tall plants are 57 red and 243 yellow. Short plants include 257 red and 43 yellow.](/mocks/fresh-genetics-d.svg)",
      "Tall red and short yellow", "Tall yellow and short red", "Tall red and tall yellow", "Tall red and short red", "Short red and short yellow",
      "The tester contributes only recessive alleles. The abundant tall yellow and short red classes reveal the original pairings. Tall red and short yellow combine alleles from opposite homologs.",
    ],
    [
      "Two unaffected parents have a daughter with a fully penetrant autosomal recessive disorder. Assume ordinary Mendelian inheritance without new mutations. Given that their next two children are healthy, what is the probability that exactly one of those two is a carrier?",
      "4/9", "1/4", "1/2", "2/9", "2/3",
      "Both parents must be carriers. Among healthy children the carrier chance is 2/3. Either child can be the carrier. The two possible orders give 2 × (2/3) × (1/3) = 4/9.",
    ],
    [
      "A moth expresses the same pigment gene S in its legs and in a narrow wing band. Two upstream deletions change the amount of S transcript as shown in relative units. Measurement uncertainty is ±3 units. Which model best explains the results?\n\n|Deletion|Wing band|Leg|\n|---|---|---|\n|Neither|90|60|\n|X|4|58|\n|Y|88|3|",
      "X and Y promote expression in different tissues", "Y is the only promoter for S in both tissues", "X encodes a repressor specific to the leg", "Both regions are required for transcription in every tissue", "Y is needed for expression in the wing band",
      "Losing X selectively reduces wing expression and losing Y reduces leg expression. Separate regulatory elements can drive one coding region in different places.",
    ],
    [
      "A species has six chromosome pairs, each with a distinct maternal and paternal homolog. Ignoring crossing over, how many different chromosome combinations can occur in its normal gametes over many meioses?",
      "64", "12", "36", "128", "4096",
      "Each of six pairs contributes one of two homologs independently. Count 2⁶ arrangements. The 12 chromosomes in a body cell are paired choices.",
    ],
    [
      "A flightless beetle species colonizes a lava field. After a darkening eruption, the frequency of dark beetles rises in one generation. Which finding most directly supports selection on inherited color?",
      "Dark color is inherited and raises reproductive success", "Dark and pale beetles survive equally and have equal fertility", "All individuals darken at high temperatures and revert after cooling", "Only dark adults arrive from a neighboring valley", "A small random sample happens to contain more dark adults",
      "A response to selection requires inherited differences associated with reproductive success. Immigration can also shift frequencies but need not favor any resident phenotype.",
    ],
    [
      "A diploid population is in Hardy–Weinberg equilibrium at an autosomal locus with three alleles at frequencies 0.5, 0.3 and 0.2. What fraction is heterozygous at this locus?",
      "0.62", "0.38", "0.30", "0.50", "0.76",
      "The three homozygote frequencies sum to 0.25 + 0.09 + 0.04 = 0.38. The remaining fraction, 1 − 0.38 = 0.62, includes all three heterozygous genotypes.",
    ],
    [
      "A marsupial gene has four exons. An adult transcript contains exons 1, 2 and 4. A fetal transcript contains 1, 3 and 4. Which observation most directly supports the idea that the two messages arise by alternative splicing of the same type of precursor?",
      "The same four-exon precursor occurs in both tissues", "Exons 2 and 3 have different lengths", "The two proteins bind different substrates", "Both tissues have the same chromosome number", "The adult transcript has a longer poly(A) tail",
      "A precursor containing both internal exons supplies the material for either splice pattern. Mature protein function alone cannot show how the RNAs arose.",
    ],
    [
      "Two cricket populations meet after a long separation. Their hybrids survive but have low fertility. In the overlap zone females discriminate between songs much more sharply than females elsewhere, even after common rearing. Which process best explains the geographic pattern?",
      "Reinforcement", "Hybrid vigor", "A random founder effect with no local selection", "Relaxation of mate discrimination", "Stabilizing selection for an intermediate song",
      "Females that avoid low-fertility hybrid offspring can leave more descendants where both songs occur. This strengthens a barrier before mating in response to a cost after mating.",
    ],
    [
      "Which comparison is the strongest evidence that two proteins share ancestry despite having different present functions?",
      "Matching rare insertions across several aligned domains", "The same number of amino acids", "Binding the same ion under the same conditions in different cells", "Similar abundance in young leaves", "The same fraction of charged residues",
      "Shared details across long sequences are unlikely to arise repeatedly by chance. Ion binding can evolve independently under similar chemical constraints.",
    ],
  ],
  [ // Form E
    [
      "A dihybrid with alleles in trans (Ab/aB) produces 12% recombinant gametes. Each reciprocal class is equally frequent within its pair. It is crossed to an ab/ab tester. Of 500 offspring, how many are expected to be recessive at both loci?",
      "30", "60", "110", "220", "440",
      "In trans, ab is recombinant. It shares the 12% recombinant fraction equally with AB. The tester always supplies ab, so 0.06 × 500 = 30.",
    ],
    [
      "In a bird species, males are ZZ and females ZW. A female with a recessive Z-linked white allele is crossed with a male homozygous for the dominant brown allele. Which offspring inherit the mother's white allele?",
      "All sons and no daughters", "All daughters and no sons", "Half the sons and half the daughters", "All sons and all daughters", "Half the daughters and no sons",
      "Sons get a Z from each parent. Daughters get their only Z from the father and a W from the mother. Inheritance of the allele need not produce white feathers.",
    ],
    [
      "A dominant variant eliminates a visible pigment in 70% of heterozygotes. A heterozygote mates with an individual lacking the variant. Assuming independent expression and no other cause of pigment loss, what is the chance that their first two offspring both lack pigment?",
      "12.25%", "24.5%", "35%", "49%", "70%",
      "An offspring must inherit the variant and express it. The probability is 0.5 × 0.7 = 0.35. For two independent offspring, square 0.35.",
    ],
    [
      "An ancestral grass with seven chromosome pairs hybridizes with another grass with nine pairs. Each contributes a normal gamete. The sterile hybrid doubles its chromosome set once, restoring homologous pairing. How many paired units, called bivalents, should form in the fertile descendant if pairing occurs only between true homologs?",
      "16", "8", "14", "18", "32",
      "The hybrid receives 7 + 9 single chromosomes. Doubling produces 32 chromosomes with 16 matching pairs. A bivalent counts as one pair.",
    ],
    [
      "A DNA variant changes a codon for leucine into a synonymous leucine codon. Which result would most clearly refute a claim that this change has no effect on gene expression?",
      "The variant transcript is often spliced to omit that exon", "Both codons recruit a leucine-bearing tRNA", "The genomic coding region has the same length", "The two full-length products have identical amino acid sequences", "The variant preserves the reading frame of the full-length transcript",
      "An exon can contain signals that help direct splicing. Preserving one codon's meaning does not guarantee that the exon stays in the mature RNA.",
    ],
    [
      "A recessive allele confers an advantage only in homozygotes. In a large randomly mating population it starts at 1%. Why is its initial change by selection likely to be small even when homozygotes have high survival?",
      "Most copies are hidden in heterozygotes", "Most copies are in the favored homozygotes", "Rare advantageous alleles cannot be transmitted", "A recessive allele undergoes more frequent mutation", "Selection acts only on dominant alleles",
      "The favored homozygotes start at 0.01² = 0.0001, while heterozygotes occur at about 0.0198. Selection initially sees very few copies through the favored phenotype.",
    ],
    [
      "Four equal-sized isolated populations begin with identical allele frequencies at one neutral locus. The graph shows the next 30 generations. What best explains the divergence if the habitat never changes?\n\n![Four independent populations begin at 0.5 and fluctuate to 0.91, 0.09, 0.60 and 0.24.](/mocks/fresh-genetics-e.svg)",
      "Random sampling of parents and gametes", "A repeated selective advantage of the same allele in all populations", "High migration among all four populations", "Independent assortment forcing frequencies toward one-half", "Selection favoring heterozygotes in each population",
      "Neutral alleles fluctuate because only some copies reach the next generation. Independent samples can diverge in either direction. Migration would tend to bring them together.",
    ],
    [
      "A snail's shell coiling direction is determined by the nuclear genotype of its mother. D is dominant for right-handed coiling over d for left-handed coiling. A dd mother and DD father produce F₁ daughters, which mate with dd males. Which coiling pattern is expected?",
      "F₁ left-handed and F₂ all right-handed", "F₁ right-handed and F₂ half left-handed", "F₁ left-handed and F₂ half left-handed", "F₁ and F₂ all left-handed", "F₁ and F₂ all right-handed",
      "The dd mother determines the F₁ phenotype. Every F₁ daughter is Dd and supplies the maternal factors for right-handed development to all her offspring, even dd offspring.",
    ],
    [
      "An undisturbed canyon exposes two dated volcanic ash layers. Assume no fossil material was moved from older deposits. Which inference is justified?\n\n![A fossil lies between ash dated to 34 million years above and 36 million years below.](/mocks/evidence-genetics-e.svg)",
      "The lineage existed between 34 and 36 million years ago", "The species originated exactly 35 million years ago", "The lineage first evolved after the younger ash fell", "The lineage went extinct before the older ash fell", "All layers below the fossil are younger than 34 million years",
      "The two ash layers bracket burial. One fossil establishes presence in that interval without pinpointing either origin or extinction.",
    ],
  ],
  [ // Form F
    [
      "A breeder crosses long-fruited and round-fruited squash lines that breed true. All F₁ plants bear oval fruit. Among F₂ plants, 98 bear long fruit, 207 oval and 95 round. Crossing oval F₁ plants to the long-fruited line should produce which distribution under the simplest one-locus model?",
      "Equal numbers of oval and long", "Only oval", "Three oval to one long", "Two oval to one long to one round", "Equal numbers of long and round",
      "The F₂ ratio near 1:2:1 suggests incomplete dominance. A heterozygote crossed to one homozygote produces the intermediate and that parental phenotype equally.",
    ],
    [
      "The diagram shows the same chromosome region on two homologs. Each letter marks a unique DNA segment. Which structure permits pairing of corresponding segments during prophase I?\n\n![One homolog has bands P–Q–R–S–T and the other has bands P–S–R–Q–T.](/mocks/evidence-genetics-f.svg)",
      "An inversion loop", "A chain linking all four homologous pairs", "A replication fork", "An unpaired terminal deletion", "An extra centromere between Q and R",
      "The central segment is present in reverse order. Looping it aligns homologous sequences. A deletion would leave missing material rather than an exact reversal.",
    ],
    [
      "Gametes in one population carry the alleles below. Under random fertilization, what proportion of zygotes are heterozygotes?\n\n|Gamete|A|a|\n|---|---|---|\n|Egg|20%|80%|\n|Sperm|80%|20%|",
      "0.68", "0.16", "0.32", "0.50", "0.64",
      "For Aa, the egg can supply A and the sperm can supply a (0.2 × 0.2 = 0.04), or the egg can supply a and the sperm can supply A (0.8 × 0.8 = 0.64). Add the two probabilities to get 0.68.",
    ],
    [
      "A fully penetrant trait occurs in two unrelated families. In the first, two affected parents have an unaffected daughter. In the second, an affected father and an unaffected mother have an affected son and an unaffected daughter. Which simple inheritance mode fits both families without new mutations?",
      "Autosomal dominant", "Autosomal recessive", "X-linked dominant", "X-linked recessive", "Strict maternal mitochondrial inheritance",
      "Two heterozygous affected parents can produce an unaffected daughter. An affected father would transmit an X-linked dominant allele to every daughter. Two affected recessive parents cannot produce an unaffected daughter.",
    ],
    [
      "A moth's developing wing contains two cell types. Both have the same transcription factor, but its target gene is transcribed only in scales. Which finding best supports differential access to the target DNA?",
      "Only scales expose the promoter", "The same DNA sequence occurs in both cells", "The target protein degrades faster outside scales", "The transcription factor has identical mass in both cells", "The mature RNA has a cap in scales",
      "Accessible chromatin can permit factor binding at the promoter. Protein turnover could change protein abundance after transcription, leaving the transcription difference unexplained.",
    ],
    [
      "Here are distances between three loci in map units. Which statement best explains why the observed recombinant fraction between the outer loci could be smaller than 28%?\n\n![A, B and C are at 0, 12 and 28 map units respectively.](/mocks/fresh-genetics-f.svg)",
      "Some double crossovers restore parental combinations of the outer markers", "Map distances always shrink with the number of loci", "A crossover between adjacent markers must change the outer markers twice", "The central locus blocks independent assortment of entire chromosome pairs", "Each recombinant necessarily dies before scoring",
      "A chromatid that switches homologs in both intervals can recover its parental outer markers while changing the middle allele. Counting endpoint recombinants misses those exchanges.",
    ],
    [
      "Among 100 island birds, 40% are immigrants. The mainland source has a neutral allele at frequency 0.8 and the preexisting island residents at 0.3. What allele frequency is expected in the combined adult population?",
      "0.50", "0.20", "0.44", "0.55", "0.62",
      "Weight each frequency by the corresponding population share. Immigrants contribute 0.4 × 0.8 = 0.32 and residents contribute 0.6 × 0.3 = 0.18. Together they give 0.50.",
    ],
    [
      "In a fossil lineage, individuals with intermediate jaw depths leave fewer offspring than either extreme. Which additional feature would most directly promote divergence into two reproductively isolated groups?",
      "Assortative mating by jaw depth", "Random mating across the full jaw range", "Greater survival of intermediate hybrids", "Equal success at processing both food sizes", "Increased interbreeding between extremes",
      "Disruptive selection already favors extremes. Assortative mating reduces gene exchange between them, while random mating keeps recreating intermediates.",
    ],
    [
      "Similar streamlined bodies occur in a shark, a dolphin and an extinct marine reptile. Fossil evidence indicates that their lines independently acquired this profile from less streamlined ancestors. Which conclusion is strongest?",
      "Selection in water favored similar shapes independently", "The three form a clade excluding all other vertebrates", "The last common vertebrate ancestor must have been dolphin-shaped", "Body shape is always more reliable than DNA for ancestry", "The three lineages share identical developmental pathways for fins",
      "Relatedness assessed independently places the streamlined species in distant groups. Similar physical demands can produce convergent features without making the groups close relatives.",
    ],
  ],
  [ // Form G
    [
      "Two unlinked genes control flower color. At least one A allele produces blue petals regardless of B. Among aa plants, B produces red and bb produces white. Two AaBb plants mate. Among nonblue offspring, what fraction are expected to be red?",
      "3/4", "3/16", "1/4", "9/16", "2/3",
      "Every nonblue offspring is aa. Conditioning on that locus leaves a standard Bb × Bb cross at the independent locus, where three quarters have a dominant B.",
    ],
    [
      "A gene contains two nearby single-base deletions separated by 19 intact coding bases. Which additional change, entirely within the coding region, restores the original reading frame downstream of all three changes?",
      "Deletion of one more nucleotide", "Insertion of one nucleotide", "Deletion of three nucleotides", "Insertion of three nucleotides", "Insertion of four nucleotides",
      "Losing three bases in total restores the triplet register downstream. Inserting one would leave a net loss of one. The intervening codons can still be altered.",
    ],
    [
      "One crossover occurs between two linked genes in 32% of meiotic cells. All other meioses have zero exchanges between the genes. Assuming all products survive, what fraction of gametes are recombinant?",
      "16%", "8%", "32%", "50%", "64%",
      "A single exchange involves two nonsister chromatids out of four. Each crossover meiosis contributes half recombinant gametes, so 0.32 × 0.5 = 0.16.",
    ],
    [
      "An identical chromosome number occurs in two species whose hybrids are sterile. The hybrid's chromosomes fail to form normal bivalents. Which explanation best fits the observation?",
      "Structural differences disrupt homolog pairing", "Equal chromosome counts guarantee identical gene order", "The parents must have identical genome sizes", "The hybrid fails to separate sister chromatids during fertilization", "Every chromosome in the hybrid has three homologs",
      "Chromosome count alone does not specify homology. Rearrangements or sequence divergence can prevent regular pairing, producing unbalanced gametes.",
    ],
    [
      "Local and immigrant grasses are transplanted between a dry ridge and wet valley. The figure gives lifetime viable seeds per plant. Which inference is best supported?\n\n![Ridge plants produce 84 seeds on the ridge and 49 in the valley. Valley plants produce 42 on the ridge and 91 in the valley.](/mocks/fresh-genetics-g.svg)",
      "Both populations show a home-site advantage", "The valley population has greater fitness in both habitats", "The ridge population performs identically in both sites", "The ridge population has greater fitness in both habitats", "Neither habitat changes the ranking of populations",
      "Compare origins within each destination. Ridge plants outperform valley plants on the ridge, while valley plants win in the valley. Reversing the ranking supports local adaptation.",
    ],
    [
      "The effective population size of an annual plant is 100, 100 and 10 over three successive generations. Using the harmonic mean, what is the effective size across the interval?",
      "25", "10", "30", "55", "70",
      "Divide three by 1/100 + 1/100 + 1/10. The result is 25. The arithmetic mean of 70 underweights the generation with the strongest drift.",
    ],
    [
      "Two affected siblings carry the same recessive allele on both homologs. Both have the condition, but one has only mild symptoms while the other has extensive symptoms. Which concept directly describes this difference?",
      "Variable expressivity", "Incomplete penetrance demonstrated by these siblings", "Codominance of two alleles", "Sex-linked inheritance established by severity", "Failure of segregation",
      "Expressivity describes how strongly a phenotype appears among people who show it. Both siblings express the phenotype, so this comparison supplies no unaffected carrier of the causal genotype.",
    ],
    [
      "The labels on the two branches give the neutral substitution rate per million years. Assume constant rates, negligible repeated substitutions and no ancestral variation. When did the species split?\n\n![Each branch accumulates 0.5% substitutions per million years. The species differ at 6% of sites.](/mocks/evidence-genetics-g.svg)",
      "6 million years ago", "3 million years ago", "12 million years ago", "1.5 million years ago", "24 million years ago",
      "Both descendant branches accumulate substitutions. Their combined rate is 1% per million years, so 6% corresponds to six million years of separation.",
    ],
    [
      "During a prolonged drought, seeds become scarce and mostly hard. Survivors had deeper beaks before the drought than birds that died. Yet offspring of the survivors and offspring of a random pre-drought sample have the same mean beak depth when raised together. What is the safest inference?",
      "Adult selection without a detectable offspring response", "A permanent shift in inherited beak size occurred during this drought", "A new dominant allele must have fixed", "The environment had no influence on beak development", "All beak differences are necessarily genetic",
      "A shift among survivors can show phenotypic selection. An evolutionary response requires transmission of relevant differences, which the offspring means do not establish here.",
    ],
  ],
  [ // Form H
    [
      "Two siblings share one parent with a fully penetrant autosomal recessive condition and one homozygous for the usual allele. Each sibling has a child with an unrelated heterozygote. What is the probability exactly one of these two children has the condition?",
      "3/8", "1/16", "1/4", "1/2", "9/16",
      "Both siblings must be heterozygotes. Each child has a 1/4 risk. Either child could be the affected one, so the chance is 2 × (1/4) × (3/4) = 3/8.",
    ],
    [
      "A female mammal heterozygous for an X-linked coat-color locus has large patches of two colors. Separate skin patches contain the same two DNA alleles, but each expresses mainly one allele. Which mechanism best explains clone-sized patches?",
      "Clonal inheritance of X inactivation", "Independent assortment at every mitosis", "Loss of the unexpressed chromosome from every cell in each patch", "Parent-of-origin silencing of the same allele throughout the animal", "Crossing over between homologs at every cell division",
      "Inactivating one X establishes different active alleles in different cells. Descendants preserve that choice, forming patches with matching DNA but distinct expression.",
    ],
    [
      "A father with blood type A and a mother with blood type B have a child of type O. Under the standard ABO model, what is the chance that the next two children have different blood types from each other?",
      "3/4", "1/4", "1/2", "3/8", "9/16",
      "Both parents carry the O allele, giving four equally likely phenotypes. Whatever the first child's type, three of the four types are different for the second.",
    ],
    [
      "At one locus a population has allele frequencies 0.7 and 0.3. Heterozygotes make up 0.21 of adults. Using F = 1 − observed heterozygosity / expected heterozygosity, what value measures the heterozygote deficit?",
      "0.50", "0.21", "0.42", "0.70", "0.79",
      "Expected heterozygosity is 2 × 0.7 × 0.3 = 0.42. The observed fraction is half that value. The index measures proportional deficit, not the absolute difference.",
    ],
    [
      "A researcher compares fish from upstream and downstream. The same-size enzyme is four times as abundant upstream, while mature RNA counts and first-order enzyme degradation rate constants are equal. At steady state which difference most directly explains the pattern?",
      "Higher translation per mature RNA upstream", "A shorter enzyme half-life upstream", "Lower translation per mature RNA upstream", "An upstream duplication that doubles the measured transcript count", "A fourfold increase in transcription offset by equally fast RNA decay alone",
      "At steady state equal degradation rate constants make abundance proportional to production rate. With equal RNA, the upstream fish must produce more protein per transcript.",
    ],
    [
      "Two species occupy the same meadow. Adults can mate, and hybrids survive and reproduce. The offspring of those hybrids often develop abnormally or fail to reproduce. Which barrier best fits?",
      "Hybrid breakdown", "Gametic isolation", "Reduced first-generation hybrid viability", "Temporal isolation", "Mechanical isolation",
      "The initial hybrids are fertile. The cost appears in later generations as new combinations of parental alleles arise, the pattern called hybrid breakdown.",
    ],
    [
      "A large population starts with equal frequencies of A and a. Mating is random. Given the survival rates shown, what is the frequency of A among surviving adults?\n\n![Survival is 60% in AA, 100% in Aa and 60% in aa.](/mocks/evidence-genetics-h.svg)",
      "0.50", "0.30", "0.375", "0.625", "0.80",
      "Surviving genotype weights are 0.15, 0.50 and 0.15. The homozygotes decline equally and each heterozygote contributes both alleles. Genotype frequencies shift while the allele ratio stays equal.",
    ],
    [
      "In a population of 500 diploids, a neutral allele first appears in 10 copies. A different population of 50 diploids has the same allele in 10 copies. Without mutation or migration, which statement describes eventual fixation under neutral drift?",
      "It is ten times as likely in the smaller population", "It is equally likely because the number of copies is equal", "It is ten times as likely in the larger population", "It is certain in both populations", "It is twice as likely in the smaller population",
      "A neutral allele's fixation probability equals its initial frequency. Ten copies among 100 yield 0.10, compared with 0.01 among 1,000.",
    ],
    [
      "In a lineage of cave salamanders, eye development still begins in embryos but the organs regress before adulthood. Surface relatives retain fully functional eyes. Which conclusion is best supported by the embryonic evidence?",
      "Part of an ancestral eye program persists", "The cave lineage never had ancestors with eyes", "Embryos acquire eyes because they need to see underground", "Adult regression must always be an adaptation for saving energy", "Adult blindness requires loss of all genes for visual development",
      "Early development can persist even when the adult structure is reduced. The embryo reveals retained machinery but cannot by itself distinguish energy-saving selection from relaxed selection.",
    ],
  ],
  [ // Form I
    [
      "For a gene subject to imprinting, which prediction follows for a child if the imprints reset normally?\n\n|Observation|Result|\n|---|---|\n|Copy expressed|Maternally inherited|\n|Father|Inherited a loss-of-function allele from his mother|\n|Mother|Two normal copies|\n|Child|Received the paternal loss-of-function allele|",
      "The child expresses the normal maternal copy", "The child expresses only the paternal loss-of-function copy", "Both copies retain the imprint they had in the father", "Only sons express the mutant copy", "Only daughters express the mutant copy",
      "The transmitted allele now comes through sperm. Its imprint reflects the sex of the transmitting parent, so the child's paternal allele is silent even though it was expressed in the father.",
    ],
    [
      "For a diploid species with n = 5, how many DNA molecules are present in one cell immediately after meiosis I but before meiosis II? Count one double helix as one molecule and ignore organelles.",
      "10", "5", "20", "15", "40",
      "The cell has five chromosomes, each still composed of two sister chromatids. Each chromatid contains one DNA molecule. Sister separation comes in meiosis II.",
    ],
    [
      "Two siblings carry the same rare variant, inherited on a paternal chromosome. The variant is undetectable in repeated blood samples from either parent. Which explanation best reconciles these findings without independent recurrences?",
      "Mosaicism involving paternal sperm precursors", "Strict mitochondrial inheritance", "The same allele must have arisen independently in both siblings", "A recessive allele is physically absent from heterozygous blood cells", "Every paternal cell carries the variant at the same frequency",
      "A change early in the father's development could reach a lineage that produces sperm without reaching his blood cells. Both siblings could then inherit the same rare copy.",
    ],
    [
      "Three marker pairs give the recombination frequencies shown. The connecting lines identify comparisons, not physical distances. Assuming precise estimates and ordinary Mendelian segregation, which interpretation is strongest?\n\n![Recombination frequencies are 28% for R and T, 32% for T and S, and 50% for R and S.](/mocks/evidence-genetics-i.svg)",
      "R and S can lie far apart on the chromosome containing T", "R and S must be on different chromosomes", "The three genes must occupy a single locus", "A recombination frequency of 50% means every gamete is recombinant", "T must occur independently on two chromosomes",
      "Each gene is linked to T. Multiple crossovers over a long span can make the endpoints behave as if independent, so the R–S result alone cannot establish separate chromosomes.",
    ],
    [
      "A beetle makes pigment only if it inherits B. A separate gene produces an inhibitor whenever A is present. The loci assort independently. What fraction of offspring from AaBb × Aabb should make pigment?",
      "1/8", "1/16", "3/16", "1/4", "3/8",
      "The A locus gives aa with probability 1/4. The Bb parent passes B half the time. Both events must happen for pigment to appear, giving (1/4) × (1/2) = 1/8.",
    ],
    [
      "In an RNA-coding region, the transcribed strand of DNA reads 3′-TAC GGA CTT ATT-5′. Which RNA sequence is made from that strand?",
      "5′-AUG CCU GAA UAA-3′", "5′-UAC GGA CUU AUU-3′", "5′-AAU AAG UCC GUA-3′", "5′-AUG GGA CUU UAA-3′", "5′-UUA UUC AGG CAU-3′",
      "RNA is complementary and antiparallel to the template. The template already runs left to right 3′ to 5′, so pair each base in place, using U opposite A.",
    ],
    [
      "A neutral marker near a newly favored allele loses much of its variation as the favored allele spreads. A similar marker on another chromosome shows little change. What accounts for the difference?",
      "Genetic hitchhiking near the selected site", "A genome-wide population crash affecting all chromosomes equally", "Independent assortment of the nearby marker every generation", "Elevated mutation at the selected locus restoring old haplotypes", "Strong migration acting only on the unlinked marker",
      "The favored chromosome initially carries particular neighboring variants. Tight linkage lets those variants spread along with it. A genome-wide crash would be less localized.",
    ],
    [
      "A striped morph's reproductive advantage depends on its frequency as shown. If the morph becomes rare after a storm and both forms persist, what frequency should selection drive it toward?\n\n![Striped fitness declines from 1.2 to 0.7 and plain fitness rises from 0.8 to 1.3, crossing at striped frequency 0.4.](/mocks/fresh-genetics-i.svg)",
      "0.4", "0.2", "0.5", "0.8", "1.0",
      "Below 0.4 the focal morph has higher fitness, so it increases. Above the intersection its competitor has higher fitness. These opposing trends stabilize the crossing point.",
    ],
    [
      "Nest-building behavior is conserved across two distantly related species. One hypothesis invokes common ancestry and a second invokes independent evolution. What observation would most strengthen the shared-ancestry hypothesis?",
      "Many relatives share a distinctive series of steps", "The nests face the same prevailing wind in two unrelated habitats", "The two species use different inherited structures to build similar shapes", "Both species build only where one kind of stick is available", "All their closest relatives lack similar building behavior",
      "A broad distribution of a detailed shared sequence makes inheritance from an older ancestor economical. Similar wind or available material could instead impose independent constraints.",
    ],
  ],
  [ // Form J
    [
      "A cross of two pure lines gives the following offspring. Assuming complete dominance at both loci, which F₁ testcross outcome most strongly supports tight linkage?\n\n|Group|Fur|Ears|\n|---|---|---|\n|Parent 1|Black|Short|\n|Parent 2|White|Long|\n|F₁|Black|Long|",
      "Black short and white long together make up 96%", "Black long and white short together make up 96%", "All four phenotypes are equally frequent", "Only the double dominant phenotype occurs", "Every phenotype occurs in a 9:3:3:1 ratio",
      "Each pure parent supplies a different dominant allele. These alleles occupy opposite homologs in the F₁. Only recombination can put both on a single gamete, so in a testcross the black, long-eared class should be rare.",
    ],
    [
      "In a crop with red and yellow seed lines, seed color always matches the plant that bore the seeds. Reversing which line supplies pollen reverses the color. In both crosses embryos are genetically identical at the color locus. Which tissue could explain the difference through its own nuclear genotype alone?",
      "The seed coat", "The embryonic root", "The embryonic shoot", "The cotyledons", "The zygote before its first division",
      "The maternal ovule's integuments become the seed coat. Their genotype changes when the seed parent changes. The embryo and its parts inherit the same allele pair in both directions.",
    ],
    [
      "A three-point testcross yields the following classes. Which gene lies between the other two, assuming double crossovers are the rarest class and viability is equal?\n\n![PQR 375, pqr 365, PQr 5, pqR 5, Pqr 60, pQR 65, PqR 60, pQr 65.](/mocks/fresh-genetics-j.svg)",
      "R", "P", "Q", "All three occupy the same position", "The order cannot be determined even with these assumptions",
      "Compare each double recombinant with the parental class that matches at two loci. Only R switches. The middle marker changes relative to both flanking markers in a double exchange.",
    ],
    [
      "Each of three haploid mutants lacks one step of a linear pigment pathway. Each accumulates the substance just before its block. All three substances can enter the cells. Mutants i, j and k accumulate substances A, B and C, respectively. Adding B restores pigment in i only. Adding C restores it in i and j. What is the pathway order?",
      "A → B → C → pigment", "B → A → C → pigment", "C → B → A → pigment", "A → C → B → pigment", "C → A → B → pigment",
      "A compound rescues earlier blocks when all downstream steps remain intact. C bypasses two blocks and B only one, placing C after B and both after A.",
    ],
    [
      "A large population mates randomly at one locus. Each generation 1% of A copies become a, while 3% of a copies become A. Without selection or migration, what frequency of a makes forward and reverse changes balance?",
      "0.25", "0.01", "0.03", "0.50", "0.75",
      "Let q be the frequency of a. New a copies occur at rate 0.01(1 − q) and losses at 0.03q. At balance, 0.01 = 0.04q, so q = 0.01/0.04 = 0.25.",
    ],
    [
      "A flowering plant population includes self-fertile heterozygotes Aa. If all plants start as Aa, all reproduce exclusively by selfing and every genotype has equal fertility and viability, what fraction is heterozygous after three generations?",
      "1/8", "1/16", "1/4", "1/2", "3/8",
      "Homozygotes remain homozygous, and each heterozygote produces half heterozygotes. The sequence is 1, 1/2, 1/4 and 1/8.",
    ],
    [
      "Two bird species nest at the same lake. Their male displays differ and females usually approach only their own species' display. Crosses yield healthy fertile young when mate choice is bypassed. Which barrier best explains their separation?",
      "Behavioral isolation", "Temporal isolation", "Habitat isolation", "Hybrid sterility", "Gametic incompatibility",
      "Courtship signals influence whether mating occurs. Fertile offspring when that step is bypassed make gametic failure and hybrid sterility poor explanations.",
    ],
    [
      "A young gene duplicate retains a functional promoter but accumulates a premature stop codon and many additional disruptions without an evident effect on reproductive success. Which fate is most consistent with this pattern?",
      "Pseudogenization after relaxed constraint", "Enhancement of the ancestral protein by purifying selection", "Complete deletion of the duplicate DNA", "Preservation of two intact protein products by dosage selection", "A speciation event converting the two copies within one genome into orthologs",
      "Loss of coding capacity can accumulate when another copy supplies the required function. Detectable transcription alone would not establish an intact protein.",
    ],
    [
      "Which result most directly supports a maternal environmental effect on offspring mass rather than a difference in inherited DNA sequence?",
      "Changing maternal diet shifts birth mass within one inbred line", "Different lines produce offspring of different mass even after one generation on a common diet", "Siblings raised on different diets reach different adult masses", "A growth allele rises in frequency in a food-rich habitat", "Two species differ in egg size and genome size",
      "Matching maternal and offspring genotypes while varying the mother's diet isolates a prenatal environmental effect. Different diets after birth address offspring environment instead.",
    ],
  ],
  [ // Form K
    [
      "A single pea plant is heterozygous at four unlinked loci. After self-pollination, what fraction of progeny are homozygous at exactly three of those loci?",
      "1/4", "1/16", "3/16", "3/4", "27/64",
      "Each locus has a one-half chance of homozygosity. There are four choices of the one heterozygous locus, so the probability is 4 × (1/2)⁴.",
    ],
    [
      "A child has two copies of chromosome 15, both carrying distinct paternal centromere markers. Assume no exchange near the centromere and no postzygotic changes. A nullisomic egg lacks this chromosome. Which gametes most directly explain this result?",
      "Paternal meiosis I nondisjunction and a nullisomic egg", "A sperm with two identical sisters after a meiosis II error and a normal egg", "A normal sperm and an egg with both maternal homologs", "Two normal gametes followed by ordinary mitosis", "A sperm lacking chromosome 15 and an egg carrying two copies",
      "The two paternal markers distinguish homologs, which normally separate in meiosis I. Having only two copies overall also requires that the egg contributed none.",
    ],
    [
      "In a cross of two fungi differing at two markers, tetrads are distributed as shown. What fraction of all products are recombinant?\n\n|Tetrad class|Fraction of tetrads|\n|---|---|\n|Four parental products|1/2|\n|Two parental, two recombinant|1/4|\n|Four recombinant|1/4|",
      "3/8", "1/8", "1/4", "1/2", "3/4",
      "Weight each class by its recombinant fraction. Mixed tetrads contribute (1/4) × (1/2) = 1/8 of all products as recombinants. Fully recombinant tetrads add 1/4, for a total of 3/8.",
    ],
    [
      "A normal allele produces a protein that functions as a dimer. A mutant allele makes an equal amount of stable protein, but any dimer containing a mutant subunit is inactive. With random pairing, what fraction of dimers in a heterozygote function?",
      "1/4", "1/2", "3/4", "1/8", "All",
      "Both draws must select a normal subunit. Their joint probability is (1/2) × (1/2) = 1/4. A mixed dimer accounts for half the pool but is inactive.",
    ],
    [
      "In a common garden, the broad-sense heritability of flowering time is 0.8. Which conclusion is justified by this estimate alone?",
      "Genetic variance is 80% of phenotypic variance in that setting", "Each individual gets 80% of its trait value from genes", "Environmental change can shift the mean by at most 20%", "The trait has the same heritability in every habitat", "Selection necessarily transmits 80% of the difference between chosen parents and the population",
      "Broad-sense heritability is a population variance ratio. It includes nonadditive genetic effects, so it need not equal the narrow-sense value used to predict selection response.",
    ],
    [
      "Two genetically different mutants lack orange pigment. A cross between homozygous lines gives orange F₁ individuals. Under a simple recessive model without intragenic complementation, what does the result imply?",
      "The lines carry defects in different genes", "Both defects are dominant", "Both lines must lack the same entire chromosome", "The two defects are identical alleles of one gene", "Pigment synthesis requires loss of both normal copies",
      "Each line supplies a working copy of the gene defective in the other. Recessive defects in the same gene would generally leave the F₁ without a working copy.",
    ],
    [
      "At a regulatory site, relative survival is highest for the two homozygotes and lowest for the heterozygote. The homozygotes are equally fit. Starting slightly above 50% for A, what happens under random mating with viability selection alone?",
      "A increases because it more often pairs with another A", "A decreases until its frequency stabilizes at 50%", "Both alleles reach fixation in the same population", "The heterozygote must eventually fix", "A remains unchanged because homozygote fitnesses are equal",
      "The rarer allele is more often paired with the other allele and suffers the heterozygote cost. Equal frequency is an unstable equilibrium under symmetric underdominance.",
    ],
    [
      "A mutation is present at one site in all members of species X but absent in its sister Y and two outgroups. Under the simplest history, which label describes the derived state in X?",
      "An autapomorphy of X", "A synapomorphy uniting X and Y", "An ancestral state for all four species", "Evidence of two independent gains", "A shared ancestral character of X and Y",
      "The outgroups support absence as ancestral. A single gain on the terminal X branch explains a derived character unique to X.",
    ],
    [
      "A fish lineage colonizes several lakes. Every lake now contains a bottom-feeding form and an open-water form. Across many neutral loci the closest relatives are the two forms in each lake. Which history fits best in the absence of later gene flow?",
      "Similar feeding forms evolved independently in different lakes", "All benthic forms diverged from all open-water forms before lake colonization", "Each lake contains only one genetic lineage with no divergence", "Neutral loci must determine jaw shape", "The benthic forms from all lakes are one exclusive clade",
      "The neutral genealogy groups fish by lake. Repeated ecological divergence within lakes can produce similar feeding adaptations on separate branches.",
    ],
  ],
  [ // Form L
    [
      "At three independently assorting loci, a plant with genotype AaBbCc is crossed to AabbCc. What fraction of offspring express all three dominant phenotypes under complete dominance?",
      "9/32", "27/64", "3/16", "1/8", "9/16",
      "A and C each give a dominant phenotype with probability 3/4. At B the recessive tester reduces that probability to 1/2. Multiply all three.",
    ],
    [
      "At a locus in fruit flies, sperm bearing T fertilize 70% of eggs when a Tt male mates with a tt female. Reciprocal crosses yield 50% Tt. Equal viability is confirmed. What is the cleanest conclusion?",
      "Transmission is biased through males", "T is lethal in heterozygous daughters", "The locus must reside in mitochondrial DNA", "T is dominant only in females", "All Tt parents produce exactly equal offspring genotypes",
      "A tester reveals which allele the heterozygote contributed. Only the male heterozygote departs from equal transmission, before any differential offspring survival.",
    ],
    [
      "A diploid organism carries 2n = 18. Nondisjunction of one chromosome occurs in one of the two cells during meiosis II. What chromosome counts occur among the four products?",
      "8, 9, 9, 10", "8, 8, 10, 10", "9, 9, 9, 9", "8, 8, 9, 11", "17, 18, 18, 19",
      "The unaffected cell yields two normal products with nine each. The other gives one extra and one missing chromosome. A meiosis I error would alter all four.",
    ],
    [
      "A DNA sequence changes from 5′-ATT GCT GAA TGA-3′ to 5′-ATT GCT TAA TGA-3′ on the coding strand of a longer reading frame. Which outcome is expected with the standard genetic code?",
      "A shorter polypeptide due to premature termination", "The same length with one extra glycine", "A shifted frame through all later codons", "An unchanged protein because GAA and TAA are synonymous", "A longer chain from loss of the original stop",
      "TAA encodes a stop signal where GAA encoded glutamate. One base was replaced, so the frame is unchanged and translation ends one codon earlier.",
    ],
    [
      "A heterozygote at one locus produces tetrads. In the absence of mutation or product loss, which finding most specifically suggests gene conversion at the locus?",
      "Three products carry A and one carries a", "Two products carry A and two carry a", "A reciprocal crossover occurs nearby", "The two A products appear next to one another", "The allele on each chromatid remains unchanged",
      "Reciprocal crossover redistributes flanking markers but preserves a 2:2 allele ratio. Conversion during repair can replace one allele with a copy of the other, giving 3:1.",
    ],
    [
      "Two equally populated villages are each in Hardy–Weinberg equilibrium. What fraction of all adults in the combined sample is heterozygous if every adult is included?\n\n|Village|Allele A|Allele a|\n|---|---|---|\n|East|20%|80%|\n|West|80%|20%|",
      "0.32", "0.16", "0.50", "0.64", "0.68",
      "Both local heterozygote frequencies are 2 × 0.2 × 0.8 = 0.32. Pooling frequencies first predicts 0.50 for one randomly mating population, an assumption violated here.",
    ],
    [
      "A mutant fish is pale. Its pigment enzyme has normal abundance and unchanged substrate affinity but a sharply reduced catalytic rate per molecule at saturating substrate. Which change best fits?",
      "An altered catalytic residue", "A promoter change reducing transcript abundance alone", "An enhancer increasing enzyme amount alone", "Substrate scarcity in the fish alone", "A change that exclusively impairs substrate binding",
      "The assay supplies excess substrate and compares equal enzyme amounts. A catalytic residue can slow turnover without appreciably altering substrate binding.",
    ],
    [
      "An allele increases survival to adulthood from 50% to 75% but halves the number of offspring per survivor. Relative to an otherwise identical alternative allele, what is its expected lifetime reproductive success?",
      "0.75 times as high", "1.5 times as high", "0.5 times as high", "1.25 times as high", "2 times as high",
      "Relative survival is 0.75/0.50 = 1.5. Multiplying by relative fertility of 0.5 gives 0.75. The survival gain alone overstates fitness.",
    ],
    [
      "A bird species colonizes an archipelago and rapidly diversifies into seed eaters, insect hunters and nectar feeders. The island species form one clade with a single mainland sister lineage. Which process is most consistent?",
      "Adaptive radiation", "Introgression from three unrelated mainland groups", "An extinction event without lineage splitting", "Stabilizing selection for one diet", "Parallel loss of all feeding differences",
      "A single ancestral lineage has split into multiple descendants occupying different niches. Independent mainland origins would predict different mainland relatives.",
    ],
    [
      "Two species each carry variants X and Y at the same locus. The figure groups sampled DNA sequences by ancestry. If hybridization, duplication and recurrent origins are excluded, which history fits?\n\n![The X sequences from species 1 and 2 group together, as do both Y sequences. The root joins those two groups.](/mocks/evidence-genetics-l.svg)",
      "The X–Y split predates the species split", "Every allele arose independently after speciation", "The two samples from each species must group together", "The two alleles are paralogs created by duplication", "All ancestral genetic variation vanished at speciation",
      "The older polymorphism can persist in both descendant species. A gene tree then groups alleles by ancient lineage rather than by species.",
    ],
  ],
  [ // Form M
    [
      "Two heterozygotes with the same phase and gamete frequencies as the heterozygous parent in this testcross are crossed. What is the probability of an aabb offspring?\n\n|Gamete from heterozygote|Testcross count|\n|---|---|\n|AB|80|\n|Ab|20|\n|aB|20|\n|ab|80|",
      "0.16", "0.04", "0.08", "0.20", "0.40",
      "The tester shows that ab gametes occur 80/200 = 0.4 of the time. Both heterozygotes must contribute ab independently, giving 0.4 × 0.4 = 0.16.",
    ],
    [
      "An autosomal dominant disorder has full penetrance by age 50. An affected heterozygote and an unaffected noncarrier have two unaffected children younger than 10. What can be said about a third child's probability of inheriting the allele?",
      "It remains 1/2", "It falls to 1/4", "It rises to 3/4", "It is zero after two unaffected children", "It depends on the sex of the third child",
      "Each conception draws independently from the heterozygous parent. Early absence of symptoms gives limited information about the older children and does not alter transmission.",
    ],
    [
      "Which event directly converts one replicated chromosome into two daughter chromosomes in mitosis?",
      "Loss of sister cohesion", "DNA replication during S phase", "Pairing of homologs in prophase I", "Formation of the cell plate", "Reassembly of the nuclear envelope",
      "Once sister chromatids separate they count as individual chromosomes. Replication doubles DNA content while the sisters remain joined.",
    ],
    [
      "A microRNA binds a site within the final 60 nucleotides of a spliced message. The message has a 5′ untranslated region of 90 nucleotides, 300 translated codons, a stop codon and a 3′ untranslated region of 60 nucleotides. How many nucleotides does the message contain, excluding the added 5′ cap and poly(A) tail?",
      "1,053", "900", "903", "1,050", "1,056",
      "The 300 translated codons occupy 900 nucleotides. Add three for the stop and 150 for both untranslated regions. The mature message includes all of them.",
    ],
    [
      "Two inbred strains differ by 10 cm in mean stem height. Under a model with five equal additive loci, each tall-parent allele adds the same amount. How much shorter than the tall parent is a plant with three short-parent alleles?",
      "3 cm", "1.5 cm", "5 cm", "6 cm", "7 cm",
      "There are ten allele copies at five diploid loci. The parental difference is 1 cm per copy. Three substitutions therefore remove 3 cm.",
    ],
    [
      "One pure beetle line produces only a red pigment protein and a second produces only a white variant at the same locus. Their offspring look pink. Chemical analysis detects separate red and white products in equal amounts. What describes expression of the two proteins?",
      "Codominance", "Complete dominance of red", "Complete dominance of white", "Maternal inheritance alone", "Incomplete dominance of the protein pattern",
      "The heterozygote displays distinct products from both alleles. Complete dominance would fail to describe the coexistence of both detectable protein phenotypes.",
    ],
    [
      "A rare marker allele thought to be neutral disappears from three small populations after separate storms. Which observation would most weaken a purely random bottleneck explanation?",
      "Genotype predicts storm survival across sites", "Each storm leaves fewer than ten survivors", "Different neutral alleles disappear at other loci", "The allele was initially present in only a few individuals", "The populations are isolated from immigration",
      "Repeated genotype-dependent survival indicates differential fitness. Random loss becomes quite plausible when the allele and the surviving sample are both scarce.",
    ],
    [
      "A graph compares body-size distributions before selection and among survivors. What kind of selection is indicated if mating success is equal among survivors?\n\n![Percentages for five equally spaced size classes change from 15, 20, 30, 20, 15 to 5, 20, 50, 20, 5.](/mocks/fresh-genetics-m.svg)",
      "Stabilizing selection", "Disruptive selection", "Directional selection for larger size", "Directional selection for smaller size", "Survival independent of size",
      "Intermediate sizes make up a larger share of survivors while both tails shrink. Stabilizing selection can reduce spread with little change in the mean.",
    ],
    [
      "A male carries an allele in the nonrecombining region of his Y chromosome. Under ordinary XY inheritance, which relative could receive this exact copy by direct descent from him?",
      "His son's son", "His daughter's son", "His son's daughter", "His daughter's daughter", "His maternal uncle",
      "A nonrecombining Y segment follows the father-to-son path. A daughter does not receive her father's Y and cannot pass it to a son.",
    ],
    [
      "A certain plant is tetraploid with four homologs at one locus, two carrying A and two carrying a. Each gamete receives a random pair of distinct homologs with no double reduction. What fraction of gametes contain one A and one a?",
      "2/3", "1/6", "1/4", "1/2", "3/4",
      "There are six unordered pairs of four homologs. Two choices of A times two choices of a give four mixed pairs, or 4/6.",
    ],
  ],
  [ // Form N
    [
      "A child has blood type AB. A second locus H is required to display either A or B antigens, and hh individuals appear type O. Under this model which parental cross can produce an AB child even though one parent types as O?",
      "AA hh × BB HH", "OO HH × AB HH", "AA HH × OO hh", "AO Hh × OO Hh", "BO HH × OO HH",
      "The hh parent can carry A alleles without displaying the antigen. A child inheriting A and B plus one H expresses both. An OO parent cannot contribute A or B.",
    ],
    [
      "What proportion of a carrier woman's daughters will be carriers of an X-linked recessive allele if the father is affected and a carrier is defined as a heterozygote?",
      "1/2", "1/4", "3/4", "All", "None",
      "Every daughter receives the father's affected X. The mother passes a normal X to half, yielding heterozygotes. The others receive two affected alleles.",
    ],
    [
      "The map gives gene order along one chromosome. For which pair is a gamete most likely to retain the original combination of alleles? Assume ordinary crossing over without recombination hotspots.\n\n![P, Q, R and S are at 0, 10, 13 and 28 map units.](/mocks/fresh-genetics-n.svg)",
      "Q and R", "P and Q", "P and R", "R and S", "Q and S",
      "The shortest interval is between Q and R. A smaller map distance gives fewer opportunities for an exchange separating their alleles.",
    ],
    [
      "A recessive allele has frequency 0.1. Among individuals homozygous for it, 60% express a trait. Under Hardy–Weinberg conditions, how many of 10,000 people are expected to express the trait if other genotypes never do?",
      "60", "6", "100", "600", "1,000",
      "The genotype frequency is 0.1² = 0.01, yielding 100 homozygotes. Multiplying by penetrance gives 60 expressed cases.",
    ],
    [
      "A primary transcript is 4,000 nucleotides long. Its mature RNA retains 1,100 of those nucleotides, including 699 in the coding region. If intron removal accounts for all discarded sequence, what is the combined intron length?",
      "2,900 bases", "1,100 bases", "3,301 bases", "4,000 bases", "5,100 bases",
      "Splicing removes 4,000 − 1,100 bases. Untranslated exonic regions remain in the RNA and should not be counted as introns.",
    ],
    [
      "Lizards from warm habitats are often darker than those from cool habitats. When raised at the same temperature, offspring of different families still differ in color. What additional evidence most directly demonstrates phenotypic plasticity?",
      "Clones change color when reared at different temperatures", "Different genotypes always differ at one temperature", "Color frequencies differ between islands of unknown ancestry", "A rare color allele disappears by drift", "Crossing two color morphs yields identical offspring in one environment",
      "Holding genotype constant isolates an environmental response. Family differences in one common environment cannot alone reveal a genotype's response across temperatures.",
    ],
    [
      "These sparrows were measured under common conditions. What is the realized narrow-sense heritability of wing length using the breeder’s equation?\n\n|Group|Mean wing length|\n|---|---|\n|Original population|50 mm|\n|Selected parents|54 mm|\n|Their offspring|51 mm|",
      "0.25", "0.02", "0.50", "0.75", "4.0",
      "The response is 1 mm and the selection differential is 4 mm. Their ratio is 0.25. Compare both means with the original population, not with each other.",
    ],
    [
      "Multiple species colonize a new volcanic island. Which change specifically illustrates genetic drift in one of those species?",
      "A random landslide shifts marker frequencies among survivors", "Seeds arriving every season carry mainland alleles", "Frost-tolerant genotypes produce more seeds in winter", "A new allele arises through a replication error", "Mating favors rare plumage colors",
      "Chance survival changes the sampled gene pool in a bottleneck. A new replication error creates variation through mutation, while incoming seeds represent gene flow.",
    ],
    [
      "Two diverging populations mate readily, and their zygotes develop normally for several days. Nearly all hybrid embryos then die. Which barrier is illustrated?",
      "Reduced hybrid viability", "Gametic isolation", "Reduced mating compatibility", "Hybrid sterility among healthy adults", "Habitat isolation",
      "Fertilization occurs and development begins, placing the barrier after zygote formation. The embryos die before adult fertility can be assessed.",
    ],
    [
      "One developmental mutation causes changes in tooth number, hair density and gland development. A single normal copy at that locus restores all three features. Which term describes the influence of this gene?",
      "Pleiotropy", "Polygenic inheritance defined by many loci affecting one trait", "Independent assortment", "Codominance of three alleles", "Incomplete penetrance proved by the number of traits",
      "One locus influences several traits. Polygenic inheritance describes a different relation, where several loci contribute to one measured phenotype.",
    ],
  ],
  [ // Form O
    [
      "A plant with genotype AABbCc is crossed with AaBbcc. Under independent assortment, how many distinct offspring genotypes are possible?",
      "12", "4", "6", "8", "18",
      "The A cross yields two genotypes, the B cross three and the C cross two. Multiply 2 × 3 × 2. Counting phenotypes would collapse distinct genotypes.",
    ],
    [
      "A parent carries a dominant allele D and a nearby marker M in the phase DM/dm. If recombination is 8% and reciprocal products are equally frequent, what is the probability a gamete carries D given that it carries M?",
      "92%", "46%", "50%", "8%", "4%",
      "Of every 100 gametes, expect 92 parental and 8 recombinant. Half of each group carries M, giving 46 DM and 4 dM. Among gametes carrying M, the fraction carrying D is 46/50 = 92%.",
    ],
    [
      "In a pedigree, individuals with a maternally inherited mitochondrial variant show different symptom severity even within one family. Which finding would most directly support heteroplasmy as the explanation?",
      "Variant mitochondrial DNA fractions differ by tissue", "All mitochondrial genomes are identical across tissues", "Each affected father transmits the trait only to sons", "The variant occurs exclusively in a nuclear intron", "Severity is determined entirely by age regardless of genotype",
      "Heteroplasmy means different mitochondrial genome types coexist. Unequal fractions in relevant tissues can yield different functional effects despite shared maternal ancestry.",
    ],
    [
      "A family has four children. The parents are both heterozygous for a fully penetrant autosomal recessive condition. What is the probability that at least one of the four children is affected?",
      "175/256", "1/256", "27/256", "81/256", "108/256",
      "The chance of no affected children is (3/4)⁴ = 81/256. All other families have at least one affected child, giving 1 − 81/256 = 175/256.",
    ],
    [
      "A population of diploid fish has three alleles for fin color at one locus. Each homozygote has a distinct color. Each heterozygote has a unique pattern displaying both colors, regardless of parental origin. How many phenotypes are possible?",
      "6", "3", "4", "8", "9",
      "There are three homozygotes and three distinct unordered heterozygotes. Reversing the parental origins of two alleles adds no genotype here.",
    ],
    [
      "An inversion spans a centromere. A heterozygote has a single crossover within the inversion loop. Relative to the two parental chromatids, what typically characterizes the two recombinant chromatids?",
      "One centromere each, with segmental imbalances", "One has two centromeres and the other has none", "Both have entirely balanced genetic content", "Both lose their centromeres", "Each contains all genes in their original order",
      "An inversion including the centromere is pericentric. Its recombinant chromatids retain centromeres but carry dosage imbalances. Dicentric and acentric products characterize a paracentric inversion crossover.",
    ],
    [
      "After a severe winter, a population is counted at a diploid locus. Which genotype contributes the most copies of allele A to the surviving gene pool?\n\n![Initially there are 300 individuals per genotype. Survivors include 90 AA, 240 Aa and 260 aa.](/mocks/fresh-genetics-o.svg)",
      "Aa", "AA", "aa", "AA and Aa equally", "All three equally",
      "Multiply survivors by A copies per genotype. The 90 AA survivors contribute 180 copies, the 240 heterozygotes contribute 240, and aa contributes none.",
    ],
    [
      "A very small isolated mammal population contains a harmful recessive allele. Introducing unrelated adults reduces disease incidence among first-generation offspring before the allele becomes rare. Which mechanism can explain the rapid improvement?",
      "Greater heterozygosity masks some harmful recessives", "All harmful copies disappear at fertilization", "Crossing unrelated adults prevents any new mutation", "Immigration turns a recessive allele into a dominant allele", "Offspring cease inheriting alleles from resident parents",
      "An unrelated parent may provide a working allele at a locus where the resident carries a harmful one. Improved phenotype can precede loss of the harmful allele.",
    ],
    [
      "What is the ratio of nonsynonymous to synonymous substitution rates in this coding sequence and its usual interpretation?\n\n|Change|Substitutions|Possible sites|\n|---|---|---|\n|Synonymous|12|100|\n|Nonsynonymous|6|200|",
      "0.25, purifying selection", "0.5, neutrality", "2, positive selection", "4, positive selection", "1, neutrality",
      "Normalize each class by its possible sites. The ratio is 0.03/0.12 = 0.25. Depletion of amino acid replacements suggests removal of damaging changes.",
    ],
    [
      "Suppose a regulatory gene arose before a species split. After the split it duplicated in lineage A, giving A1 and A2, while lineage B retained B1. Which relationship follows?",
      "Both A1 and A2 are co-orthologs of B1", "Only A1 can be orthologous to B1 because the numbers match", "A1 and A2 arose by speciation", "A2 and B1 arose from the recent duplication within A", "All three pairs are paralogs",
      "Tracing either A copy back to B1 reaches the species split. The two A copies meet first at a duplication, so they are paralogs of each other.",
    ],
  ],
]

export const ecology: FreshItem[][] = [
  [ // Form D
    [
      "Which population loses the largest fraction of individuals between ages one and two?\n\n|Site|At birth|Age 1|Age 2|\n|---|---|---|---|\n|P|800|400|300|\n|Q|800|200|120|\n|R|800|600|420|",
      "Q alone", "R alone", "P alone", "P and Q equally", "Q and R equally",
      "Divide interval losses by survivors at age one. The fractions are 25%, 40% and 30%. R loses more individuals in absolute numbers but Q loses the greatest share.",
    ],
    [
      "A reef fish shelters among branching corals. With fish present, coral growth rises only when grazing snails are present. The fish eat the snails. Assuming shelter always helps the fish and no other effects occur, how does the relationship shift when snails disappear?",
      "Mutualism to commensalism", "Commensalism to parasitism", "Mutualism to competition", "Predation to mutualism", "Parasitism to commensalism",
      "The fish benefits in both cases. Its protection helps the coral only when grazers threaten it. Without snails, the coral experiences no measured effect.",
    ],
    [
      "An estuary receives 100 kg of nitrogen annually from streams, exports 55 kg to the ocean and loses 20 kg to the atmosphere. All other inputs and outputs are negligible. How much nitrogen accumulates in the estuary over four years at constant rates?",
      "100 kg", "25 kg", "180 kg", "300 kg", "400 kg",
      "The net gain is 100 − 55 − 20 = 25 kg per year. Multiplying by four gives 100 kg. Internal recycling does not add another external input.",
    ],
    [
      "In a closed meadow, annual births per vole decline as vole density increases. Which observation would best distinguish competition for food from increased predation as the explanation?",
      "Food relieves crowding effects in predator-free plots", "Predators eat more voles in crowded plots", "Voles have smaller litters in winter", "Crowded plots contain more total offspring despite smaller litters", "Predator removal and food addition are always applied together",
      "Holding predator access at zero isolates the effect of food. Changing both factors together leaves them confounded.",
    ],
    [
      "A small island is close to the mainland. A second island of equal area and habitat lies much farther away. Under the classic equilibrium theory of island biogeography, which curve should differ most directly because of distance alone, ignoring rescue effects?",
      "Immigration is lower on the distant island", "Extinction is higher on the distant island because of its area", "Immigration is higher on the distant island", "Extinction is lower on the distant island because it is farther away", "Immigration is identical at every richness level",
      "Fewer dispersers reach the distant island for a given number of resident species. Equal area holds the main extinction determinant constant in the basic model.",
    ],
  ],
  [ // Form E
    [
      "How much of this annual seaweed production is converted to grazer biomass?\n\n|Quantity|Value|\n|---|---|\n|Seaweed production|8,000 kJ|\n|Fraction consumed|25%|\n|Fraction of consumed energy assimilated|60%|\n|Fraction of assimilated energy stored as biomass|25%|",
      "300 kJ", "500 kJ", "1,200 kJ", "2,000 kJ", "4,800 kJ",
      "Consumption yields 2,000 kJ and assimilation yields 1,200 kJ. Only a quarter of that reaches new grazer biomass. The rest of the assimilated energy is used in metabolism.",
    ],
    [
      "A toxin persists in fat and increases in concentration from zooplankton to small fish to birds. Within each age group, birds that eat more fish carry more toxin. Which term specifically describes the increase across trophic levels?",
      "Biomagnification", "Bioaccumulation within individual birds", "Eutrophication", "Biodegradation", "Trophic dilution",
      "Biomagnification compares concentrations among successive trophic levels. Buildup within a single organism over time is bioaccumulation.",
    ],
    [
      "A patch clears after a low-intensity grassland fire. Roots and buried seeds survive. Which observation best distinguishes this recovery from primary succession on fresh lava?",
      "Roots resprout in surviving soil", "Plants compete for sunlight", "The first colonists include grasses", "Plant species composition changes through time", "Herbivores eventually return",
      "Secondary succession begins with biological legacies such as soil and roots. Changes through time and competition occur during either kind of succession.",
    ],
    [
      "Three streams each contain six fish species. One pair shares all six, while the third stream shares none with either. How many distinct fish species occur across these three streams combined?",
      "12", "6", "9", "15", "18",
      "Count the identical pair only once. The isolated community adds six new species, giving regional richness of 12 despite a local richness of six.",
    ],
    [
      "A predator takes 20 seconds to handle each prey item and cannot search while handling it. As prey density becomes extremely high, what upper limit per minute does that impose on a single predator?",
      "3 prey", "1 prey", "6 prey", "20 prey", "60 prey",
      "At very high density, search time approaches zero. The handling time remains, so the predator can finish at most 60/20 = 3 prey per minute.",
    ],
  ],
  [ // Form F
    [
      "A population obeys dN/dt = 0.4N(1 − N/1,000), with time in years. Which pair of starting densities gives the same total annual growth rate at that instant?",
      "200 and 800", "100 and 500", "200 and 400", "400 and 800", "500 and 1,000",
      "The growth expression is symmetric around 500. Both 200 × 0.8 and 800 × 0.2 equal 160 before multiplying by 0.4. Per capita rates differ.",
    ],
    [
      "Which change would most directly reduce dissolved oxygen in a lake after a dense algal bloom collapses?",
      "Aerobic decomposition of dead algae", "Wind-driven mixing with oxygen-rich surface water", "Lower respiration by bottom microbes", "Shorter periods of thermal stratification that improve deep mixing", "A rise in oxygenic photosynthesis at constant respiration",
      "Decomposers consume oxygen while oxidizing dead biomass. Mixing supplies oxygen to deeper layers and can oppose the decline.",
    ],
    [
      "In a forest, a vine reduces its host's seed production by shading its canopy. The vine gains support, absorbs all nutrients from the soil and never penetrates host tissue. Which ecological sign pair describes the effect on vine and host, respectively?",
      "Positive, negative", "Positive, neutral", "Negative, negative", "Positive, positive", "Neutral, negative",
      "Support benefits the vine and reduced seed production harms the host. Direct nutrient extraction is unnecessary for a negative effect.",
    ],
    [
      "A carbon isotope pulse first appears in grasses, then in mice, then in owls. What can these observations alone establish most directly?",
      "Plant carbon can reach higher trophic levels", "All owl carbon comes directly from mice", "Every trophic transfer is equally efficient", "The entire quantity fixed must still be present in the owls", "The mice eat only grass",
      "The label tracks carbon movement. Its appearance alone cannot measure the fraction of each diet or the efficiency of transfer.",
    ],
    [
      "A tree species produces more seeds in wet years, yet seedlings establish only after canopy gaps open. Which change would most likely increase recruitment during a wet year with ample seeds?",
      "A local increase in sunlight reaching seedlings", "Greater seed production with a closed canopy", "Removal of gaps by rapid canopy closure", "Increasing shade below mature trees", "An increase in the number of seed-eating insects",
      "The wet year supplies seeds. Establishment still depends on gaps, so additional light targets the limiting stage of recruitment.",
    ],
  ],
  [ // Form G
    [
      "An herbivore is offered leaves from two populations of one plant species. It eats mostly population X leaves. When equal amounts are consumed, growth is higher on Y. Which conclusion follows?",
      "Preference favors X and growth favors Y", "The preferred food gives the highest growth per gram", "X is more nutritious by every measure", "The herbivore cannot digest Y", "The two leaf sources have identical effects",
      "The choice test measures preference. The equal-intake test controls consumption and gives the growth advantage to Y. A preferred leaf need not support faster growth.",
    ],
    [
      "Two lichens compete for space. A disturbance removes most long-lived adults every year but leaves scattered bare rock. Which trait is favored most directly in this setting?",
      "Early reproduction on newly cleared rock", "Late production of a single crop after many undisturbed years", "Reliance on a closed canopy of older individuals", "Complete dependence on rare late-successional neighbors", "Delayed maturity with no reproductive output in early years",
      "Repeated clearing limits the time available to reproduce and creates open space. Rapid reproduction converts that short opportunity into descendants.",
    ],
    [
      "The census covers exactly one year. Assuming complete counts, how many emigrated during the year?\n\n|Quantity|Individuals|\n|---|---|\n|Initial population|120|\n|Final population|150|\n|Births|50|\n|Deaths|20|\n|Immigrants|15|",
      "15", "0", "30", "35", "45",
      "Births minus deaths already account for the increase of 30. Net migration must therefore be zero. The 15 immigrants balance 15 emigrants.",
    ],
    [
      "Two competing algae have equilibrium requirements of 2 and 5 micromolar phosphate, respectively. Each species replaces its losses at its stated concentration and declines below it. With phosphate as the sole limiting resource, which prediction follows if the first species can reduce phosphate to its own requirement?",
      "The second declines below its minimum requirement", "The second excludes the first because it requires more phosphate", "Both maintain positive net growth at 2 micromolar", "The first dies whenever phosphate drops below 5 micromolar", "The second grows fastest when phosphate is exhausted",
      "At its minimum requirement the first species replaces its losses. The second needs at least 5 micromolar to do so, making persistence unlikely in this model.",
    ],
    [
      "A grassland fixes 600 g of carbon per square meter each year. Annual plant respiration is 260 g and decomposer plus animal respiration is 370 g in the same units. Ignoring transport, how does ecosystem carbon change?",
      "Decreases by 30 g per square meter", "Increases by 340 g per square meter", "Increases by 230 g per square meter", "Decreases by 370 g per square meter", "Increases by 30 g per square meter",
      "Subtract both respiration terms from gross fixation. Net primary production is 340, but heterotroph respiration consumes 370, drawing an additional 30 from stored carbon.",
    ],
  ],
  [ // Form H
    [
      "An ecologist plots a model of annual per capita population change against population size. At what population size does the graph predict an unstable threshold below which the population declines toward extinction?\n\n![Rate is negative below 100, positive between 100 and 500 and negative above 500.](/mocks/fresh-genetics-h.svg)",
      "100", "50", "250", "400", "500",
      "Below 100 the rate is negative, and just above it the rate is positive. Both sides move away from 100. The higher zero at 500 attracts the population from either side.",
    ],
    [
      "In a meadow grazed by two herbivores, removing rabbits increases deer abundance. Both species eat the same herbs, and deer survival increases when supplemental herbs are provided. Which interaction is most directly supported?",
      "Exploitative competition", "Interference by direct physical attacks", "A reciprocal mutualism", "Parasitism of rabbits by deer", "Obligate facilitation",
      "One consumer can limit another by depleting a shared resource. The food supplement supports this route. The data show no need for direct aggressive encounters.",
    ],
    [
      "Why can a pyramid of standing biomass be inverted in an open-water food web while the pyramid of production remains upright?",
      "Producer stocks turn over rapidly", "Consumers convert all food energy into new tissue", "Energy accumulates indefinitely at high trophic levels", "Grazers create more carbon atoms than producers fix", "The stock of producers must exceed annual production",
      "Biomass is a snapshot and production is a rate. Rapid replacement of a small algal stock can sustain a larger, slower-turning grazer stock.",
    ],
    [
      "A lake receives fixed amounts of two nutrients. The table reports algal growth following separate and combined additions. Which conclusion is most justified?\n\n|Addition|Growth units|\n|---|---|\n|None|2|\n|Nitrogen|2|\n|Phosphorus|7|\n|Both|15|",
      "Phosphorus helps, then nitrogen can limit growth", "Nitrogen alone restores maximal growth", "Phosphorus has no effect unless nitrogen is added first", "The nutrients act as perfectly interchangeable resources", "Neither nutrient can limit growth",
      "Phosphorus alone increases growth from 2 to 7. Adding nitrogen then raises it to 15, revealing a constraint that nitrogen alone could not relieve.",
    ],
    [
      "An introduced insect consumes a dominant shrub. Native wildflowers increase, followed by a rise in pollinator numbers. Which link most directly illustrates an indirect positive effect of the insect?",
      "Wildflowers face less competition", "Insects eat shrub leaves", "Pollinators consume nectar directly from flowers", "Shrubs absorb water through roots", "Wildflowers produce pollen",
      "An insect feeding on shrubs changes the competitive environment of wildflowers. That benefit passes through another species, unlike a direct feeding interaction.",
    ],
  ],
  [ // Form I
    [
      "A deer population grows by a factor of 1.2 each year. If this annual multiplier remains constant and the population begins at 250, how many deer are expected after three annual intervals?",
      "432", "400", "360", "450", "518",
      "Each year's increase applies to the new population. The trajectory is 250, 300, 360 and 432. Adding 50 each year would impose linear growth.",
    ],
    [
      "A marsh species tolerates salinities from 0 to 20 parts per thousand when grown alone. In nature it occurs only from 12 to 20. Which result most directly indicates that a stronger competitor restricts its realized niche?",
      "Removing neighbors alone allows establishment at salinity 5", "The plant fails beyond salinity 25 both with and without neighboring species", "Its leaves become smaller at salinity 20", "Seeds are dispersed only to high-salinity plots regardless of neighbors", "It grows in isolation at salinity 12",
      "The paired plots hold low salinity constant while changing the competitor. Survival only after removal directly links neighborhood effects to the narrower observed distribution.",
    ],
    [
      "A pond food web contains fish that eat tadpoles and aquatic insects. Tadpoles and insects have no overlap in diet. Adding tadpoles increases fish numbers, followed by a decline of insects. What relationship between tadpoles and insects fits this pattern?",
      "Apparent competition through a shared predator", "Exploitative competition for algae", "Intraguild predation by insects on tadpoles", "Reciprocal facilitation through a shared resource", "Direct parasitism of insects by tadpoles",
      "The tadpoles support more fish, increasing predation pressure on insects. This negative effect passes through a shared enemy even though the prey use different resources.",
    ],
    [
      "Which conversion would most directly return fixed nitrogen to the atmosphere as molecular nitrogen in a waterlogged soil?",
      "Denitrification of nitrate", "Ammonification of proteins", "Nitrification of ammonium", "Assimilation of nitrate into roots", "Nitrogen fixation in root nodules",
      "Denitrification can reduce nitrate to N₂ under low oxygen. Fixation runs in the opposite direction by transferring atmospheric nitrogen into biologically available compounds.",
    ],
    [
      "An ecologist counts plants per square meter in a meadow with dense clusters and bare patches. Which sampling design is most likely to overestimate plant density across the whole meadow?",
      "Quadrats centered on sampled plants in dense clusters", "Quadrats with centers uniformly sampled over the whole area", "Equal-area grid cells all counted once", "Random locations stratified by habitat and weighted by habitat area", "Every square meter surveyed once during the same week",
      "Choosing plants as centers gives dense patches more chances to enter the sample. Empty patches cannot supply a center. Uniform area sampling avoids that preference.",
    ],
  ],
  [ // Form J
    [
      "A freshwater grazer has an assimilation efficiency of 40% and a production efficiency of 20% of assimilated energy. Its annual production is 80 kJ. How much of its annual intake is lost in unassimilated waste?",
      "600 kJ", "80 kJ", "320 kJ", "400 kJ", "1,000 kJ",
      "Annual assimilation is 80/0.20 = 400 kJ. Intake is 400/0.40 = 1,000 kJ. Subtracting assimilation leaves 600 kJ in unassimilated material.",
    ],
    [
      "A marsh bird's breeding success declines near heavily trafficked roads. Which design would best test whether traffic noise itself explains the decline?",
      "Randomly play traffic or silence at matched remote nests", "Compare reproductive outcomes at road edges with those in forest interiors", "Count cars near nests that already failed", "Compare two bird species that breed in different habitats", "Measure both noise and air pollution at a single busy road",
      "Random playback varies sound while the control accounts for equipment. Roadside comparisons also change pollution, predators and habitat structure.",
    ],
    [
      "At low population density, which observation is **NOT** consistent with reproductive output per adult staying constant or falling as density rises?",
      "More neighbors improve per capita pollination and seed set", "Births per adult decline as nest sites fill", "The same fraction of adults reproduces and each produces two young", "Births per plant decline as neighboring roots compete for water", "Total births rise in direct proportion to adult abundance",
      "More neighbors improve each plant's chance of reproduction at low density. A proportional increase in total births leaves the rate per adult unchanged.",
    ],
    [
      "Researchers follow every individual from a single hatching. Which pattern best fits the change in survivors over the two unequal observation intervals?\n\n![Of 2,000 hatchlings, 100 remain after a week and 88 remain one year later.](/mocks/evidence-genetics-j.svg)",
      "Type III survivorship with high early loss", "Type I survivorship with mortality concentrated late in life", "Constant daily risk at both stages", "An increase in mortality risk after the first week", "A stable population size demonstrated by the cohort",
      "The first week removes 95% of the cohort. Only 12% of survivors die over the next year. Mortality is strongly concentrated at the beginning of life.",
    ],
    [
      "A species has an equilibrium population in a habitat where each adult produces 24 seeds in its lifetime, and each seed has a 1/24 chance of reaching adulthood. If seed number doubles while adult recruitment remains unchanged, what must happen to seed-to-adult survival?",
      "It falls to 1/48", "It rises to 1/12", "It remains 1/24", "It falls to 1/96", "It rises to 1/6",
      "An adult still needs one surviving replacement on average. Twice as many seeds require half as much survival per seed for the same recruitment.",
    ],
  ],
  [ // Form K
    [
      "The graph shows numbers of two species in the same plots. Which interpretation follows from the observations alone?\n\n![Species X peaks at months 2, 6 and 10. Species Y peaks at months 3, 7 and 11.](/mocks/fresh-genetics-k.svg)",
      "A peak in X tends to precede a peak in Y", "Y must be the only predator of X", "X always peaks after Y in each cycle", "X and Y have opposite growth rates at all times", "The relationship establishes that X suppresses Y directly",
      "The horizontal displacement of peaks gives a time lag. Coupled predator and prey populations can show a lag, but the plot alone cannot identify its cause.",
    ],
    [
      "A lake loses heat in autumn. Surface water cools toward 4°C, and wind mixes deeper layers into the surface. Which effect is expected if decomposition accumulated nutrients near the bottom during summer?",
      "Surface nutrients increase as deep water mixes upward", "Surface nutrients decrease because deep water has no solutes", "The deep layers become permanently isolated", "Fresh water reaches its lowest density at 4°C", "Oxygen can no longer move into deeper water",
      "Fresh water is densest near 4°C. Cooling weakens stratification and wind can redistribute nutrient-rich bottom water and oxygenated surface water.",
    ],
    [
      "The figure tracks one year of precipitation. The two half shares refer to water intercepted by the canopy. How much rain reaches the soil if there are no other losses?\n\n![Annual precipitation is 1,500 mm. Canopy interception is 40%. Half of that evaporates and half drips to soil. The rest of the rain reaches soil directly.](/mocks/evidence-genetics-k.svg)",
      "1,200 mm", "300 mm", "600 mm", "750 mm", "900 mm",
      "Interception affects 600 mm, but only half of that water evaporates. Subtract 300 mm from total precipitation. The rest includes both direct rainfall and canopy drip.",
    ],
    [
      "A small marine reserve exports larvae to adjacent coastlines. Local adults produce 200 recruits each year, 80 settling locally and 120 elsewhere. Local deaths number 100 and 20 external recruits arrive. What is the reserve's annual change in abundance?",
      "0", "+100", "+120", "−20", "−100",
      "Only local settlers and incoming recruits join the reserve. Their total of 100 balances deaths. Larvae settling elsewhere increase other populations.",
    ],
    [
      "A savanna loses its large seed dispersers. Which plant should experience the largest immediate decline in successful long-distance dispersal?",
      "A tree whose fruit requires these animals for dispersal", "A grass with windborne plumes", "A sedge releasing floating fruits into rivers", "An annual with explosive dry capsules", "A herb whose small seeds adhere to common mice",
      "The tree relies on a dispersal service available only from the lost animals. Seed production might continue even while movement away from parents declines.",
    ],
  ],
  [ // Form L
    [
      "The shaded regions show the distribution of a plant at three elevations before and after warming. Which conclusion is most defensible?\n\n![Before warming from 500 to 1,500 m. After warming from 900 to 1,500 m.](/mocks/fresh-genetics-l.svg)",
      "Only the lower limit rose", "The species expanded downward", "The elevation range remained constant in width", "The entire range shifted uphill by the same distance", "Its total abundance necessarily increased",
      "Read both endpoints. Losing occupancy at the lower end while retaining the same upper boundary contracts the elevation range. The graph supplies no counts within it.",
    ],
    [
      "A meadow contains 80% species A and 20% species B. Two independent random draws with replacement are made. What is the probability of drawing different species?",
      "0.32", "0.16", "0.20", "0.64", "0.68",
      "A then B and B then A are separate outcomes. Each contributes 0.8 × 0.2. Their sum is 0.32, the complement of drawing the same species.",
    ],
    [
      "A mature tree supplies ants with nectar. The ants drive away herbivores but also attack pollinators. Which measurement best captures the net effect of ants on the tree's reproductive fitness?",
      "Adult offspring counts with and without ants", "The number of ants visiting nectar per hour", "The number of leaves attacked with ants present", "Pollinator visits only when ants are absent", "The average size of nectar droplets",
      "Protection and pollinator deterrence can affect reproduction in opposite directions. Comparing recruited offspring integrates both effects.",
    ],
    [
      "Why can annual rainfall support a forest in a cool region but only grassland in a warmer region with identical seasonal precipitation and soil properties?",
      "Higher water losses reduce plant water supply", "Higher temperature always suppresses evaporation", "Rainfall alone fixes the biome regardless of temperature", "Warm soils necessarily contain less nitrogen", "Forests require frost to germinate",
      "Available water depends on losses as well as precipitation. Greater evaporation and transpiration can offset equal rainfall in a warmer climate.",
    ],
    [
      "A lake supports 500 kg of fish that consume insects and 100 kg of predatory fish. Can these masses alone establish a 20% trophic transfer efficiency?",
      "No, annual production of both levels is needed", "Yes, mass ratios always measure energy transfer", "Yes, because predators must eat insects directly", "No, because predators cannot weigh less than prey", "Yes, if both groups occupy the same volume",
      "Transfer efficiency compares production rates in common energy units. Standing masses omit how rapidly biomass is replaced.",
    ],
  ],
  [ // Form M
    [
      "During a mark–recapture study, recently tagged animals become much easier to catch. How will the usual estimate, marked initially times caught later divided by recaptures, tend to change?",
      "It will be biased low", "It will be biased high", "It remains unbiased if the population is closed", "It doubles whenever the recapture rate doubles", "It will exactly equal the first catch",
      "Trap attraction overrepresents marked animals in the next catch. Their inflated fraction makes the population seem smaller than it is.",
    ],
    [
      "A parasite reduces an herbivore's feeding rate without changing herbivore abundance. The plant grows faster as a result. Which description best fits the effect on the plant?",
      "A trait-mediated indirect effect", "A density-mediated effect caused by fewer herbivores", "Direct resource competition with the parasite", "Direct consumption of the parasite by the plant", "Transfer of stored carbon from parasite to plant",
      "The intermediary's behavior changes while its abundance stays fixed. Reduced feeding is enough to release the plant from some damage.",
    ],
    [
      "Which source of organic carbon in a shaded stream was **NOT** produced by photosynthesis within the stream?",
      "Fallen leaves from riparian trees", "Algal cells growing on submerged stones", "Sugars released by submerged aquatic plants", "Fragments of moss growing on the streambed", "Carbon incorporated by planktonic algae in the stream",
      "Riparian trees grow along the bank. Their leaves bring organic matter fixed on land into the water, an external subsidy called allochthonous input. The other sources fix carbon within the stream.",
    ],
    [
      "A soil community converts 90 g of organic nitrogen to ammonium each month. Microbes incorporate 60 g of inorganic nitrogen into new organic matter in the same period. What is monthly net mineralization?",
      "30 g", "60 g", "90 g", "150 g", "−30 g",
      "Mineralization releases inorganic nitrogen and immobilization removes it. The difference is 90 − 60 = 30 g, regardless of other processes outside this accounting.",
    ],
    [
      "A seabird population has high adult survival and low annual fecundity. A model predicts the change in the annual population multiplier per percentage point of improved survival. Assuming linear responses and equal costs, which decision best increases population growth?\n\n|Stage|Change per point|\n|---|---|\n|Egg|0.001|\n|Adult|0.008|",
      "Prevent adult bycatch to gain one survival point", "Protect eggs to gain five survival points", "Choose egg protection because the percentage gain is larger", "Treat the two interventions as equivalent", "Ignore adult survival once it exceeds egg survival",
      "One extra point of adult survival adds 0.008 to the multiplier. Five points of egg survival add 5 × 0.001 = 0.005. Compare the effects on growth, not the change in survival on its own.",
    ],
  ],
  [ // Form N
    [
      "A fungal partner obtains sugar from a plant while increasing plant phosphorus uptake and growth in poor soil. In phosphate-rich soil, plant growth is lower with the fungus than without it, but the fungus still gains sugar. What changed in the net interaction?",
      "Only the plant changes from benefit to cost", "The fungus shifted from a benefit to complete neutrality", "Both organisms became unaffected", "The plant became the sole beneficiary", "The relationship must remain mutualistic because sugar is exchanged",
      "The plant's carbon cost may outweigh the nutrient gain when phosphorus is already abundant. Net effects can change with the environment.",
    ],
    [
      "A lake loses fish more rapidly at high density, while births per fish stay constant. At population size 600, per capita annual births are 0.5 and deaths 0.7. What is the instantaneous net growth rate, assuming no migration?",
      "−120 fish per year", "−0.2 fish per year", "120 fish per year", "300 fish per year", "420 fish per year",
      "Per capita growth is 0.5 − 0.7 = −0.2 per year. Multiply by 600 fish to convert this to the total rate of change.",
    ],
    [
      "A landscape is divided into equal patches. Occupied fraction p changes as dp/dt = cp(1 − p) − ep, with c = 0.6 and e = 0.15. What is the positive equilibrium fraction occupied?",
      "0.75", "0.15", "0.25", "0.45", "0.90",
      "At positive equilibrium divide through by p. Then 0.6(1 − p) = 0.15, so 25% of patches are vacant and 75% occupied.",
    ],
    [
      "In the same forest, a hummingbird and a moth visit the same flowers. One feeds by day and the other at night, with nectar replenished between visits. Which mechanism most directly reduces their resource overlap?",
      "Temporal partitioning", "Competitive exclusion of the moth", "Habitat separation across different forests", "Predation on the pollinators", "Directional selection for identical activity times",
      "The consumers use the same place and resource on different schedules. Replenishment between visits reduces competition specifically through timing.",
    ],
    [
      "An energy budget lists annual ingested energy as 2,500 kJ, fecal losses as 600 kJ, other excretory losses as 100 kJ and respiration as 1,350 kJ. How much energy remains for growth and reproduction?",
      "450 kJ", "550 kJ", "1,150 kJ", "1,800 kJ", "1,900 kJ",
      "Subtract all three losses from intake. The 550-kJ distractor omits excretory losses beyond feces.",
    ],
  ],
  [ // Form O
    [
      "A grassland receives 20,000 kJ of light energy per square meter in a short interval. Plants store 2% in net production, herbivores convert 15% of that to production and predators convert 10% of herbivore production. How much predator production results per square meter?",
      "6 kJ", "3 kJ", "30 kJ", "60 kJ", "400 kJ",
      "Net plant production is 400 kJ. Herbivores produce 60 kJ from that supply. The final 10% transfer leaves 6 kJ in new predator biomass.",
    ],
    [
      "Researchers measured cover immediately after a storm and tracked each plot until it regained its original cover. Defining resilience by recovery time, how do the two plots compare?\n\n![Plot 1 retained 90% of its tree cover and took eight years to recover. Plot 2 retained 50% and recovered in two years.](/mocks/evidence-genetics-o.svg)",
      "The first is more resistant and the second more resilient", "The first is both more resistant and more resilient", "The second is both more resistant and more resilient", "The second is more resistant and the first more resilient", "They are equally resilient because both recover",
      "Resistance measures how little a system changes during disturbance. Resilience here measures return speed. The larger initial loss occurs in the faster-recovering plot.",
    ],
    [
      "Which measurement would best test whether a rare predator acts as a keystone species?",
      "Community change per unit predator biomass removed", "Its maximum body length alone", "The combined biomass of all primary producers before removal", "Its age at first reproduction", "The fraction of sunlight reflected by its habitat",
      "A keystone species has a community effect disproportionate to its abundance. A controlled removal can reveal that effect even for a small predator population.",
    ],
    [
      "Carbon emissions remain constant, while carbon uptake by land and ocean rises from 60% to 80% of those emissions. Ignoring other fluxes, what happens to atmospheric carbon?",
      "It still rises, half as fast", "It immediately becomes constant", "It decreases at half the previous rate", "It increases twice as fast", "It falls to 20% of its former amount",
      "The net addition falls from 40% to 20% of fixed emissions. Both are positive. Slower accumulation differs from a decline in the amount already present.",
    ],
    [
      "A carnivore feeds on a mixture of equal energy contributions from herbivores at trophic level 2 and carnivores at level 3. Using one plus the diet-weighted mean level of its prey, what is its trophic position?",
      "3.5", "2.5", "3", "4", "5",
      "The two foods average 2.5. The consumer sits one step above that mean, and a mixed diet permits a fractional position.",
    ],
  ],
]

export const systematics: FreshItem[][] = [
  [ // Form D
    [
      "Among these marine animals with pharyngeal openings, which does **NOT** develop a true notochord at any stage?",
      "An acorn worm, Hemichordata", "A lancelet, Cephalochordata", "A sea squirt, Tunicata", "A lamprey, Vertebrata", "A hagfish, Vertebrata",
      "The acorn worm has a stomochord, an outgrowth of the foregut. It lacks the supporting rod characteristic of chordates. Pharyngeal openings alone do not establish chordate ancestry.",
    ],
    [
      "Which feature most likely arose on the branch leading to the common ancestor of pine and lily after its lineage separated from ferns?\n\n![Moss branches off first, then fern. Pine and lily are sister tips.](/mocks/evidence-genetics-d.svg)",
      "Pollen grains", "Vascular tissue", "Flowers", "Motile sperm", "Multicellular embryos",
      "Pine and lily are seed plants with pollen. Ferns already share vascular tissue with them, while flowers arose on the angiosperm branch.",
    ],
  ],
  [ // Form E
    [
      "Which pair of crops belongs to the same family despite one being grown mainly for an underground stem and the other for a fleshy fruit?",
      "Potato and tomato", "Sweet potato and tomato", "Carrot and cucumber", "Peanut and pepper", "Radish and pumpkin",
      "Potatoes and tomatoes both belong to Solanaceae. A potato tuber is a modified stem. Sweet potatoes have storage roots and belong to the morning glory family.",
    ],
    [
      "A snail larva uses a band of cilia to swim. A similar trochophore stage is absent from all the groups below **EXCEPT** which one?",
      "Annelids", "Echinoderms", "Arthropods", "Nematodes", "Cnidarians",
      "Many marine annelids and mollusks have trochophore larvae. Their adult bodies look different, yet both belong to the larger spiralian lineage. A larva with cilia alone is insufficient to establish the same developmental pattern.",
    ],
  ],
  [ // Form F
    [
      "A motile unicellular organism bears a stiff covering of cellulose plates, a transverse groove and two differently oriented flagella. What is it most likely to be?",
      "A dinoflagellate", "A diatom", "A ciliate", "A radiolarian", "A euglenid",
      "A transverse flagellum in a groove alongside a longitudinal flagellum typifies dinoflagellates. Diatoms have a silica wall, and ciliates bear many cilia.",
    ],
    [
      "Land plants trace their photosynthetic plastids to a cyanobacterial ancestor acquired by an early eukaryote. Which lineage does **NOT** fall within the resulting group, Archaeplastida?",
      "Animals", "Red algae", "Mosses", "Cycads", "Green algae",
      "The red algae and green plant lineages share ancestry within Archaeplastida. Animals instead share a more recent common ancestor with fungi in the opisthokont branch of eukaryotes.",
    ],
  ],
  [ // Form G
    [
      "A student assumes that all stages in the life cycle of a sea star have the same basic symmetry as the adult. Which observation does **NOT** fit this assumption?",
      "A bilaterally symmetrical larva", "A radial arrangement of arms", "Five radial canals supplying the tube feet", "A nerve ring with five radial branches", "Five repeating sectors of skeletal plates",
      "A typical swimming sea star larva has left and right sides. During metamorphosis, the juvenile develops five radial sectors, each supplied by nerves and canals that serve its tube feet.",
    ],
    [
      "A museum group includes all descendants of the most recent common ancestor of crocodilians, turtles and lizards except birds. How should the group be classified?",
      "Paraphyletic", "Monophyletic", "A sister group of all vertebrates", "A clade containing all amniotes", "Polyphyletic by exclusion of the common ancestor",
      "Birds descend from within the reptilian lineage and are close relatives of crocodilians. Retaining the shared ancestor while excluding some descendants makes this group paraphyletic.",
    ],
  ],
  [ // Form H
    [
      "The taxon containing a fruit fly and a nematode to the exclusion of a snail is best supported by which shared developmental feature?",
      "Periodic shedding of an external cuticle", "A chitinous jointed leg", "A segmented trunk with paired appendages", "A trochophore larva", "A shell-secreting mantle",
      "Flies and nematodes belong to Ecdysozoa, the molting animals. Jointed appendages diagnose arthropods and would exclude nematodes.",
    ],
    [
      "All these specimens lie outside the fern lineage (monilophytes) **EXCEPT** one. Which specimen belongs in that lineage?",
      "A horsetail", "A club moss", "A liverwort", "A cycad", "A hornwort",
      "Horsetails fall within the fern lineage. Club mosses are also seedless vascular plants, but they belong to the separate lycophyte branch.",
    ],
  ],
  [ // Form I
    [
      "A collector sorts animals by their ability to produce specialized stinging cells called cnidocytes. All the following lack those cells **EXCEPT** which one?",
      "A reef-building coral", "A lobed comb jelly", "A five-armed sea star", "A deep-sea glass sponge", "A colonial sea squirt",
      "A coral polyp is a cnidarian. Its tentacles contain cnidocytes that manufacture stinging capsules. Comb jellies usually use sticky prey-catching cells, even though the name “jelly” suggests a relationship.",
    ],
    [
      "A plant bears wind-dispersed fruits with a tuft of hairs. Each apparent flower is a head of many small florets sitting on one receptacle. Which family is the best match?",
      "Asteraceae", "Poaceae", "Brassicaceae", "Fabaceae", "Orchidaceae",
      "A compact head of florets and a hairlike pappus are typical of the daisy family. Grass flowers occur in spikelets and fruits lack this characteristic pappus.",
    ],
  ],
  [ // Form J
    [
      "A biologist sorts field specimens by domain and kingdom. Which pair belongs to the same domain but different eukaryotic kingdoms under the familiar plant, animal and fungal classification?",
      "A kelp-eating sea otter and a yeast", "A cyanobacterium and a green alga", "A moss and a fern", "A tunicate and a sponge", "A methanogenic archaeon and a bacterium",
      "The otter and yeast are eukaryotes classified as animal and fungus. Moss and fern are both plants, while tunicate and sponge are both animals.",
    ],
    [
      "An unknown animal has an open circulatory system, gills, two pairs of antennae and branched jointed appendages. Which is its closest match?",
      "A crayfish", "A centipede", "A grasshopper", "A spider", "A horseshoe crab",
      "Two pairs of antennae are characteristic of crustaceans such as crayfish. A horseshoe crab is a chelicerate despite its common name and has no antennae.",
    ],
  ],
  [ // Form K
    [
      "A unicellular organism contains a nucleus and chloroplasts surrounded by extra membranes. A tiny remnant nucleus between chloroplast membranes has genes related to those of a red alga. Which event most directly explains that remnant?",
      "Engulfment of a photosynthetic eukaryote by another eukaryote", "Origin of a chloroplast from a free cyanobacterium in a single engulfment alone", "Mitosis without cytokinesis in the host", "Fusion of two host mitochondria", "Loss of the nuclear envelope during cell division",
      "A nucleomorph is a remnant eukaryotic nucleus. A cyanobacterium lacks a nucleus, so its direct uptake alone cannot supply this structure.",
    ],
    [
      "A zoologist places a squid on the protostome branch of the animal tree. Which specimen does **NOT** belong on that branch?",
      "A salamander", "A leech", "A roundworm", "A flatworm", "A butterfly",
      "The salamander is a vertebrate, so it falls on the deuterostome side of the conventional animal tree. Squid and leeches are spiralian protostomes. Roundworms and butterflies are molting protostomes.",
    ],
  ],
  [ // Form L
    [
      "A student looks for a true coelom, a body cavity lined completely by mesoderm. Which phylum does **NOT** have this feature in its typical adult body plan?",
      "Nematoda", "Echinodermata", "Annelida", "Chordata", "Mollusca",
      "Nematodes have a pseudocoel, with mesoderm lining the body wall but not surrounding the gut. Mollusks retain a small true coelom even when a blood-filled space occupies most of the body.",
    ],
    [
      "A student places mosses, ferns, cycads and flowering plants in one group. Which feature unites all four relative to typical aquatic green algae?",
      "Retention of a multicellular embryo on the parent", "Production of seeds", "A vascular cambium", "Dominance of the diploid generation in all members", "Flowers that protect ovules",
      "Land plants retain a developing multicellular embryo. Mosses lack seeds and vascular tissue and have a dominant gametophyte.",
    ],
    [
      "A fungus forms a multicellular fruiting body with gills. On their surfaces, specialized cells each bear four sexual spores externally. Which pair names those cells and the fungal group?",
      "Basidia, Basidiomycota", "Asci, Ascomycota", "Basidia, Ascomycota", "Sporangia, Chytridiomycota", "Asci, Basidiomycota",
      "Basidia bear sexual spores externally, often in groups of four. Asci enclose their spores inside a sac.",
    ],
  ],
  [ // Form M
    [
      "An exceptionally preserved fossil egg reveals embryonic tissues. Which pair of features would identify the embryo as an amniote rather than an amphibian?",
      "An amnion and an allantois", "Four limbs and a vertebral column", "A skull and paired limbs", "Lungs and internal nostrils", "A spinal cord and ribs",
      "The amnion and allantois are characteristic extraembryonic membranes of amniotes. Four limbs and lungs occur outside the group.",
    ],
    [
      "A single-celled organism has a silica wall made of two overlapping halves. Which organism belongs to the same larger stramenopile lineage?",
      "A brown kelp", "A red seaweed", "A green pond alga", "A slime mold", "A ciliate",
      "Silica frustules identify diatoms. Diatoms and brown algae are stramenopiles, despite the striking difference in body size.",
    ],
    [
      "Which listed pair contains two species equally closely related to A? Measure relatedness by the recency of the shared ancestor. Branch lengths are arbitrary.\n\n![One branch joins A and B. The other joins C to the sister pair D and E.](/mocks/evidence-genetics-m.svg)",
      "C and E", "B and C", "B and D", "B and E", "A and B",
      "Tracing A back to either C or E reaches the root of this tree. B shares a more recent node with A regardless of the number of branches on the other side.",
    ],
  ],
  [ // Form N
    [
      "A herb has four petals in a cross and six stamens, four long and two short. Which food plant belongs to the same family?",
      "Broccoli", "Eggplant", "Lentil", "Celery", "Wheat",
      "Four cross-shaped petals and the four-long, two-short stamen arrangement point to Brassicaceae, which includes broccoli and mustard.",
    ],
    [
      "Mammals and living birds share all the following features **EXCEPT** which one?",
      "Hair at some point in development", "A four-chambered heart", "Endothermy", "An amnion around the embryo", "Parental care in at least some species",
      "Hair is a characteristic mammalian innovation, even when mostly lost in aquatic adults. Birds share endothermy, four heart chambers and amniotic development.",
    ],
    [
      "The ancestral species lacked the ornament. If gains and losses have equal cost, what minimum number of changes explains the observations?\n\n![A and B are sisters. C branches next and D is the outgroup. The ornament occurs in A and C only.](/mocks/evidence-genetics-n.svg)",
      "Two", "One", "Three", "Four", "Zero",
      "Two independent gains work. So does one gain in the ancestor of A, B and C followed by a loss in B. A single change cannot isolate A and C on this tree.",
    ],
  ],
  [ // Form O
    [
      "A freshwater fungus releases swimming reproductive cells with a single posterior flagellum. Which of these is the most likely identification?",
      "A chytrid", "A puffball", "A morel", "A shelf fungus", "A rust fungus",
      "Motile zoospores are characteristic of chytrids. The listed sac and club fungi lack such a flagellated stage.",
    ],
    [
      "Which set contains only members of the synapsid lineage?",
      "A platypus, a kangaroo and a whale", "A turtle, a whale and a shark", "A penguin, a bat and a flying squirrel", "A salamander, an echidna and a mole", "A crocodile, a dolphin and a seal",
      "Living synapsids are mammals. Egg laying in monotremes and aquatic life in whales do not remove them from the mammalian lineage.",
    ],
    [
      "A rooted cladogram shows that X and Y are sisters and Z branches off earlier. Branch lengths have no time scale. Which information does this topology **NOT** provide?",
      "The exact time in years since the closest pair diverged", "Whether X and Y have a common ancestor", "Which of the two ancestral splits occurred first", "Which species shares the most recent ancestor with X", "Whether rotating a branch changes relatedness",
      "Topology encodes nesting and the order of ancestral splits along a lineage. Absolute times require additional information such as dated calibrations.",
    ],
  ],
]
