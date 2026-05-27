import os
import json
from pathlib import Path

BASE_DIR = Path("/Users/fang/projects/biobloom/wiki/campbell-12e/ch31-fungi")
CONCEPTS_DIR = BASE_DIR / "concepts"
FIGURES_DIR = BASE_DIR / "figures"

os.makedirs(CONCEPTS_DIR, exist_ok=True)
os.makedirs(FIGURES_DIR, exist_ok=True)

def dump_yaml(data):
    lines = []
    for k, v in data.items():
        if isinstance(v, list):
            lines.append(f"{k}:")
            for item in v:
                lines.append(f"  - \"{item}\"")
        else:
            lines.append(f"{k}: \"{v}\"")
    return "\n".join(lines) + "\n"

def write_md(path, frontmatter, body):
    with open(path, "w") as f:
        f.write("---\n")
        f.write(dump_yaml(frontmatter))
        f.write("---\n\n")
        f.write(body)

# --- Concept 1 ---
frontmatter_1 = {
    "id": "concept_31.1_fungi_nutrition_structure",
    "type": "concept",
    "title": "Fungi Nutrition and Structure",
    "chapter": "31",
    "learning_objectives": [
        "Explain how fungi acquire nutrients through absorption",
        "Describe the basic body plan of fungi, including mycelia and hyphae",
        "Contrast septate and coenocytic hyphae",
        "Explain the function of specialized hyphae like arbuscules"
    ],
    "usabo_relevance": "high",
    "related": ["concept_31.4_fungal_lineages"],
    "source_anchors": ["[book_page 655]", "[book_page 656]", "[book_page 657]"]
}
body_1 = """## Core Idea
Fungi are heterotrophs that feed by absorption. Instead of ingesting their food, they secrete hydrolytic enzymes into their surroundings to break down complex molecules into smaller organic compounds, which they then absorb. Their body structure—typically a vast network of filamentous hyphae forming a mycelium—maximizes the surface-area-to-volume ratio to make this mode of nutrition highly efficient.

## Why It Matters
Fungi possess specialized enzymes capable of digesting tough structural compounds like cellulose and lignin. This makes them indispensable decomposers, driving the carbon and nutrient cycles in ecosystems. Their structural adaptations also enable mutualistic symbioses (e.g., mycorrhizae) that are critical to plant survival.

## Prerequisites
- Basic understanding of heterotrophy and cellular digestion.
- Familiarity with the concepts of surface area-to-volume ratio and osmotic pressure.

## Structure & Function
- **Hyphae and Mycelium:** The basic structural unit of a multicellular fungus is the **hypha** (plural, hyphae), a network of tiny filaments. A network of branched hyphae forms the **mycelium**, which infiltrates the material on which the fungus feeds (ch31, book_page 655).
- **Chitin Cell Walls:** Unlike plant cell walls (cellulose), fungal cell walls are strengthened by **chitin**, a strong but flexible nitrogen-containing polysaccharide (also found in arthropod exoskeletons).
- **Septate vs. Coenocytic Hyphae:**
  - **Septate hyphae:** Divided into cells by cross-walls called **septa**, which have pores large enough to allow ribosomes, mitochondria, and even nuclei to flow from cell to cell (ch31, book_page 656).
  - **Coenocytic hyphae:** Lack septa, consisting of a continuous cytoplasmic mass with hundreds or thousands of nuclei. This condition results from repeated nuclear division without cytokinesis.
- **Specialized Hyphae:** Some fungi have modified hyphae for extracting or exchanging nutrients with hosts. **Haustoria** are specialized hyphae that enable fungi to extract nutrients from plants. Mutualistic mycorrhizal fungi use specialized branching hyphae called **arbuscules** to exchange nutrients with their plant hosts (ch31, book_page 656).

## Must-Know Facts
- Fungi do not contain chloroplasts and cannot perform photosynthesis.
- Mycorrhizae exist in two main types: **Ectomycorrhizal fungi** (form sheaths of hyphae over a root) and **Arbuscular mycorrhizal fungi** (extend arbuscules through the root cell wall and into tubes formed by invagination of the root cell plasma membrane) (ch31, book_page 656).
- Yeasts are an exception to the typical fungal body plan: they are single-celled and typically inhabit liquid or moist environments like plant sap or animal tissues.

## Common Misconceptions
- **Misconception:** Fungi digest food internally like animals.
  - **Correction:** Fungi secrete enzymes externally and absorb the digested nutrients.
- **Misconception:** Arbuscular mycorrhizae penetrate the plant cell's plasma membrane.
  - **Correction:** They penetrate the plant cell *wall* but only push into (invaginate) the plant cell *plasma membrane*, without breaching the cytoplasm.
- **Misconception:** Fungal cell walls are made of cellulose.
  - **Correction:** Fungal cell walls are composed of chitin.

## Diagnostic Distractors
- Distractor: "Fungi engulf their food via phagocytosis." (Fungi have rigid chitin walls and absorb dissolved nutrients).
- Distractor: "Coenocytic fungi are multicellular organisms with distinct uninucleate cells." (They are a continuous multinucleate mass).

## Key Figures
- **Figure 31.2:** Mycelia have a huge surface area (ch31, book_page 655).
- **Figure 31.3:** Septate vs. Coenocytic hyphae (ch31, book_page 656).
- **Figure 31.4:** Ectomycorrhizae vs. Arbuscular mycorrhizae (ch31, book_page 656).

## Source Anchors
- (ch31, book_page 655): Basic nutritional mode and body structure.
- (ch31, book_page 656): Hyphal structures, septa, and specialized haustoria/arbuscules.

## USABO Angles
- Expect to identify septate vs. coenocytic hyphae in microscopic images.
- Questions often test the composition of fungal cell walls (chitin) vs. plants (cellulose) vs. bacteria (peptidoglycan).
- Distinguishing ectomycorrhizae (mostly Basidiomycetes/Ascomycetes, sheath outside) from arbuscular mycorrhizae (Glomeromycetes, penetrating the wall but not the membrane).

## Related
- `concept_31.2_fungi_reproduction`
- `concept_31.4_fungal_lineages`
"""
write_md(CONCEPTS_DIR / "concept_31.1_fungi_nutrition_structure.md", frontmatter_1, body_1)

