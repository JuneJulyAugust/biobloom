import type { Replacement } from './profile-types'

export const evolutionContrasts: Record<string, Replacement> = {
  'original-a-Q31': ['Genetics & evolution', [
    "A plant breeder crosses AB/ab to ab/ab and records the offspring below. Survival is equal across genotypes. The breeder then keeps only offspring that received A. Which statement is **NOT** correct?\n\n| Offspring | AaBb | Aabb | aaBb | aabb |\n|---|---|---|---|---|\n| Count | 180 | 20 | 20 | 180 |",
    "Of the retained plants, 5% received a recombinant gamete", "The original sample contains 40 recombinant offspring", "The breeder keeps half the original offspring", "Of the retained plants, 90% also received B", "The retained set contains only one of the two recombinant classes",
    "The tester supplies ab, so Aabb and aaBb identify recombinant gametes from the heterozygote. Keeping only A carriers leaves 180 AaBb and 20 Aabb. The 20 retained recombinants are 5% of the full 400 but 10% of the 200 plants actually retained.",
  ], [
    "Suppose the breeder instead keeps only plants that received exactly one dominant allele. What share of those plants received recombinant gametes?", "All", "Half", "The only qualifying gametes are Ab and aB. Both differ from the parental arrangements AB and ab.",
  ], [
    "A recessive tester reveals the other parent’s gamete in each offspring. Filtering the offspring can change both the number of recombinants and the size of the group being counted.",
    "Label the four columns by the gametes from AB/ab. Cross out every column lacking A before calculating any fraction of the retained plants.",
  ], [
    "The 20 Aabb and 20 aaBb offspring both count before selection, giving 40 in all.",
    "The two classes carrying A contain 180 + 20 = 200 of the original 400 plants.",
    "Among the 200 A carriers, the 180 AaBb plants also carry B, giving 180/200 = 90%.",
    "Ab supplies A and survives the filter. The reciprocal recombinant aB supplies only a at the first locus.",
  ]],
  'original-a-Q47': ['Ecology', [
    "In a lake, pike eat minnows, minnows eat large zooplankton and these zooplankton graze on algae. The model predicts that adding pike will reduce algae through this chain alone. Which intervention would **NOT** interrupt that route from pike to algae? Assume all other feeding links remain unchanged.",
    "Keep mineral nutrient concentrations at their original levels", "Keep minnows at their original density by replacing losses", "Use a partition to keep all minnows out of reach of pike", "Maintain zooplankton at their original density by removing any excess", "Shield algae from all grazing by large zooplankton",
    "More pike means fewer minnows, allowing more zooplankton to survive and consume algae. Holding minerals constant still lets that change in grazing reduce algal abundance. Each other intervention prevents a required change in consumer density or removes a feeding link.",
  ], [
    "In a second lake, pike eat the grazing zooplankton directly and minnows are absent. How should adding pike affect algae through this route?", "Algae increase", "Algae decrease", "Pike now suppress grazers directly. With fewer grazers, more algae survive.",
  ], [
    "A trophic cascade occurs when a change at one feeding level affects another level through intermediate consumers. Each feeding link here gives the next population a response in the opposite direction.",
    "Start with an increase in pike. Write the expected direction of change beside each remaining group, then ask which intervention leaves all three changes possible.",
  ], [
    "Replacing consumed minnows prevents the drop in minnow density that would otherwise spare zooplankton.",
    "If pike cannot reach minnows, they cannot reduce minnow numbers through predation.",
    "Removing extra grazers prevents the predicted increase in grazing pressure after minnow numbers fall.",
    "More zooplankton cannot remove additional algae if those grazers cannot feed on them.",
  ]],
  'original-b-Q04': ['Behavior', [
    "Birds either search for food or follow a partner. A random partner is a searcher with probability p. The table gives the focal bird’s food gain per encounter. The tactic with higher mean gain becomes more common, and equal gains leave frequencies unchanged. Which prediction does **NOT** follow?\n\n| Focal tactic | Partner searches | Partner follows |\n|---|---|---|\n| Search | 1 | 4 |\n| Follow | 7 | 1 |",
    "At 40% searchers, searching becomes more common", "At 10% searchers, following becomes less common", "At 25% searchers, searching becomes more common", "At one third searchers, neither tactic gains ground", "At 50% searchers, following becomes more common",
    "Searching earns p + 4(1 − p) = 4 − 3p. Following earns 7p + 1 − p = 1 + 6p. These gains meet at p = 1/3. At 40% searchers, following earns 3.4 units against 2.8 for searching, so searching should decline.",
  ], [
    "A change in food supply lowers the gain from following a searcher from 7 to 4. At 40% searchers, which tactic now earns more?", "Searching", "Following", "Searching still earns 2.8. Following now earns 0.4 × 4 + 0.6 × 1 = 2.2.",
  ], [
    "When rewards depend on a partner’s behavior, a tactic’s mean payoff depends on how often each partner type occurs. Both focal tactics encounter the same mix of partners here.",
    "Weight each row by p for the first column and by 1 − p for the second. Find where the rows give equal means before checking which side favors each tactic.",
  ], [
    "At p = 0.10, searching pays 3.7 and following pays 1.6, so followers lose ground.",
    "At p = 0.25, searching pays 3.25 versus 2.5 for following, favoring searchers.",
    "At p = 1/3, both rows give a mean gain of 3, leaving the frequencies unchanged.",
    "With equal partner frequencies the row averages are 2.5 for searching and 4 for following.",
  ]],
  'original-c-Q43': ['Genetics & evolution', [
    "A plant population flowers at a mean age of 60 days. Parents selected for early flowering average 52 days. Next year their offspring average 55 days, while offspring of randomly chosen parents average 57 days. Assume the year affects both offspring groups equally. Which calculation is **NOT** consistent with the breeder’s equation after accounting for the year effect?",
    "Realized narrow-sense heritability is 5/8", "The selection differential is −8 days", "The control estimates a year effect of −3 days", "The response to selection is −2 days", "With the same heritability, selecting parents 4 days earlier predicts flowering 1 day earlier than controls",
    "The parents flowered 8 days earlier than their original population. Even the control offspring flowered 3 days earlier the next year. Only the 55 − 57 = −2 day difference between offspring groups measures the selection response. Dividing −2 by −8 gives 1/4. Using 5/8 attributes the year effect to inheritance.",
  ], [
    "If the control offspring had averaged 59 days and the selected offspring still averaged 55 days, what would the realized heritability be?", "1/2", "1/4", "The corrected response would be 55 − 59 = −4 days. The parental differential stays at −8 days, so the ratio becomes 1/2.",
  ], [
    "The breeder’s equation predicts the response to selection by multiplying narrow-sense heritability by the difference between selected parents and their population. A contemporary control estimates how much the next generation would change without selection.",
    "Compare parents with plants grown in their year and offspring with plants grown in theirs. Keep the signs of both differences.",
  ], [
    "The selected parents average 52 days compared with 60 for their generation, giving 52 − 60 = −8.",
    "Without selection the next generation shifts from 60 to 57 days, a change of −3 days under the shared year effect.",
    "The two offspring groups share a year. Their difference of 55 − 57 = −2 days removes that common shift.",
    "A differential of −4 days multiplied by 1/4 gives a response of −1 day relative to unselected offspring.",
  ]],
  'original-d-Q43': ['Genetics & evolution', [
    "Two enzymes perform different reactions in distantly related plants. A student argues that the proteins descended from the same ancestral protein. Which observation would **NOT** help distinguish shared ancestry from independent adaptation to the same positively charged metal ion?",
    "Both enzymes use negatively charged side chains to bind the metal", "The sequences align closely across hundreds of residues outside the metal pocket", "Both proteins carry the same rare insertion at a corresponding site far from the metal", "The genes share several intron positions and phases in aligned coding regions", "The proteins share an unusual arrangement of several domains unrelated to metal binding",
    "A positively charged metal can favor negatively charged binding groups in unrelated proteins. Both proposed histories therefore predict similar chemistry at the pocket. Matching insertions, intron boundaries or extensive sequence details away from the pocket would be harder to explain by selection for metal binding alone.",
  ], [
    "Two further proteins match across a long domain but bind different metals. Does the difference in metals rule out ancestry shared by those domains?", "No", "Yes", "Changes at a few binding positions can alter metal preference while the rest of an inherited domain remains recognizable.",
  ], [
    "Convergent evolution can produce similar solutions to the same chemical problem. Inherited features can persist even at sites that play no role in the present binding reaction.",
    "Imagine two unrelated proteins independently acquiring the ability to hold the same metal ion. Which similarity could the ion’s charge itself favor?",
  ], [
    "Binding one metal provides little reason for hundreds of residues elsewhere in both sequences to match in order.",
    "An insertion at the same distant position can be inherited from one ancestor. The cofactor does not require that particular insertion.",
    "Shared intron positions and phases mean that several introns interrupt corresponding codons at the same offsets, details outside the metal-binding chemistry.",
    "An unusual domain order can survive from an ancestral protein even when the reactions change. Metal binding alone need not impose that order.",
  ]],
  'original-h-Q46': ['Ecology', [
    "In an open-water food web, algae are the sole food of grazers. Both groups maintain steady biomass. The table reports carbon per square meter. Which interpretation is **NOT** consistent with these data?\n\n| Group | Standing biomass (g) | Annual production (g per year) |\n|---|---|---|\n| Algae | 5 | 100 |\n| Grazers | 10 | 20 |",
    "Grazers replace their standing biomass faster than algae do", "Grazer biomass is twice algal biomass at a typical instant", "Algae produce five times as much new biomass per year as grazers", "Grazers produce the equivalent of their standing biomass in half a year at their average rate", "The biomass pyramid is inverted while the production pyramid is upright",
    "Divide annual production by the stock present. Algae produce 100/5 = 20 times their standing biomass per year, while grazers produce 20/10 = 2 times theirs. The smaller algal stock turns over ten times as fast. Rapid replacement lets it supply the larger standing stock of grazers.",
  ], [
    "If algal standing biomass doubles and annual production stays at 100 g per square meter, what happens to algal turnover rate?", "It halves", "It doubles", "The same production now replaces 10 g of standing stock ten times a year instead of replacing 5 g twenty times.",
  ], [
    "Standing biomass counts material present at a given time. Production counts new material made during an interval, including material consumed or lost before the next census.",
    "Use each group’s own standing stock as the denominator. Then compare the number of stock equivalents produced per year.",
  ], [
    "The standing stocks are 10 g of grazer carbon and 5 g of algal carbon per square meter, a ratio of two.",
    "Annual production compares 100 g with 20 g per square meter over the same year, a ratio of five.",
    "At 20 g per square meter per year, producing the equivalent of the 10 g grazer stock takes 10/20 of a year.",
    "Consumers exceed producers in the standing stock column, while producers exceed consumers in the annual production column.",
  ]],
  'original-j-Q50': ['Systematics', [
    "A museum displays intact adult arthropods. Each card lists two features of the specimen. Which card is **NOT** anatomically consistent with the named animal?",
    "Horseshoe crab — two pairs of antennae and book gills", "Crayfish — two pairs of antennae and gills", "Spider — no antennae and four pairs of walking legs", "Grasshopper — one pair of antennae and three pairs of thoracic legs", "Centipede — one pair of antennae and one pair of legs per leg-bearing trunk segment",
    "Book gills fit a horseshoe crab, but the listed two pairs of antennae do not. Horseshoe crabs belong to the chelicerates, which lack antennae. Crayfish belong to a different arthropod lineage, the crustaceans, where two pairs of antennae are typical. The common name conceals this distinction.",
  ], [
    "Another intact specimen has gills and two pairs of antennae. Which animal is the closer match?", "A shrimp", "A horseshoe crab", "Both can breathe with gills, but the second pair of antennae points to a crustacean such as a shrimp.",
  ], [
    "Antennae are paired sensory appendages on the head. Counting them can separate major arthropod groups even when the animals live in similar habitats and use similar respiratory organs.",
    "Check the two features on each card separately. Start with antennae, since several groups of aquatic arthropods can have gills.",
  ], [
    "Crayfish carry a shorter pair of antennules and a longer pair of antennae, and their gills exchange gases with water.",
    "Spiders lack antennae. Four pairs of walking legs distinguish them from the six-legged insects.",
    "A grasshopper has the insect arrangement of one antennal pair and one leg pair on each of three thoracic segments.",
    "Centipedes carry one antennal pair on the head and a single leg pair on each leg-bearing trunk segment.",
  ]],
  'original-l-Q34': ['Genetics & evolution', [
    "A plant with genotype AaBbCc is crossed to aabbCc. The loci assort independently, dominance is complete at each locus and all genotypes survive equally. Which prediction for the offspring is **NOT** correct?",
    "Exactly two dominant traits appear in 3/8 of the offspring", "All three recessive traits appear in 1/16 of the offspring", "The dominant C trait appears alone in 3/16 of the offspring", "Both the A and B traits are dominant in 1/4 of the offspring", "Among offspring showing the dominant A trait, 3/4 also show the dominant C trait",
    "The probabilities of a dominant phenotype are 1/2 at A, 1/2 at B and 3/4 at C. Exactly two dominant traits can be A and C alone, B and C alone, or A and B alone. These contribute 3/16, 3/16 and 1/16. The proposed 3/8 omits the last class.",
  ], [
    "Change the second parent to aabbcc. What fraction now shows exactly two dominant traits?", "3/8", "1/8", "Each trait now has a one-half chance of being dominant. Three of eight equally likely combinations have exactly two dominant traits.",
  ], [
    "Independent assortment lets you multiply the probabilities of a specific combination of traits. An event such as exactly two dominant traits includes several different combinations, each with its own probability.",
    "Write one row for each possible recessive trait in an offspring with exactly two dominant traits. Notice which cross involves two heterozygotes.",
  ], [
    "The probabilities of aa, bb and cc are 1/2, 1/2 and 1/4. Their product is 1/16.",
    "For C alone, both aa and bb must occur along with a dominant C phenotype, giving (1/2)(1/2)(3/4) = 3/16.",
    "The first parent transmits both A and B with probability 1/4. No condition on C is imposed here.",
    "Selecting offspring for A leaves the independent Cc × Cc cross unchanged, so three quarters still show the dominant C trait.",
  ]],
  'original-l-Q45': ['Ecology', [
    "A quadrat contains four plants of species A, three of B and one of C. An ecologist selects two different plants in sequence, each time choosing uniformly among those remaining. Which statement is **NOT** correct?",
    "The chance that the plants belong to the same species is 13/32", "The chance of A first and B second is 3/14", "The chance of one A and one B in either order is 3/7", "The chance that the sample includes C is 1/4", "If the first plant is B, the chance that the second is C is 1/7",
    "There are 8 × 7 = 56 ordered pairs of distinct plants. Species A supplies 4 × 3 matching pairs and B supplies 3 × 2. The single C cannot pair with itself. The match probability is 18/56 = 9/28. The proposed 13/32 would allow drawing the same plant twice.",
  ], [
    "If the first plant is returned before the second draw, what is the probability of drawing C twice?", "1/64", "Zero", "Returning the plant makes the lone C available again. Each draw has probability 1/8 of C, giving (1/8)² = 1/64.",
  ], [
    "Sampling without replacement changes the available counts after the first draw. Two different individuals can belong to the same species only if that species has at least two members.",
    "Count possible ordered pairs by choosing a first plant and then a second. For each species, subtract the chosen individual before counting matches.",
  ], [
    "Four choices for A followed by three choices for B give 12 of the 56 ordered pairs, or 3/14.",
    "Each order contributes 12 pairs, so the probability is 24/56 = 3/7.",
    "The only C can be first with seven possible partners or second with seven possible partners, giving 14/56 = 1/4.",
    "Removing one B leaves seven plants, exactly one of which belongs to C.",
  ]],
}
