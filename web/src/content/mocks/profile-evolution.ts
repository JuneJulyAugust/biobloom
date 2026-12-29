import type { Replacement } from './profile-types'

export const evolution: Record<string, Replacement> = {
  'original-b-Q30': ['Systematics', [
    "A museum has three species of eyeless cave shrimp, P, Q and R, and a sighted outgroup. Only P and Q carry a particular deletion in a lens gene. Only Q and R carry a different deletion in a pigment gene. Assume each deletion arose once, was never reversed and passed only from ancestors to descendants. Can a single branching tree of species explain these distributions without variation within ancestral species?",
    "No, the two proposed clades overlap without nesting", "Yes, if P and Q are sisters", "Yes, if Q and R are sisters", "Yes, if Q branches off before P and R split", "Yes, if all three diverge at once",
    "The lens deletion would have to mark a branch leading to just P and Q. The pigment deletion would need a branch leading to just Q and R. A branch that contains Q cannot belong to both of these partly overlapping groups on one tree.",
  ], [
    "Which clade can coexist with a clade containing just P and Q?", "P, Q and R", "P and R only", "The group P, Q and R contains the entire P–Q clade. A group containing only P and R would exclude Q and cut across that clade.",
  ], [
    "A clade includes an ancestor and every descendant. Two clades on one tree can be separate or one can contain the other.",
    "Circle the carriers of each deletion. If the circles share a species, check whether one contains all the members of the other.",
  ], [
    "A P–Q branch leaves no branch shared only by Q and R.", "This placement fits the pigment deletion but separates the two carriers of the lens deletion.", "Both deletions pair Q with another species, so isolating Q fits neither pair.", "A three-way split supplies no exclusive branch for either pair.",
  ]],
  'original-b-Q46': ['Genetics & evolution', [
    "Ancient DNA from a valley shows that allele T rose from 26% to 62% over 800 years. In both periods T occurred at 20% in ancestry group L and 80% in ancestry group H. The groups account for the entire sample. Which change in the share of sampled chromosomes from H would explain the rise without any change within either group?",
    "10% to 70%", "20% to 80%", "26% to 62%", "30% to 90%", "90% to 30%",
    "Replacing an L chromosome with an H chromosome raises the expected T frequency for that draw by 60 percentage points. The early sample is 6 points above the all-L baseline of 20%, so its H share is 6/60. The later share is 42/60, or 70%. A shift in sample composition alone can produce this trend.",
  ], [
    "If L and H each supply half the chromosomes, what is the pooled T frequency?", "50%", "60%", "Average the two group frequencies with equal weights. Their difference is 60 percentage points.",
  ], [
    "A pooled allele frequency weights each group by its share of the sampled chromosomes. Those weights can change over time.",
    "Start with the frequency in a sample entirely from L. What fraction of the way toward the all-H frequency has each sample moved?",
  ], [
    "These shares would give pooled frequencies of 32% and 68%.", "The T frequency counts copies of one allele, while ancestry counts every chromosome from H.", "This predicts 38% and 74%, both 12 points too high.", "Reducing the share of the group richer in T would lower its pooled frequency.",
  ]],
  'original-c-Q20': ['Systematics', [
    "A DNA barcode survey compares pairs of specimens from four named bee species. For each species, the graph shows the largest distance within it and the smallest distance to any other species in the survey. A rule calls two specimens the same species if their distance is at most a single cutoff. Which result follows for these specimens?",
    "No single cutoff classifies every pair correctly", "A cutoff of 1% classifies every pair correctly", "A cutoff of 2% classifies every pair correctly", "A cutoff of 3% classifies every pair correctly", "A cutoff of 4% classifies every pair correctly",
    "Two members of C differ by 3%, so the cutoff must be at least 3% to keep them together. Only A and B report a between-species minimum of 2%, so they supply the closest pair across species. Separating that pair requires a cutoff below 2%. These requirements conflict even if some individual species are easy to identify.",
  ], [
    "Suppose all within-species distances are at most 2% and all between-species distances are at least 3%. Would a cutoff of 2% work?", "Yes", "No", "Equality counts as a match, and every pair from different species lies above 2%.",
  ], [
    "A barcode distance measures the fraction of aligned bases that differ. A universal cutoff requires a gap between the two classes of distances.",
    "Find the largest within-species value across the entire graph, then compare it with the smallest between-species value anywhere.",
  ], [
    "A 1% limit splits the most divergent members of C.", "At 2% the closest pair from A and B is already called a match.", "This keeps all of C together but merges at least one pair from different species.", "Raising the cutoff to 4% accepts even more pairs from different species.",
  ], { label: 'Barcode sequence difference (%)', categories: ['A', 'B', 'C', 'D'], series: [['Largest within species', [1, 1, 3, 2]], ['Smallest between species', [2, 2, 5, 4]]] }],
  'original-c-Q30': ['Genetics & evolution', [
    "All trees on an island are aa at a nuclear locus and have chloroplast type I. Mainland trees are AA with chloroplast type M. In this species chloroplasts come only from the seed parent. Among new island seedlings, 24% are Aa with type I, 6% are AA with type M and the rest are aa with type I. Assuming only these adults reproduced, what fraction of all nuclear gene copies in the seedlings arrived in pollen that crossed to the island?",
    "12%", "6%", "18%", "24%", "30%",
    "An Aa seedling with type I developed on an island mother and received one mainland A copy in pollen. The 24 such seedlings per 100 contribute 24 imported pollen copies among 200 nuclear copies. AA seedlings arrived as seeds, carrying both mainland copies with them.",
  ], [
    "A mainland mother produces an Aa seed that reaches the island. Which chloroplast type travels in that seed?", "M", "I", "Both parents contribute nuclear genes, but the mother supplies the chloroplasts.",
  ], [
    "A seed moves an offspring with both parental nuclear copies. Pollen delivers one nuclear copy to a seed parent.",
    "Use chloroplasts to locate the mother first. Count foreign paternal copies only in seedlings whose mothers grew on the island.",
  ], [
    "Six percent counts the seedlings with mainland mothers.", "This includes the 12 A copies that arrived inside six mainland seeds.", "Each hybrid has a second nuclear copy from its island mother.", "Thirty percent counts seedlings carrying A by either route, with no adjustment for diploidy.",
  ]],
  'original-d-Q34': ['Genetics & evolution', [
    "Two island populations received the same fraction of mainland ancestry in separate, brief episodes. Mating was random after each episode, with no later migration. In neutral regions, mainland DNA now occurs in many short stretches on North Island and fewer, longer stretches on South Island. Assume comparable recombination rates, large populations and equal generation times. Which history best fits the data?",
    "Mainland ancestry entered North Island earlier", "Mainland ancestry entered South Island earlier", "North Island initially received more mainland ancestry", "Mainland ancestry is now confined to one chromosome on North Island", "Short stretches show that selection favored mainland alleles on North Island",
    "After mixing, crossing over can place an island segment between pieces of mainland ancestry. More generations allow more opportunities to break up long stretches while retaining a similar total amount of mainland DNA. The shorter stretches therefore point to older mixing on North Island.",
  ], [
    "Two regions entered a population together. Which should retain longer continuous blocks of immigrant DNA on average?", "The region with less crossing over", "The region with more crossing over", "Fewer exchanges leave fewer new boundaries between ancestries.",
  ], [
    "Recombination changes which sequences travel together. Ancestry along a chromosome switches where exchanges join segments of different origins.",
    "Imagine tracing a long immigrant chromosome through repeated matings with island descendants. Track the number of boundaries as generations pass.",
  ], [
    "An earlier arrival in the south would predict shorter southern stretches.", "The founding fractions are equal, and a large total can consist of many small pieces.", "Length measurements alone do not locate the pieces on particular chromosomes.", "The surveyed regions are neutral, and ordinary crossing over can fragment them.",
  ]],
  'original-e-Q19': ['Systematics', [
    "Independent evidence places finches A and B as sister species, with C as their closest relative. Each bar counts independent DNA regions whose tree groups the indicated pair. In a model with random sorting of ancestral variants and no later interbreeding, the two alternative pairings should occur equally often on average. Which observation most directly motivates testing for past interbreeding between B and C?",
    "B–C trees outnumber A–C trees five to one", "A–B trees are the most frequent", "A–C trees occur at some regions", "A–B trees outnumber B–C trees", "The three pairings together account for 1,000 regions",
    "A–B agrees with the species tree. Random sorting can produce both other trees, but the model predicts about 180 of each among the 360 conflicting regions. The observed split of 300 to 60 favors investigating an additional source of B–C sharing, though it does not establish the direction of gene flow.",
  ], [
    "If 240 regions disagree with a known species tree and the two alternatives are equally likely, how many of each are expected?", "120", "80", "The 240 regions exclude the matching tree, leaving two alternatives.",
  ], [
    "Different ancestral gene copies can persist through successive species splits. Their descendants can trace different histories at different loci.",
    "Set aside the pairing that agrees with the species tree. Compare the two remaining counts with each other.",
  ], [
    "A plurality of trees matching the known species split is expected under the stated model.", "An individual conflicting region can arise through ancestral variation alone.", "The model predicts symmetry only between the two conflicting trees.", "The total gives sample size but loses the distribution of support.",
  ], { label: 'Independent DNA regions (count)', categories: ['A–B', 'A–C', 'B–C'], series: [['Closest pair', [640, 60, 300]]] }],
  'original-e-Q14': ['Genetics & evolution', [
    "Red and green clones of an alga begin equally abundant. Each wet year is followed by a dry year. The graph shows descendants per cell at the end of each year, including any surviving parent. Rates stay constant within each type of year and the clones do not interconvert. What fraction of cells will be red after two complete wet–dry cycles?",
    "9/25", "3/7", "1/2", "4/7", "16/25",
    "Each red cell gives rise to 6 × 0.5 = 3 cells per cycle on average, while a green cell gives rise to 2 × 2 = 4. After two cycles the initial equal numbers are multiplied by 9 and 16. Red therefore makes up 9 of every 25 cells despite its higher wet-year yield.",
  ], [
    "A clone triples in spring and then loses two thirds of its cells in summer. How does its final count compare with its starting count?", "It is unchanged", "It has tripled", "One third of three times the original number equals the original number.",
  ], [
    "Growth over successive intervals compounds because the descendants from one interval supply the starting population for the next.",
    "Start with one cell of each color. Multiply across a single wet–dry pair before applying the second cycle.",
  ], [
    "Three sevenths is the red share after only one cycle.", "Equal starting counts persist only if the two cycle multipliers match.", "Four sevenths gives the green share after one cycle.", "Sixteen twenty-fifths gives the green share after two cycles.",
  ], { label: 'Mean descendants per starting cell', categories: ['Wet', 'Dry'], series: [['Red', [6, 0.5]], ['Green', [2, 2]]] }],
  'original-e-Q27': ['Genetics & evolution', [
    "A snow-free season first occurred in 1980 on an isolated mountain. A coat-color allele that produces brown winter fur has since become common in the local hares. Each bar counts copies of this allele on one of three distinct combinations of nearby DNA markers, out of 200 local chromosomes sampled in each period. Which claim can be rejected using the 1960 museum specimens alone?",
    "No local hare carried the allele before 1980", "The allele had several genetic backgrounds by 1960", "The allele was rare in the earlier sample", "Selection could have acted on preexisting variation", "Chance may have contributed to later frequency changes",
    "The 1960 specimens contain 2 + 1 + 3 = 6 copies, or 3% of the sampled chromosomes. All three marker combinations already carried the allele before the first snow-free season. Later increases do not by themselves identify which evolutionary force caused them.",
  ], [
    "A variant is absent from 20 archived chromosomes. Does this prove it was absent from the entire historical population?", "No", "Yes", "A small sample can miss a rare variant even when it is present.",
  ], [
    "Standing genetic variation consists of inherited differences already present when a new selective pressure begins.",
    "Locate the older bars and sum their counts. A claim about the first appearance of an allele can be tested without estimating its fitness.",
  ], [
    "Each marker combination contains at least one copy in the earlier sample.", "Only six of the 200 older chromosomes carry the allele.", "Copies present before the change were available for selection afterward.", "Two samples alone cannot rule out random changes in which animals left offspring.",
  ], { label: 'Brown allele copies per 200 chromosomes', categories: ['Marker I', 'Marker II', 'Marker III'], series: [['1960', [2, 1, 3]], ['2020', [48, 32, 40]]] }],
  'original-f-Q34': ['Genetics & evolution', [
    "An unmated lizard produces diploid daughters. One proposed mechanism copies the mother's diploid genome by mitosis. Another duplicates the chromosomes of a single haploid egg after meiosis. The mother carries linked markers AB/ab. Ignoring mutation, which daughter would support the second mechanism and also demonstrate recombination between the markers?",
    "Ab/Ab", "AB/AB", "AB/ab", "Ab/aB", "ab/ab",
    "The mother can produce an Ab egg only by recombination between the two markers. Duplicating that egg yields Ab/Ab, with identical copies at both loci. A mitotic copy would preserve the mother's AB/ab arrangement.",
  ], [
    "Can doubling one haploid egg produce a daughter heterozygous at a single-copy locus without mutation?", "No", "Yes", "Both copies trace to the same allele in that egg.",
  ], [
    "Meiosis can put new combinations of alleles on a chromosome. Duplicating a haploid genome then copies each combination intact.",
    "Require identical chromosomes in the daughter first. Then discard any marker pair already present on a maternal chromosome.",
  ], [
    "An intact parental AB chromosome can double without an exchange.", "This preserves the mother's two distinct chromosomes, as mitotic copying predicts.", "The two recombinant chromosomes are different, so they cannot be duplicates of one egg chromosome.", "An intact parental ab chromosome also needs no exchange.",
  ]],
  'original-g-Q48': ['Systematics', [
    "Living mammals X and Y are sister species. Three fossil species are placed on the tree. P lies on the X branch after X split from Y. Q lies on the Y branch after the split. R belongs to an extinct side branch that diverged before the X–Y split. Assuming the placements and ages are correct, what is the strongest minimum age these fossils establish for the X–Y split?",
    "18 million years", "12 million years", "15 million years", "30 million years", "48 million years",
    "The X and Y lineages were already separate when P lived 18 million years ago. Q supplies a weaker bound of 12 million years. R could have lived before or after X and Y separated, because its own lineage had already branched away.",
  ], [
    "A fossil 22 million years old is found on the Y branch after the split. What happens to the minimum age of the split?", "It rises to 22 million years", "It stays at 18 million years", "The split must predate every fossil on either daughter branch.",
  ], [
    "A fossil gives a minimum age for each branching event along the path from the root to that fossil.",
    "Trace the paths to P, Q and R. Keep only fossils whose paths pass through the split being dated.",
  ], [
    "Q supplies this lower bound, but the older P requires an earlier split.", "Averaging the two daughter fossils would place the split after P lived.", "R constrains an earlier branching event and supplies no minimum for the later X–Y split.", "Adding fossil ages treats simultaneous branches as consecutive intervals.",
  ], { label: 'Fossil age (million years ago)', categories: ['P', 'Q', 'R'], series: [['Age', [18, 12, 30]]] }],
  'original-g-Q14': ['Genetics & evolution', [
    "Water fleas can develop defensive spines in response to chemicals released by predators. Biologists revive dormant eggs from before and after predators became common in a lake. After several generations under identical conditions, they divide genetically identical offspring from each clone between two environments. Which evolutionary change best describes the graph?",
    "A defense once strongly dependent on the cue now develops even without it", "The recent population has become more sensitive to the predator cue", "The recent population has lost the ability to form spines", "Only the maximum fraction with spines has increased substantially", "The cue now suppresses spine development in the recent population",
    "Without the cue, spine production rises from 5% in the older population to 94% in the recent one. With the cue, both groups are near 95%. This is consistent with genetic assimilation, in which a formerly induced trait comes to develop without the original trigger.",
  ], [
    "A lineage produces spines in 10% of offspring without a cue and 80% with it. How large is the response?", "70 percentage points", "90 percentage points", "Subtract the baseline from the value in the cue treatment.",
  ], [
    "Phenotypic plasticity is the ability of a genotype to produce different phenotypes in different environments. That response can itself evolve.",
    "Compare the change caused by adding the cue within each population. Then identify which environment accounts for most of the difference between populations.",
  ], [
    "The cue changes the recent fraction by only two percentage points.", "At least 94% of recent offspring form spines in either environment.", "The maximum increases by just one point, while the baseline rises by 89.", "Adding the cue changes the recent fraction from 94% to 96%, a small increase.",
  ], { label: 'Offspring with spines (%)', categories: ['No cue', 'Cue'], series: [['Older', [5, 95]], ['Recent', [94, 96]]] }],
  'original-g-Q50': ['Genetics & evolution', [
    "A field survey follows 100 pale and 100 dark juvenile snails. Of the pale snails, 90 occupy exposed rock and 10 occupy sheltered rock. The numbers are reversed for dark snails. The graph gives the percentage in each group surviving to adulthood. Which comparison correctly describes survival?",
    "Pale snails do better in each habitat, but dark snails do better overall", "Dark snails do better in each habitat and overall", "Pale snails do better in each habitat and overall", "Both colors do equally well after pooling the habitats", "The color with higher survival changes between habitats",
    "Pale survival exceeds dark survival by 10 percentage points in each habitat. Yet only 90 × 0.30 + 10 × 0.90 = 36 pale snails survive, compared with 10 × 0.20 + 90 × 0.80 = 74 dark snails. Most dark snails started on safer rock, reversing the pooled comparison.",
  ], [
    "If each color started equally divided between habitats, which would have higher pooled survival?", "Pale", "Dark", "With the same habitat weights, the pale advantage in both habitats carries through to the pooled rates.",
  ], [
    "A pooled survival rate weights each habitat by how many individuals started there. Different habitat distributions can reverse a comparison.",
    "Convert each percentage to a survivor count using the starting number for that color and habitat. Sum counts by color.",
  ], [
    "Dark survival is lower on exposed rock and on sheltered rock.", "A simple mean of the two rates gives too much weight to the few sheltered pale snails.", "Equal starting totals still produce 36 pale survivors and 74 dark survivors.", "The pale bars are higher in both habitats. The reversal occurs only after pooling.",
  ], { label: 'Juveniles reaching adulthood (%)', categories: ['Exposed', 'Sheltered'], series: [['Pale', [30, 90]], ['Dark', [20, 80]]] }],
  'original-h-Q34': ['Genetics & evolution', [
    "At an X-linked locus in an XX/XY mammal, allele R occurs on 20% of the X chromosomes in breeding females and 80% of those in breeding males. Assume random mating, equal contributions within each sex, Mendelian inheritance and no selection. What frequencies of R are expected on the X chromosomes of daughters and sons, respectively, in the next generation?",
    "50% and 20%", "20% and 80%", "50% and 50%", "40% and 40%", "80% and 20%",
    "A daughter gets one X from each parent, so half her cohort's X chromosomes come from a pool at 20% and half from a pool at 80%. Their mean is 50%. Sons receive their only X from their mothers, giving 20%.",
  ], [
    "Under the same conditions, what fraction of X chromosomes in the grandsons is expected to carry R?", "50%", "20%", "Grandsons draw their X chromosomes from the daughters, whose X pool is at 50%.",
  ], [
    "An X chromosome passes from a father to every daughter and from a mother to offspring of either sex.",
    "Draw one daughter and one son. Label the source of every X before averaging any frequencies.",
  ], [
    "This copies adult frequencies straight to the corresponding offspring sex and gives sons paternal X chromosomes.", "Only the daughters sample both parental X pools.", "With equal numbers of daughters and sons, 40% is the pooled frequency across all offspring X chromosomes.", "Eighty percent applies to the paternal half of the daughters' X chromosomes.",
  ]],
  'original-i-Q12': ['Systematics', [
    "Two living antelope species, A and B, are sisters. O is a more distant living relative. The graph gives sequence differences for the same 10,000 aligned sites. Assume these sites follow the species tree and each substitution occurred at a different site. How many substitutions occurred on the branch from the A–B common ancestor to A?",
    "30", "10", "20", "40", "90",
    "The two branches from the A–B ancestor contribute 40 differences in total. The paths from A and B to O share the same deeper branches, so their difference, 90 − 70 = 20, is the excess on A's branch. The two branch counts must be 30 and 10.",
  ], [
    "If sisters differ at 50 sites and each is equally distant from the outgroup under this model, how many changes lie on each sister branch?", "25", "50", "Equal distances imply equal branch counts, and those counts sum to 50.",
  ], [
    "When every site changes at most once, a pairwise distance counts substitutions along the entire path joining two tips.",
    "Write down the sum of the two sister branches from their direct comparison. Subtract the two outgroup distances to find their difference.",
  ], [
    "Ten substitutions belong to the shorter B branch.", "Twenty measures how many more changes A has than B.", "Forty counts both sister branches together.", "Ninety includes the deeper path connecting the A–B ancestor to O.",
  ], { label: 'Different sites per 10,000 aligned sites', categories: ['A–B', 'A–O', 'B–O'], series: [['Pairwise differences', [40, 90, 70]]] }],
  'original-i-Q10': ['Genetics & evolution', [
    "In a desert annual, dormant seeds can germinate years after they form. The graph gives frequencies of allele D among newly formed seeds in three years. Of seedlings emerging this spring, 20% came from year 1, 30% from year 2 and 50% from year 3. Within each cohort, survival in dormancy and germination were independent of genotype. What frequency of D is expected among the seedlings?",
    "56%", "50%", "80%", "44%", "40%",
    "For every 100 sampled seedling gene copies, year 1 contributes 20 × 0.2 = 4 copies of D. Year 2 contributes 30 × 0.4 = 12 and year 3 contributes 50 × 0.8 = 40. The total of 56 shows how older seeds can slow a change already visible in the latest seed crop.",
  ], [
    "If only year 1 and year 3 contribute and they contribute equally, what frequency of D is expected?", "50%", "60%", "The mean of 20% and 80% is 50%.",
  ], [
    "Dormant seeds connect generations. The frequency among germinating seedlings reflects the genetic composition of every contributing seed cohort.",
    "Allocate 100 gene copies to their years of origin before applying the allele frequencies.",
  ], [
    "Half the seedlings come from year 3, but some of their copies lack D and some older copies carry it.", "Eighty percent applies only to the most recent seed crop.", "Forty-four percent is the fraction of gene copies carrying an allele other than D.", "This counts only the D copies supplied by year 3.",
  ], { label: 'D among new seed gene copies (%)', categories: ['Year 1', 'Year 2', 'Year 3'], series: [['Allele D', [20, 40, 80]]] }],
  'original-i-Q36': ['Genetics & evolution', [
    "Two fish populations are fixed for AAbb and aaBB, respectively. Their F₁ hybrids mate with one another. The graph gives survival from fertilization to hatching for all combinations of genotypes at the two unlinked loci. With Mendelian segregation, how many of 1,600 F₂ zygotes are expected to die before hatching?",
    "100", "0", "200", "400", "900",
    "Only AABB fails to hatch. Each AaBb parent contributes AB to one quarter of its gametes, so the chance of AABB is 1/4 × 1/4 = 1/16. That gives 100 deaths among 1,600 zygotes even though neither parental population carries the lethal combination.",
  ], [
    "Could an AaBb hybrid crossed back to AAbb produce AABB offspring?", "No", "Yes", "The AAbb parent always passes b, preventing BB.",
  ], [
    "Alleles that function in their original genetic backgrounds can reduce survival when combined in later generations of hybrids.",
    "Find the bar with zero survival and identify both genotypes it represents. Compute their joint probability before applying the survival rate.",
  ], [
    "The F₁ hybrids survive, but their gametes can bring two copies of both A and B together.", "Two hundred would require a lethal class twice as common as AABB.", "One quarter of zygotes are AA, but only one quarter of those are also BB.", "Nine sixteenths carry at least one A and one B. The lethal combination requires two of each.",
  ], { label: 'Zygotes surviving to hatch (%)', categories: ['aa', 'Aa', 'AA'], series: [['bb or Bb', [100, 100, 100]], ['BB', [100, 100, 0]]] }],
  'original-j-Q34': ['Genetics & evolution', [
    "Two birds share one grandfather and no other ancestors apart from his own forebears. Their mothers are his daughters by two unrelated mates. Assume the grandfather was not inbred and no other relatives mate in the pedigree. At one autosomal locus, what is the probability that a chick of these two birds inherits two copies descended from the very same allele copy in that grandfather?",
    "1/32", "1/64", "1/16", "1/8", "1/4",
    "On each side, one specified copy must pass from grandfather to parent, to bird and then to chick. That takes three transmissions, with probability 1/8 per path and 1/64 for both paths. Either of the grandfather's two distinct copies can take both paths, giving 2/64.",
  ], [
    "How likely is one specified autosomal copy to travel along a single line of descent through two generations?", "1/4", "1/2", "Each of the two successive transmissions has probability one half.",
  ], [
    "Two alleles are identical by descent when both trace to the same ancestral copy. Matching DNA sequence alone need not imply this recent shared origin.",
    "Label the grandfather's two copies separately. Trace one labeled copy all the way to the chick along both paths before counting the alternative.",
  ], [
    "One sixty-fourth counts just one of the grandfather's two original copies.", "This counts both chick alleles tracing to the grandfather even if they trace to different copies.", "One eighth is the probability for a specified copy to reach the chick by one specified route.", "One quarter covers only two successive transmissions along a single branch.",
  ]],
  'original-k-Q40': ['Systematics', [
    "Three endemic orchids remain. At the root, the lineage leading to Z separated from the lineage leading to X and Y. The latter branch, labeled XY, ends where X and Y diverged. The graph gives branch lengths. A reserve already protects X and can add one species. To preserve the greatest total length of branches connecting protected species to the root, which species should it add and what will the total be?",
    "Z, giving 25 units", "Y, giving 19 units", "Y, giving 28 units", "Z, giving 16 units", "Z, giving 12 units",
    "Protecting X already covers its own 4 units and the 9 units of XY. Adding Y brings only 6 new units because its path shares XY with X. Adding Z brings 12 new units, raising the total from 13 to 25.",
  ], [
    "If Y alone were protected, how many additional units would protecting X contribute?", "4", "13", "The reserve would already cover the shared XY branch through Y.",
  ], [
    "Phylogenetic diversity can be measured by summing the lengths of the distinct branches linking a set of species to the root.",
    "Mark the branches already covered by X. For each candidate, count only branches still unmarked before adding to the existing total.",
  ], [
    "Nineteen is the correct total for X and Y, but the alternative covers six more units.", "This sum counts the shared 9-unit XY branch twice.", "This adds only the two terminal branches and omits XY on the path to X.", "Twelve is the gain from adding Z alone, before including the existing reserve.",
  ], { label: 'Branch length (evolutionary units)', categories: ['XY', 'X', 'Y', 'Z'], series: [['Length', [9, 4, 6, 12]]] }],
  'original-k-Q33': ['Genetics & evolution', [
    "A brief period of hybridization introduced donor DNA into a sunflower species. Descendants spread into saline and inland habitats, with no further immigration. In both habitats, donor ancestry initially made up 10% of chromosomes at every region shown. The bars show average ancestry across independent populations after 30 generations. Each population shows the same pattern as its habitat average. Which hypothesis best explains the repeated pattern?",
    "A donor variant in or near region B increases fitness on saline soil", "Saline populations received a second wave of donor immigrants", "All donor DNA increases fitness equally on saline soil", "A donor variant near B has the same advantage in both habitats", "Neutral drift consistently favors donor ancestry near B on saline soil",
    "Donor ancestry at B rises to 72% on saline soil but stays near 10% inland. The other regions stay near the starting value in both habitats. A local fitness benefit could carry nearby donor DNA along with the favored variant, so the graph cannot pinpoint the causal site.",
  ], [
    "Why might a neutral donor marker near a helpful variant also become common?", "The two are often inherited together", "The helpful variant increases mutation at every marker", "Selection can increase a linked marker's frequency even when that marker has no effect on fitness.",
  ], [
    "Introgression transfers DNA between species through hybridization and subsequent mating with a parental population. Selection can retain some regions more often than others.",
    "Compare habitats at each region. Check whether the difference spans the genome or is concentrated in one region.",
  ], [
    "The populations received no later immigrants.", "A general advantage would also predict increases at A, C and D.", "Inland B remains at the original 10% despite the same time for selection.", "Drift can cause a large change in one population, but it has no consistent direction across independent populations.",
  ], { label: 'Chromosomes with donor ancestry (%)', categories: ['A', 'B', 'C', 'D'], series: [['Saline', [11, 72, 9, 10]], ['Inland', [10, 10, 11, 9]]] }],
  'original-k-Q35': ['Genetics & evolution', [
    "The graph shows the combinations of alleles carried by gametes at two unlinked loci. Gametes from this same distribution unite at random. Without selection, mutation or migration, what fraction of the gametes made by the resulting adults is expected to carry AB?",
    "32.5%", "25%", "40%", "20%", "50%",
    "Independent assortment gives four equally likely origins for the two alleles in a new gamete. Both can trace to the egg or both to the sperm, each with a 40% chance of AB. The two mixed origins pair independent draws, giving 0.5 × 0.5 = 0.25. Averaging gives (40 + 40 + 25 + 25)/4 = 32.5%.",
  ], [
    "If A and B each have frequency 50% and occur independently in gametes, what is the AB frequency?", "25%", "50%", "Both events must occur, so multiply their probabilities.",
  ], [
    "Linkage disequilibrium is an association between alleles at different loci. Even unlinked loci can start with such an association, which random mating and independent assortment gradually erode.",
    "Add the two bars carrying A and then the two carrying B. Find the expected AB frequency under independence and halve the excess above that value.",
  ], [
    "Twenty-five percent is the eventual independent frequency. One generation removes half of the initial excess.", "This keeps the original association intact despite independent assortment.", "This counts only the AB combinations retained from a single parental gamete.", "Half the gametes carry A, including those that carry b with it.",
  ], { label: 'Gametes in the starting pool (%)', categories: ['AB', 'Ab', 'aB', 'ab'], series: [['Allele combination', [40, 10, 10, 40]]] }],
  'original-m-Q47': ['Genetics & evolution', [
    "Four separate lineages of hummingbirds each contain one highland species and its lowland sister. Each highland species colonized high elevations independently from a lowland ancestor. The graph gives the oxygen pressure needed for each species' hemoglobin to reach 50% saturation under identical conditions. Lower pressure means higher oxygen affinity. How many independent sister pairs show higher affinity in the highland species, and which show the reverse?",
    "Three pairs, with pair III reversed", "One pair, with pairs I, II and IV reversed", "Three pairs, with pair II reversed", "Four pairs, with none reversed", "Two pairs, with pairs I and IV reversed",
    "In pairs I, II and IV, the highland hemoglobin reaches half saturation at a lower oxygen pressure than its lowland counterpart. Pair III instead requires 26 versus 22 mm Hg. The repeated pattern supports an association with elevation, while the exception limits any claim that every highland lineage follows it.",
  ], [
    "Two hemoglobins reach half saturation at 18 and 24 mm Hg. Which binds oxygen with higher affinity under the same conditions?", "The one at 18 mm Hg", "The one at 24 mm Hg", "Reaching the same saturation with less available oxygen indicates tighter binding.",
  ], [
    "Sister species share recent ancestry. Comparing relatives within each independent lineage helps separate a repeated evolutionary pattern from a difference inherited by one large group.",
    "Within each pair, choose the lower bar as the higher-affinity hemoglobin. Count the independent comparisons that favor the highland species.",
  ], [
    "One pair has a higher highland pressure, which means lower affinity.", "Pair II drops from 30 to 24 mm Hg in the highland species, matching the common pattern.", "Pair III goes in the opposite direction even though the overall average drops.", "Pairs I and IV both need less oxygen for half saturation in the highland species.",
  ], { label: 'Oxygen pressure at half saturation (mm Hg)', categories: ['I', 'II', 'III', 'IV'], series: [['Highland', [16, 24, 26, 18]], ['Lowland', [21, 30, 22, 25]]] }],
  'original-o-Q22': ['Genetics & evolution', [
    "A wild barley line carries a single dominant allele for awns on its seeds. Four lines each retain one continuous segment of DNA from this donor in an otherwise awnless background. The graph gives the left and right endpoints of each segment in millions of base pairs along a chromosome. Lines P and Q have awns. R and S lack them. With complete penetrance, which position could contain the allele?",
    "6 million base pairs", "2 million base pairs", "4 million base pairs", "8 million base pairs", "10 million base pairs",
    "The two lines with awns share the interval from 3 to 9 million base pairs. Awnless R excludes positions through 5 million, and awnless S excludes positions from 7 million onward within that interval. Of the proposed positions, only 6 million remains.",
  ], [
    "A fifth line carries only the donor interval from 5.5 to 6.5 million base pairs and has awns. What does it do to the candidate interval?", "Narrows it", "Widens it", "The causal allele must lie in every donor segment that produces awns.",
  ], [
    "Recombination can separate a causal allele from neighboring DNA. In an otherwise identical background, the retained donor segments reveal which positions still track the trait.",
    "Find positions between the endpoints of both P and Q. Then remove every position between the endpoints of either R or S.",
  ], [
    "The donor segment in Q starts at 3 million, so Q has awns without this position.", "Awnless R contains the donor DNA at 4 million.", "Awnless S contains the donor DNA at 8 million.", "The donor segment in P ends at 9 million, yet P has awns.",
  ], { label: 'Chromosome position (million base pairs)', categories: ['P', 'Q', 'R', 'S'], series: [['Left end', [1, 3, 1, 7]], ['Right end', [9, 11, 5, 11]]] }],
}