# --- Concept 2 ---
frontmatter_2 = {
    "id": "concept_31.2_fungi_reproduction",
    "type": "process",
    "title": "Fungal Reproduction and Life Cycles",
    "chapter": "31",
    "learning_objectives": [
        "Detail the sexual life cycle of fungi including plasmogamy and karyogamy",
        "Describe the heterokaryotic and dikaryotic stages",
        "Explain how fungi reproduce asexually"
    ],
    "usabo_relevance": "high",
    "related": ["concept_31.1_fungi_nutrition_structure", "concept_31.4_fungal_lineages"],
    "source_anchors": ["[book_page 657]", "[book_page 658]", "[book_page 659]"]
}
body_2 = """## Core Idea
Fungi produce immense numbers of spores through both sexual and asexual life cycles to disperse and colonize new environments. The sexual cycle is uniquely characterized by the separation of cytoplasmic fusion (plasmogamy) and nuclear fusion (karyogamy), often resulting in a prolonged heterokaryotic or dikaryotic stage where two haploid nuclei coexist without fusing.

## Why It Matters
The separation of plasmogamy and karyogamy gives fungi the genetic advantages of diploidy (compensating for harmful mutations) while maintaining a structurally haploid state. Spore production ensures rapid, widespread dispersal.

## Prerequisites
- Meiosis and mitosis.
- Haploid vs. diploid life cycles.

## Mechanism / Process
- **Sexual Reproduction:**
  1. **Pheromone Signaling:** Hyphae from two compatible mycelia release pheromones. If they are of different mating types, the hyphae extend toward each other and fuse (ch31, book_page 658).
  2. **Plasmogamy:** The union of the cytoplasms of two parent mycelia.
  3. **Heterokaryotic Stage:** The haploid nuclei do not fuse immediately. The mycelium contains coexisting, genetically different haploid nuclei (heterokaryon). In some fungi (like Basidiomycetes and Ascomycetes), they pair off two to a cell, becoming **dikaryotic** (n + n).
  4. **Karyogamy:** The haploid nuclei finally fuse, producing diploid cells (zygotes). This is the only diploid stage in most fungi.
  5. **Meiosis:** The diploid cells rapidly undergo meiosis to produce genetically diverse haploid spores.
- **Asexual Reproduction:**
  - Many fungi reproduce asexually by growing filamentous mycelia that produce haploid spores by mitosis (informally called molds) (ch31, book_page 658).
  - Single-celled yeasts reproduce asexually by ordinary cell division or by pinching off small "bud cells" from a parent cell (ch31, book_page 659).

## Must-Know Facts
- Fungal nuclei and spores are predominantly haploid.
- The dikaryotic state (n + n) is distinct from the diploid state (2n) because the homologous chromosomes remain separated in two distinct nuclei.
- Fungi lack true male/female sexes; they use mating types controlled by specific genes (e.g., +/- or a/alpha in yeast) to prevent self-fertilization.

## Common Misconceptions
- **Misconception:** Plasmogamy and karyogamy occur simultaneously in fungi, just like in animal fertilization.
  - **Correction:** Fungi often separate plasmogamy and karyogamy by hours, days, or even centuries, remaining in a heterokaryotic state.
- **Misconception:** The dikaryotic stage is diploid.
  - **Correction:** It is *n + n*, meaning each cell has two separate haploid nuclei, not a single diploid nucleus.

## Diagnostic Distractors
- Distractor: "Meiosis occurs immediately after plasmogamy." (It occurs after karyogamy).
- Distractor: "Fungal spores are always diploid." (Spores are haploid).

## Key Figures
- **Figure 31.5:** Generalized life cycle of fungi (ch31, book_page 658).
- **Figure 31.7:** Yeast Saccharomyces cerevisiae budding (ch31, book_page 659).

## Source Anchors
- (ch31, book_page 658): Plasmogamy, karyogamy, and asexual molds.
- (ch31, book_page 659): Yeast asexual reproduction.

## USABO Angles
- Questions frequently test the sequence: Plasmogamy -> Heterokaryotic stage -> Karyogamy -> Meiosis -> Spores.
- The concept of mating types and pheromones is often tied to cell signaling questions (e.g., yeast *Schmoo* formation).
- Differentiating the life cycle lengths of the dikaryotic stage between Ascomycetes and Basidiomycetes.

## Related
- `concept_31.4_fungal_lineages`
"""
write_md(CONCEPTS_DIR / "concept_31.2_fungi_reproduction.md", frontmatter_2, body_2)

