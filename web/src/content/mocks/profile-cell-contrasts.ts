import type { Replacement } from './profile-types'

export const cellContrasts: Record<string, Replacement> = {
  'original-a-Q15': ['Plant physiology', [
    "A ring of phloem is removed halfway up a stem, leaving xylem intact. A mature leaf and a growing fruit lie above the ring. A second fruit and the roots lie below it. Both fruits and the roots normally receive sugar from this leaf. During a short observation, newly made sugar travels only in phloem and water from the roots only in xylem. Which tracer movement should **NOT** remain possible?",
    "New sugar from the leaf to the lower fruit", "New sugar from the leaf to the upper fruit", "Water from the roots to the leaf", "Water from the roots to the upper fruit", "New sugar from the leaf to the upper edge of the ring",
    "Sugar traveling to the lower fruit must cross the missing band of phloem. The upper fruit can still receive sugar, and sugar can reach the cut from above. Water can cross the ring in the intact xylem, so a destination above the wound remains accessible from the roots.",
  ], [
    "If the ring is moved below both fruits but above the roots, which sink still loses its direct sugar supply from the leaf?", "The roots", "The lower fruit", "Both fruits now share an uninterrupted phloem path with the leaf. Sugar destined for the roots still encounters the gap.",
  ], [
    "A tracer reaches its destination only if a continuous path remains in the tissue carrying it. A wound can interrupt one transport route while sparing an adjacent one.",
    "Draw the ring between the two fruits. For each tracer, ask whether its path crosses the ring and whether that tissue was removed.",
  ], [
    "The leaf and upper fruit remain connected by phloem entirely above the ring.", "The path to the leaf crosses the wound in xylem, which remains intact.", "The upper fruit is above the ring, but its water supply can cross in the surviving wood.", "The downward phloem path is intact as far as the upper edge, where sugar can accumulate.",
  ]],
  'original-i-Q23': ['Plant physiology', [
    "A pollen donor produces two types of haploid pollen in equal numbers. A flower rejects a grain if its S allele matches either of the flower’s two S alleles. An S₁S₂ flower accepts half the pollen, and an S₃S₄ flower independently accepts half from the same donor. Which donor genotype is **NOT** consistent with both results?",
    "S₃S₄", "S₁S₃", "S₂S₄", "S₁S₄", "S₂S₃",
    "Half acceptance means exactly one of the donor’s alleles matches the recipient. Both observations can hold only if one allele comes from the pair S₁, S₂ and the other from S₃, S₄. An S₃S₄ donor would give complete acceptance on the first flower and complete rejection on the second.",
  ], [
    "A third flower, S₁S₃, rejects every grain from this donor. Which donor remains possible?", "S₁S₃", "S₁S₄", "Complete rejection requires both donor alleles to match the third flower. S₄ pollen would escape rejection there.",
  ], [
    "In gametophytic self-incompatibility, each pollen grain expresses its own haploid allele. Two grains from one donor can therefore have different fates on the same flower.",
    "Mark which donor allele would be rejected by the first flower. Check whether the second flower rejects exactly the other allele.",
  ], [
    "S₁ fails on the first flower and S₃ fails on the second, leaving half accepted on each.", "The first flower accepts S₄ alone and the second accepts S₂ alone.", "S₄ passes the first test, while S₁ passes the second. Each pollen type accounts for half the donor’s output.", "S₂ matches only the first flower and S₃ only the second, giving one rejected type in each trial.",
  ]],
  'original-b-Q11': ['Cell biology', [
    "An enzyme follows Michaelis–Menten kinetics. At 2 mM substrate its initial rate is 40% of its maximum. Enzyme concentration and all other conditions stay fixed. Which additional pair of substrate concentration and initial rate is **NOT** consistent with the same curve?",
    "6 mM and 75% of maximum", "1 mM and 25% of maximum", "3 mM and 50% of maximum", "4.5 mM and 60% of maximum", "27 mM and 90% of maximum",
    "The fractional rate is S/(Kₘ + S). Substituting 0.40 = 2/(Kₘ + 2) gives Kₘ = 3 mM. At 6 mM the enzyme therefore runs at 6/9, about 67% of maximum. Reaching 75% would require three times Kₘ, or 9 mM.",
  ], [
    "A competitive inhibitor doubles the apparent Kₘ without changing the maximum. At 6 mM substrate, what fraction of maximum is now reached?", "One half", "Two thirds", "The new apparent Kₘ is 6 mM. At that concentration the rate is half the unchanged maximum.",
  ], [
    "The Michaelis constant Kₘ is the substrate concentration at half the maximum initial rate. One value of Kₘ must explain every point under fixed conditions.",
    "First recover the half-maximal concentration from the 40% observation. Test each proposed rate with that same constant.",
  ], [
    "At 1 mM, the fraction is 1/(3 + 1) = 1/4, matching 25%.", "At 3 mM the substrate concentration equals Kₘ, which gives exactly 50%.", "At 4.5 mM, the predicted fraction is 4.5/7.5 = 0.60.", "At nine times Kₘ, the predicted fraction is 9/(1 + 9) = 0.90.",
  ]],
  'original-c-Q17': ['Cell biology', [
    "In a mammalian cell, one unattached kinetochore keeps the spindle checkpoint active. Securin binds and inhibits separase, the enzyme that cuts centromeric cohesin. All other chromosomes have attached correctly. Which observation would **NOT** fit a normal checkpoint arrest while that last kinetochore remains unattached?",
    "Sisters of the attached chromosomes separate and move to opposite poles", "Securin persists throughout the cell", "Separase remains inhibited on the attached chromosomes", "Spindle fibers pull on attached sisters that remain linked", "Both DNA copies of the unattached chromosome remain in the cell",
    "A single unattached kinetochore can delay securin destruction throughout the cell. Separase stays inhibited, so centromeric cohesin resists spindle tension even on correctly attached chromosomes. Their sisters can experience opposing pulls, but separation and movement to opposite poles would signal that the arrest had failed.",
  ], [
    "The last attachment is corrected, but securin can no longer be degraded. Should centromeric cohesin be cut on schedule?", "No", "Yes", "The attachment problem is gone, but persistent securin still inhibits the enzyme needed to release the sisters.",
  ], [
    "The spindle checkpoint coordinates the start of anaphase across the cell. An attachment problem on one chromosome delays the release of sister chromatids elsewhere.",
    "Follow the effect of persistent securin on separase. Then distinguish pulling on a linked pair from moving two separated chromosomes.",
  ], [
    "The active checkpoint delays the destruction of securin even where spindle attachments are complete.", "A correct local attachment cannot overcome the cell-wide inhibition of separase by securin.", "Attached microtubules can develop tension while the intact cohesin links prevent separation.", "The chromosome already replicated during S phase. Waiting for attachment neither destroys a copy nor reverses replication.",
  ]],
  'original-c-Q22': ['Cell biology', [
    "Translation begins at the first codon of 5′-AUG UGG UGA GCU UAA-3′ and follows the standard genetic code without readthrough. Each change below is made separately. Which change would **NOT** leave the third codon as the site where a release factor terminates translation?",
    "Change the second codon from UGG to UAG", "Change the second codon from UGG to UGU", "Change the third codon from UGA to UAA", "Change the fourth codon from GCU to UAG", "Change the fifth codon from UAA to UGG",
    "A release factor acts at the first in-frame stop encountered by the ribosome. Changing the second codon to UAG creates an earlier stop, so the ribosome releases a single methionine before it reaches UGA. Changes downstream of the original stop cannot affect where this ribosome terminates.",
  ], [
    "If only the third codon changes from UGA to UGG, how many amino acids are released at the next stop?", "Four", "Three", "The ribosome now translates AUG, UGG, UGG and GCU before it reaches the fifth codon, UAA.",
  ], [
    "In the standard code, UAA, UAG and UGA direct termination. A release factor promotes cleavage of the bond joining the completed peptide to its transfer RNA.",
    "Read the triplets from the start in each separate version. Stop as soon as you encounter the first termination signal.",
  ], [
    "UGU specifies cysteine, so the second residue changes but the ribosome still stops at codon three.", "UAA and UGA are both termination signals. Their position in the reading frame is unchanged.", "The new fourth-codon stop is downstream of the third-codon UGA, where release already occurs.", "Removing the fifth-codon stop has no effect because the ribosome encounters the third-codon stop first.",
  ]],
  'original-d-Q08': ['Cell biology', [
    "A diploid animal cell has six chromosomes and 8 picograms of nuclear DNA in G₁. It completes a normal mitotic cycle. Count linked sister chromatids as one chromosome until they separate. Ignore organelle DNA. Which entry could **NOT** appear in a record of chromosome number and DNA mass?",
    "At metaphase, 12 chromosomes and 16 picograms in the whole cell", "At the end of S phase, 6 chromosomes and 16 picograms in the whole cell", "At prophase, 6 chromosomes and 16 picograms in the whole cell", "At late anaphase, 12 chromosomes and 16 picograms in the whole cell", "After cytokinesis, 6 chromosomes and 8 picograms in each daughter",
    "Replication doubles DNA mass from 8 to 16 picograms, but the six sister pairs remain linked through metaphase. The whole cell first contains 12 separately counted chromosomes when those pairs separate at anaphase. Division then distributes half the DNA mass and six chromosomes to each daughter.",
  ], [
    "If nuclear division finishes but cytokinesis fails, how much nuclear DNA is present across the whole cell before another S phase?", "16 picograms", "8 picograms", "The cell retains both daughter nuclei, each containing 8 picograms.",
  ], [
    "DNA mass tracks replication and partitioning. Chromosome count changes when linked sister centromeres become independently moving units.",
    "Mark three separate events on a timeline. DNA is copied, sisters separate and finally the cell divides. Update only the quantity affected at each event.",
  ], [
    "By the end of S phase all 16 picograms are present, but the six pairs have yet to separate.", "Prophase condenses the duplicated chromosomes without changing either their count or their DNA mass.", "In anaphase all 12 chromosomes have separated, and the undivided cell still holds both sets of DNA.", "Each daughter receives one member of each of the six former sister pairs and half the replicated DNA mass.",
  ]],
  'original-f-Q09': ['Cell biology', [
    "A strand has the sequence 5′-A-C-G-U-A-U-3′. Only the G contains deoxyribose. The other five sugars are ribose. In alkaline solution a sugar’s 2′ oxygen can attack the phosphate linking that sugar to the next nucleotide toward the 3′ end. Which bond between neighbors could **NOT** be cleaved by this particular route?",
    "G–U", "A–C", "C–G", "U–A", "A–U",
    "The attacking group belongs to the sugar on the 5′ side of each linkage. Deoxyribose at G lacks the 2′ hydroxyl needed to attack the G–U phosphate. The C–G linkage is still vulnerable because the attacking oxygen there belongs to the ribose at C.",
  ], [
    "If G contains ribose and only C contains deoxyribose, which linkage loses this route to cleavage?", "C–G", "A–C", "The missing 2′ oxygen would now be on C, immediately before the C–G phosphate in the 5′ to 3′ direction.",
  ], [
    "Under alkaline conditions a ribose 2′ hydroxyl can lose a proton. Its oxygen can then attack the adjacent phosphate within the same strand.",
    "Place an arrow from each ribose to the phosphate on its 3′ side. Look for the phosphate left without an arrow.",
  ], [
    "The first A has a ribose whose 2′ oxygen can attack the phosphate leading to C.", "The attacking oxygen comes from C, so the lack of a 2′ hydroxyl on the following G does not protect this linkage.", "The first U supplies its own 2′ oxygen for attacking the phosphate before the following A.", "The second A carries a ribose whose 2′ oxygen can attack the phosphate before the terminal U.",
  ]],
  'original-o-Q40': ['Cell biology', [
    "A diploid cell carries AB/ab on one chromosome pair and C/c on another. A lies beside the centromere. One crossover between A and B involves two nonsister chromatids. No other exchange occurs, and both meiotic divisions are normal. Which two gametes could **NOT** come from the same cell formed at the end of meiosis I?",
    "ABC and aBC", "ABC and AbC", "ABc and Abc", "aBC and abC", "aBc and abc",
    "The crossover exchanges the distal B and b segments, leaving each sister pair identical at the centromere marker A or a. After meiosis I, a cell contains one such pair and either duplicated C or duplicated c. Its two gametes can differ at B but must match at A and C.",
  ], [
    "If no crossover occurred on either pair, could ABC and AbC come from the same meiosis I daughter?", "No", "Yes", "Without exchange the sisters carrying A would both retain B. An Ab chromosome could not form.",
  ], [
    "Meiosis I separates homologous chromosomes. A crossover can make the two sisters of one homolog differ at a marker beyond the exchange point.",
    "Draw the two chromatids that retain the A centromere and then the two retaining a. Attach one intact C or c pair to each possible daughter.",
  ], [
    "Both gametes keep A and C. The B and b endings can come from sisters separated in meiosis II.", "The A-bearing pair can travel with c at meiosis I, then supply AB and Ab to separate gametes.", "The a-bearing pair can travel with C. Its recombinant aB and parental ab chromatids then separate.", "Both gametes keep a and c while differing only at the distal marker affected by crossing over.",
  ]],
  'original-f-Q33': ['Behavior', [
    "In five frog populations, females choose between equally available long and short calls. A separate study measures survival of long and short callers over one season. Treat the differences as reproducible. In which population do female choice and survival **NOT** favor opposite call durations?\n\n| Population | Females choosing long calls | Long callers surviving | Short callers surviving |\n|---|---|---|---|\n| I | 70% | 40% | 60% |\n| II | 35% | 65% | 55% |\n| III | 60% | 75% | 65% |\n| IV | 45% | 70% | 50% |\n| V | 80% | 60% | 75% |",
    "III", "I", "II", "IV", "V",
    "Equal availability makes 50% the dividing line for female preference. In III, 60% of females choose long calls, and long callers also survive more often, 75% versus 65%. The two advantages point in the same direction. Elsewhere, the preferred call belongs to the group with lower survival.",
  ], [
    "In III, suppose short-caller survival rises to 85% while the other values stay fixed. Which duration would survival now favor?", "Short calls", "Long calls", "Short callers now survive at 85% versus 75% for long callers, even though females still prefer long calls.",
  ], [
    "Mate choice and survival can favor different versions of the same display. Their directions can be compared without calculating the total number of offspring.",
    "First mark the preferred duration using the share of females choosing long calls. Then compare the two survival percentages within the same population.",
  ], [
    "Long calls attract 70% of females, while short callers survive more often, 60% versus 40%.", "Only 35% choose long calls, so females prefer short calls. Survival favors long callers by 10 percentage points.", "Short calls attract 55% of females, but long callers have a 70% to 50% survival advantage.", "Long calls win 80% of choices, while short callers survive at 75% versus 60% for long callers.",
  ]],
  'original-j-Q31': ['Behavior', [
    "A spider’s courtship display sends vibrations through a web. Females are randomly assigned to playbacks that vary in pulse spacing and amplitude. All other cues are identical, and the differences are reproducible. Which comparison does **NOT** isolate an effect of pulse spacing on female receptivity?\n\n| Playback | Spacing (ms) | Amplitude | Females receptive |\n|---|---|---|---|\n| P | 50 | Low | 20% |\n| Q | 100 | Low | 65% |\n| R | 150 | Low | 35% |\n| S | 50 | High | 30% |\n| T | 100 | High | 80% |",
    "P and T", "P and Q", "Q and R", "P and R", "S and T",
    "P and T differ in pulse spacing, 50 versus 100 ms, and amplitude, low versus high. Their difference of 60 percentage points in receptivity could include effects of either variable. P and Q isolate the same spacing change at low amplitude, where receptivity rises by 45 percentage points.",
  ], [
    "To test amplitude while holding spacing at 100 ms, which pair should be compared?", "Q and T", "P and S", "Q and T both use 100 ms spacing and differ in amplitude. P and S test amplitude at 50 ms instead.",
  ], [
    "A playback experiment can separate the receiver’s response to one feature of a display from its response to other features that often vary with it.",
    "Check the amplitude column before looking at receptivity. A clean comparison changes pulse spacing while keeping amplitude fixed.",
  ], [
    "At low amplitude, changing 50 to 100 ms raises receptivity from 20% to 65%.", "Both playbacks use low amplitude. Moving from 100 to 150 ms reduces receptivity from 65% to 35%.", "These low-amplitude playbacks differ by 100 ms in spacing and by 15 percentage points in response.", "At high amplitude, changing 50 to 100 ms raises receptivity from 30% to 80%.",
  ]],
}