# --- Concept 3 ---
frontmatter_3 = {
    "id": "concept_31.3_fungi_evolutionary_origin",
    "type": "concept",
    "title": "Evolutionary Origin of Fungi",
    "chapter": "31",
    "learning_objectives": [
        "Identify the common ancestor of fungi",
        "Describe the opisthokont clade",
        "Explain the timeline of fungal colonization of land"
    ],
    "usabo_relevance": "medium",
    "related": ["concept_31.4_fungal_lineages"],
    "source_anchors": ["[book_page 659]", "[book_page 660]"]
}
body_3 = """## Core Idea
Fungi evolved from an aquatic, single-celled, flagellated protist. Along with animals and certain protists (nucleariids and choanoflagellates), fungi belong to the opisthokont clade. They were among the earliest colonizers of land, likely forming mutualistic relationships with early terrestrial plants.

## Why It Matters
Understanding the opisthokont clade demonstrates that fungi are more closely related to animals than to plants. Their early colonization of land was critical in modifying terrestrial environments to support plant life.

## Prerequisites
- Cladistics and phylogenetic trees.
- Protist evolution.

## Mechanism / Process
- **The Opisthokont Clade:** Fungi, animals, and their protistan relatives form the opisthokont clade. The name refers to the posterior (opistho-) location of the flagellum in these organisms (ch31, book_page 659).
- **Nucleariids:** DNA evidence indicates fungi are most closely related to unicellular protists called **nucleariids** (amoebas that feed on algae and bacteria). Animals are most closely related to a different group, the choanoflagellates. This implies multicellularity evolved independently in fungi and animals.
- **Move to Land:** Fossil evidence suggests fungi colonized land about 460 million years ago, likely before plants. Fungi formed symbiotic associations (mycorrhizae) with early rootless land plants (like *Aglaophyton*), supplying them with soil nutrients (ch31, book_page 660).

## Must-Know Facts
- Fungi and animals shared a common ancestor roughly 1 billion years ago.
- The oldest undisputed fungal fossils are 460 million years old.
- Early plants and fungi share *sym* genes required to form mycorrhizae, which are highly conserved across all major plant lineages (ch31, book_page 660).

## Common Misconceptions
- **Misconception:** Fungi are closely related to plants because they are sessile and grow in the ground.
  - **Correction:** Fungi are more closely related to animals (both are opisthokonts).
- **Misconception:** Multicellularity arose once in the ancestor of fungi and animals.
  - **Correction:** Multicellularity arose independently in fungi and animals from different single-celled opisthokont ancestors.

## Diagnostic Distractors
- Distractor: "Fungi evolved from early land plants." (Fungi evolved from aquatic flagellated protists, distinct from plant ancestors).
- Distractor: "Fungi and plants belong to the same supergroup." (Fungi are Unikonta/Opisthokonta, plants are Archaeplastida).

## Key Figures
- **Figure 31.8:** Phylogeny showing the opisthokont clade (ch31, book_page 659).

## Source Anchors
- (ch31, book_page 659): Origin of fungi and opisthokonts.
- (ch31, book_page 660): Colonization of land and early symbioses.

## USABO Angles
- Recognize "nucleariids" as the closest protist relative to fungi.
- Recognize that the posterior flagellum is a synapomorphy of the opisthokont clade, even though many modern fungi (except chytrids and cryptomycetes) have lost flagella.

## Related
- `concept_31.4_fungal_lineages`
"""
write_md(CONCEPTS_DIR / "concept_31.3_fungi_evolutionary_origin.md", frontmatter_3, body_3)

# --- Concept 4 ---
frontmatter_4 = {
    "id": "concept_31.4_fungal_lineages",
    "type": "concept",
    "title": "Fungal Lineages and Diversity",
    "chapter": "31",
    "learning_objectives": [
        "Compare and contrast the major fungal phyla: Cryptomycota, Microsporidia, Chytridiomycota, Zoopagomycota, Mucoromycota, Ascomycota, and Basidiomycota",
        "Identify the reproductive structures unique to each major lineage"
    ],
    "usabo_relevance": "high",
    "related": ["concept_31.2_fungi_reproduction"],
    "source_anchors": ["[book_page 660]", "[book_page 661]", "[book_page 662]", "[book_page 663]", "[book_page 665]", "[book_page 666]"]
}
body_4 = """## Core Idea
Fungi have radiated into multiple distinct lineages, each characterized by specialized morphological and reproductive features. The major groups currently recognized include basal lineages with flagellated spores, and more derived lineages that lack flagella and produce complex fruiting bodies.

## Why It Matters
Fungal diversity reflects evolutionary transitions from aquatic environments to diverse terrestrial niches. Understanding the specific diagnostic features of each phylum is critical for identifying fungal species and understanding their ecological impacts, from fatal amphibian diseases to bread molds and edible mushrooms.

## Prerequisites
- Phylogenetics and basal vs. derived traits.
- Fungal reproduction (plasmogamy, karyogamy, meiosis).

## Structure & Function
1. **Cryptomycetes (Cryptomycota) & Microsporidians (Microsporidia):**
   - Basal lineages. Cryptomycetes are widespread parasites with flagellated spores. Microsporidians are highly reduced intracellular parasites, lacking conventional mitochondria (they have mitosomes) and using a harpoon-like organelle to infect host cells (ch31, book_page 661).
2. **Chytrids (Chytridiomycota):**
   - Mostly aquatic; unique among major derived fungi in having **flagellated spores (zoospores)**. One chytrid species, *Batrachochytrium dendrobatidis*, causes a devastating disease in amphibians.
3. **Zoopagomycetes (Zoopagomycota):**
   - Parasites or commensal symbionts of animals; they produce **nonflagellated spores**. Sexual reproduction forms a **zygosporangium** (ch31, book_page 662).
4. **Mucoromycetes (Mucoromycota):**
   - Includes fast-growing molds like *Rhizopus stolonifer* (black bread mold). During sexual reproduction, they form a highly resistant **zygosporangium**. This phylum also includes the **glomeromycetes**, which form **arbuscular mycorrhizae** with plant roots (ch31, book_page 663).
5. **Ascomycetes (Ascomycota) - "Sac Fungi":**
   - The largest fungal phylum. Characterized by producing sexual spores (**ascospores**) in saclike **asci** contained within fruiting bodies called **ascocarps**. They reproduce asexually via naked spores called **conidia**, which are produced externally at the tips of specialized hyphae called conidiophores (ch31, book_page 665).
6. **Basidiomycetes (Basidiomycota) - "Club Fungi":**
   - Includes mushrooms, puffballs, and shelf fungi. Defined by a club-like structure called a **basidium**, a transient diploid stage. They have a prolonged dikaryotic mycelial stage. Sexual reproduction yields fruiting bodies called **basidiocarps** (e.g., mushrooms), which produce **basidiospores** on the gills (ch31, book_page 666).

## Must-Know Facts
- **Zygosporangium:** A sturdy, multinucleate structure formed during plasmogamy in Mucoromycetes; it is functionally different from a single-celled zygote. Karyogamy and meiosis occur inside it.
- **Conidia:** Asexual spores in Ascomycetes, not formed inside sporangia.
- **Dikaryotic Stage:** Extended in Ascomycetes and Basidiomycetes; Basidiomycetes can remain dikaryotic for years.

## Common Misconceptions
- **Misconception:** All fungi form mushrooms.
  - **Correction:** Only Basidiomycetes and some Ascomycetes form large fleshy fruiting bodies.
- **Misconception:** The mushroom is the entire organism.
  - **Correction:** The mushroom is just the transient sexual fruiting body (basidiocarp); the bulk of the organism is the underground mycelial network.

## Diagnostic Distractors
- Distractor: "Ascomycetes produce sexual spores in a basidium." (They use an ascus; Basidiomycetes use a basidium).
- Distractor: "Microsporidians have well-developed mitochondria." (They have highly reduced mitochondria called mitosomes).

## Key Figures
- **Figure 31.15:** Life cycle of Mucoromycete *Rhizopus stolonifer* (ch31, book_page 662).
- **Figure 31.18:** Life cycle of an Ascomycete (ch31, book_page 665).
- **Figure 31.20:** Life cycle of a mushroom-forming Basidiomycete (ch31, book_page 666).

## Source Anchors
- (ch31, book_page 661): Microsporidians and Chytrids.
- (ch31, book_page 663): Mucoromycetes and arbuscular mycorrhizae.
- (ch31, book_page 665): Ascomycete asci and conidia.
- (ch31, book_page 666): Basidiomycete club fungi.

## USABO Angles
- Knowing the specific spore-producing structures: Zoospores (Chytrids), Zygosporangium (Mucoromycetes), Ascospores in asci (Ascomycota), Basidiospores on basidia (Basidiomycota).
- Glomeromycetes (arbuscular mycorrhizae) are now placed within Mucoromycetes in Campbell 12e.
- Plasmogamy in Ascomycetes and Basidiomycetes leads to a distinct, long-lasting *dikaryotic* stage, while in Mucoromycetes it forms a *heterokaryotic* zygosporangium.

## Related
- `concept_31.2_fungi_reproduction`
"""
write_md(CONCEPTS_DIR / "concept_31.4_fungal_lineages.md", frontmatter_4, body_4)

# --- Concept 5 ---
frontmatter_5 = {
    "id": "concept_31.5_ecological_roles_fungi",
    "type": "concept",
    "title": "Ecological Roles and Human Uses of Fungi",
    "chapter": "31",
    "learning_objectives": [
        "Explain the role of fungi as decomposers in nutrient cycling",
        "Describe fungal mutualisms, including endophytes, mycorrhizae, and lichens",
        "Identify major fungal pathogens and their impacts",
        "Discuss practical uses of fungi in industry and medicine"
    ],
    "usabo_relevance": "medium",
    "related": ["concept_31.1_fungi_nutrition_structure"],
    "source_anchors": ["[book_page 667]", "[book_page 668]", "[book_page 669]", "[book_page 670]"]
}
body_5 = """## Core Idea
Fungi play critical ecological roles as decomposers, mutualists, and pathogens. They drive global carbon and nutrient cycles, establish life-sustaining symbioses with plants and algae, cause devastating diseases in crops and animals, and provide humans with food, biotechnology, and life-saving medicines.

## Why It Matters
Without fungal decomposers, essential elements like carbon, nitrogen, and phosphorus would remain locked in organic matter. Fungal symbioses are foundational to terrestrial ecosystems, and fungal pathogens have significant agricultural and economic impacts.

## Prerequisites
- Symbiosis: Mutualism, parasitism, commensalism.
- The global carbon cycle.

## Mechanism / Process
- **Fungi as Decomposers:** Fungi, along with bacteria, are the primary decomposers in ecosystems. Fungi are uniquely capable of breaking down lignin (the tough polymer in plant wood) and cellulose (ch31, book_page 667).
- **Fungi as Mutualists:**
  - **Endophytes:** Fungi (mostly ascomycetes) that live inside plant leaves without causing harm. They benefit the plant by producing toxins that deter herbivores or increasing tolerance to heat, drought, or heavy metals (ch31, book_page 667).
  - **Fungus-Animal Mutualisms:** Some fungi share digestive services with animals. For example, leaf-cutter ants cultivate fungi in specialized gardens. The ants feed leaves to the fungi, and the fungi digest the plant matter into nutrient-rich tips that the ants eat.
  - **Lichens:** A symbiotic association between a photosynthetic microorganism (green algae or cyanobacteria) and a fungus (usually an ascomycete). The alga provides carbon compounds (and nitrogen if it is a cyanobacterium), while the fungus provides its physical structure, retaining water and minerals (ch31, book_page 668).
- **Fungi as Parasites/Pathogens:**
  - About 30% of known fungi are parasites or pathogens, mostly of plants (e.g., chestnut blight, pine pitch canker).
  - Some fungi are pathogenic to animals. For example, the chytrid *Batrachochytrium dendrobatidis* causes widespread amphibian declines. In humans, fungal infections are called **mycoses** (e.g., ringworm, athlete's foot, and opportunistic infections like *Candida* yeast infections) (ch31, book_page 670).
- **Practical Uses:**
  - Food production (cheese, yeast for bread and alcohol).
  - Medicine: The first antibiotic, **penicillin**, was discovered from the ascomycete mold *Penicillium*. Fungi are also engineered to produce human glycoproteins (ch31, book_page 670).

## Must-Know Facts
- A lichen is not a single organism but a composite of a fungus and a photosynthetic partner.
- Endophytes are predominantly ascomycetes that live intercellularly in plant tissues.
- Mycosis is the general term for a fungal infection in animals.

## Common Misconceptions
- **Misconception:** Lichens are a type of moss.
  - **Correction:** Mosses are plants; lichens are symbiotic relationships between fungi and algae/cyanobacteria.
- **Misconception:** Fungal diseases in humans are easily treated with antibiotics.
  - **Correction:** Fungi are eukaryotes, so typical bacterial antibiotics do not work. Antifungal drugs often target ergosterol in the fungal cell membrane to minimize toxicity to human cells.

## Diagnostic Distractors
- Distractor: "Fungi fix nitrogen directly from the atmosphere." (Fungi cannot fix nitrogen; in a lichen, only cyanobacteria can fix nitrogen).
- Distractor: "All endophytes are pathogenic." (Endophytes are defined as living within a plant without causing apparent harm, and often provide defensive benefits).

## Key Figures
- **Figure 31.22:** Experiment: Do fungal endophytes benefit a woody plant? (ch31, book_page 667).
- **Figure 31.23:** Lichen anatomy (ch31, book_page 668).

## Source Anchors
- (ch31, book_page 667): Decomposers and endophytes.
- (ch31, book_page 668): Lichens.
- (ch31, book_page 670): Pathogens and practical uses.

## USABO Angles
- Be ready to interpret data showing how endophytes improve plant survival under stress (e.g., heat or pathogens).
- Understand the structure of a lichen: typically an outer protective layer of fungal hyphae, a layer of algal cells, and a looser inner layer of hyphae. Reproduction can occur via soredia (small clusters of hyphae with embedded algae).

## Related
- `concept_31.1_fungi_nutrition_structure`
"""
write_md(CONCEPTS_DIR / "concept_31.5_ecological_roles_fungi.md", frontmatter_5, body_5)

# --- Figure 1: Interpreting Genomic Data ---
frontmatter_fig1 = {
    "id": "fig_31_genomic_data",
    "title": "Interpreting Genomic Data: Mycorrhizal Interactions",
    "chapter": "31",
    "source_anchors": ["[book_page 657]"]
}
body_fig1 = """## Interpreting Genomic Data and Generating Hypotheses
What Can Genomic Analysis of a Mycorrhizal Fungus Reveal About Mycorrhizal Interactions?

**Context:** The first genome of a mycorrhizal fungus to be sequenced was that of the basidiomycete *Laccaria bicolor*. In nature, *L. bicolor* is a common ectomycorrhizal fungus of trees such as poplar and fir. Researchers compared the genome of *L. bicolor* with those of other fungi. They also compared gene expression in *L. bicolor* growing freely in soil versus growing as a mycorrhizal partner.

### Questions
1. **(a)** In Table 1, which fungal species has the most genes encoding membrane transporters? **(b)** Why might these genes be of particular importance to *L. bicolor*?
2. The phrase “small secreted proteins” (SSPs) refers to proteins less than 100 amino acids in length that the fungi secrete. **(a)** Describe the Table 1 data on SSPs. **(b)** Based on cellular secretion pathways, predict what common feature SSP genes share. **(c)** Suggest a hypothesis for the roles of SSPs in mycorrhizae.
3. Table 2 shows data from gene expression studies for the four *L. bicolor* genes whose transcription was most increased. **(a)** For the first protein listed, what does the number 22,877 indicate? **(b)** Do the data in Table 2 support the hypothesis regarding SSPs?

### Answers & Explanations
1. **(a)** *L. bicolor*. **(b)** *L. bicolor* functions as a mutualist, absorbing water and minerals from the soil and transporting them to its plant partner, while taking up sugars from the plant. This massive bidirectional exchange requires numerous membrane transporters.
2. **(a)** *L. bicolor* has significantly more SSP genes (2,191) compared to the non-mycorrhizal species. **(b)** The encoded proteins likely have a signal peptide sequence that targets them to the endoplasmic reticulum for secretion. **(c)** SSPs might act as effector molecules that facilitate symbiosis, perhaps by suppressing plant immune responses or initiating the formation of the mycorrhizal interface.
3. **(a)** It indicates that the mRNA for this SSP was transcribed 22,877 times more in the ectomycorrhizal mycelium than in the free-living mycelium. **(b)** Yes, the massive upregulation of SSPs during symbiosis strongly supports the hypothesis that they play a critical role in establishing or maintaining the mycorrhizal relationship.
"""
write_md(FIGURES_DIR / "fig_31_genomic_data.md", frontmatter_fig1, body_fig1)

# --- Figure 2: Endophytes ---
frontmatter_fig2 = {
    "id": "fig_31_22_endophytes",
    "title": "Figure 31.22: Do fungal endophytes benefit a woody plant?",
    "chapter": "31",
    "source_anchors": ["[book_page 667]"]
}
body_fig2 = """## Do fungal endophytes benefit a woody plant?

**Context:** Fungal endophytes are symbiotic fungi found within the bodies of all plants examined to date. Researchers tested whether fungal endophytes benefit the cacao tree (*Theobroma cacao*).

**Experiment:** A mixture of fungal endophytes was added to the leaves of some cacao seedlings (E+), but not others (E-). The seedlings were then inoculated with a virulent pathogen, the protist *Phytophthora*.

**Results:** Fewer leaves were killed by the pathogen in seedlings with fungal endophytes than in seedlings without endophytes. Among leaves that survived, pathogens damaged significantly less of the leaf surface area in seedlings with endophytes than in seedlings without.

### Questions
1. What was the dependent variable in this experiment?
2. How do these results support the hypothesis that endophytes provide defensive benefits?

### Answers & Explanations
1. The dependent variables were the mortality rate of the leaves and the percentage of leaf surface area damaged by the pathogen.
2. The presence of endophytes (E+) resulted in significantly less disease damage compared to the control (E-). This demonstrates that the endophytes actively confer resistance to the pathogen, likely by producing antimicrobial compounds or priming the plant's immune system, thereby confirming their mutualistic role.
"""
write_md(FIGURES_DIR / "fig_31_22_endophytes.md", frontmatter_fig2, body_fig2)


# --- Misconceptions Registry ---
misconceptions_body = """# Chapter 31: Fungi Misconceptions

| Misconception | Correction | Family | Link |
| :--- | :--- | :--- | :--- |
| Fungi digest food internally. | Fungi secrete enzymes externally and absorb the digested nutrients. | Physiology | [concept_31.1_fungi_nutrition_structure](concepts/concept_31.1_fungi_nutrition_structure.md) |
| Fungal cell walls are made of cellulose. | Fungal cell walls are composed of chitin, an N-acetylglucosamine polymer also found in arthropods. | Structure | [concept_31.1_fungi_nutrition_structure](concepts/concept_31.1_fungi_nutrition_structure.md) |
| Plasmogamy and karyogamy occur simultaneously. | Fungi separate these events, resulting in a prolonged heterokaryotic or dikaryotic stage. | Reproduction | [concept_31.2_fungi_reproduction](concepts/concept_31.2_fungi_reproduction.md) |
| The dikaryotic stage (n + n) is diploid (2n). | Homologous chromosomes remain separated in two distinct nuclei in the dikaryotic stage. | Reproduction | [concept_31.2_fungi_reproduction](concepts/concept_31.2_fungi_reproduction.md) |
| Fungi are closely related to plants. | Fungi belong to the Opisthokont clade and are more closely related to animals. | Evolution | [concept_31.3_fungi_evolutionary_origin](concepts/concept_31.3_fungi_evolutionary_origin.md) |
| Multicellularity arose once in the ancestor of fungi and animals. | Multicellularity evolved independently in both lineages from different single-celled ancestors. | Evolution | [concept_31.3_fungi_evolutionary_origin](concepts/concept_31.3_fungi_evolutionary_origin.md) |
| All fungi form mushrooms. | Only Basidiomycetes (and some Ascomycetes) form large macroscopic fruiting bodies. | Diversity | [concept_31.4_fungal_lineages](concepts/concept_31.4_fungal_lineages.md) |
| Lichens are a type of plant/moss. | Lichens are a symbiotic composite of a fungus and a photosynthetic alga or cyanobacterium. | Ecology | [concept_31.5_ecological_roles_fungi](concepts/concept_31.5_ecological_roles_fungi.md) |
| All endophytes are pathogenic. | Endophytes live symbiotically within plants without causing harm and often provide defensive benefits. | Ecology | [concept_31.5_ecological_roles_fungi](concepts/concept_31.5_ecological_roles_fungi.md) |
"""
with open(BASE_DIR / "misconceptions.md", "w") as f:
    f.write(misconceptions_body)

# --- Index ---
index_body = """# Chapter 31: Fungi

This chapter explores the immense diversity, unique structural adaptations, and critical ecological roles of fungi. Fungi are essential heterotrophs that digest food externally, shaping the carbon cycle and establishing symbiotic relationships with nearly all plants.

## Concepts
- [Fungi Nutrition and Structure](concepts/concept_31.1_fungi_nutrition_structure.md)
- [Fungal Reproduction and Life Cycles](concepts/concept_31.2_fungi_reproduction.md)
- [Evolutionary Origin of Fungi](concepts/concept_31.3_fungi_evolutionary_origin.md)
- [Fungal Lineages and Diversity](concepts/concept_31.4_fungal_lineages.md)
- [Ecological Roles and Human Uses of Fungi](concepts/concept_31.5_ecological_roles_fungi.md)

## Figures & Data Interpretation
- [Interpreting Genomic Data: Mycorrhizal Interactions](figures/fig_31_genomic_data.md)
- [Figure 31.22: Do fungal endophytes benefit a woody plant?](figures/fig_31_22_endophytes.md)

## Resources
- [Misconceptions Registry](misconceptions.md)
"""
with open(BASE_DIR / "index.md", "w") as f:
    f.write(index_body)

print("Wiki generation complete.")
