import type { EvidencePlot } from './profile-types'

// Reuse the original choices and reasoning. Only the presentation of the
// observations changes. Keep this separate from the earlier timed edition.
export const evidence: Record<string, [string, EvidencePlot]> = {
  'original-e-Q09': [
    'At rest, which mammal consumes the most oxygen per kilogram? Match each animal’s oxygen consumption to its body mass.\n\n| Animal | P | Q | R | S | T |\n|---|---|---|---|---|---|\n| Mass (kg) | 0.03 | 0.2 | 2 | 10 | 50 |',
    { label: 'Whole-animal oxygen use (mL/min)', categories: ['P', 'Q', 'R', 'S', 'T'], series: [['Resting rate', [0.9, 8, 45, 120, 350]]] },
  ],
  'original-e-Q33': [
    'Internal solute is negligible at the start of an uptake experiment. For the saturable models, the initial rate is V × S/(K + S), where V is the maximum rate, S is external concentration and K is the half-maximal concentration. Which model fits all four measurements?',
    { label: 'Initial uptake rate (units)', categories: ['1 mM', '2 mM', '4 mM', '8 mM'], series: [['Solute uptake', [12, 20, 30, 40]]] },
  ],
  'original-e-Q46': [
    'Seaweed produces 8,000 kJ in one year. At each step the graph shows the percentage retained from the preceding step. How much annual production ends up in new grazer biomass?',
    { label: 'Energy retained at each step (%)', categories: ['Consumed', 'Assimilated', 'Stored as biomass'], series: [['Fraction of input', [25, 60, 25]]] },
  ],
  'original-g-Q30': [
    'The bars show the fraction of cells surviving for one hour under four conditions. If the effects of X and Y are independent, how does observed survival with both compare with predicted survival?',
    { label: 'Cells surviving after one hour (%)', categories: ['Neither', 'X only', 'Y only', 'X and Y'], series: [['Survival', [100, 80, 50, 20]]] },
  ],
  'original-g-Q32': [
    'Plants of the same age receive two light levels and two nitrogen levels. Treat these differences in mean mass as reproducible. Which conclusion fits this range of conditions?',
    { label: 'Mean plant mass (g)', categories: ['Low light', 'High light'], series: [['Low nitrogen', [2, 3]], ['High nitrogen', [2, 8]]] },
  ],
  'original-i-Q17': [
    'The graph lists segments of a precursor messenger RNA in sequence order. Splicing removes both introns. The mature message retains both untranslated regions (UTRs) and the coding region, which includes the stop codon. Ignoring the cap and tail, how long is the message?',
    { label: 'Segment length (bases)', categories: ['5′ UTR', 'Intron 1', 'Coding', 'Intron 2', '3′ UTR'], series: [['Before splicing', [45, 92, 603, 71, 130]]] },
  ],
  'original-i-Q28': [
    'Equal amounts of a globular protein are added to three buffers of equal ionic strength. At pH 6.2 its average net charge is zero. Which explanation best fits the measured aggregation?',
    { label: 'Protein in aggregates (%)', categories: ['pH 3.2', 'pH 6.2', 'pH 9.2'], series: [['After one hour', [5, 80, 6]]] },
  ],
  'original-i-Q48': [
    'The first two deer censuses are one year apart. If the same annual multiplier applies each year, how many deer should be present at year 3, three years after the initial count?',
    { label: 'Annual census (deer)', categories: ['Year 0', 'Year 1'], series: [['Population', [250, 300]]] },
  ],
  'original-k-Q05': [
    'An embryo secretes a morphogen at one end. Cells adopt fate X at concentrations of 8 units or more, Y from 3 to below 8, and Z below 3. Just before commitment, each concentration falls to half its plotted value. Which positions receive a different fate instruction?',
    { label: 'Initial morphogen concentration (units)', categories: ['1', '2', '3', '4', '5'], series: [['Position along embryo', [20, 12, 7, 4, 2]]] },
  ],
  'original-k-Q10': [
    'In a fungal cross each tetrad contains four products of one meiosis. The graph groups tetrads by the number of parental products. All other products are recombinant. What fraction of all products are recombinant?',
    { label: 'Tetrads in each class (%)', categories: ['4 parental', '2 parental', '0 parental'], series: [['Tetrads', [50, 25, 25]]] },
  ],
  'original-k-Q28': [
    'Two algal populations fix equal amounts of carbon in saturating white light. One lacks an accessory pigment that transfers excitation to chlorophyll a. At equal, limiting photon flux and comparable conversion efficiencies, which band should give the largest difference in fixation?',
    { label: 'Light absorption by spectral band (relative units)', categories: ['I', 'II', 'III', 'IV'], series: [['Chlorophyll a', [90, 8, 5, 80]], ['Accessory pigment', [10, 85, 3, 12]]] },
  ],
  'original-m-Q01': [
    'A seabird has high adult survival and low annual fecundity. A fixed budget can fund one of two interventions. The graph shows the effect of each percentage point gained. Assuming linear responses, which decision best increases population growth?\n\n| Intervention | Survival gain (percentage points) |\n|---|---|\n| Egg protection | 5 |\n| Prevent adult bycatch | 1 |',
    { label: 'Change in annual population multiplier per point of survival', categories: ['Egg', 'Adult'], series: [['Predicted change', [0.001, 0.008]]] },
  ],
  'original-m-Q03': [
    'A testcross revealed the gametes of an AaBb individual. Assume the observed proportions equal the true gamete probabilities. Two AaBb parents with this same phase and distribution mate. What is the probability of an aabb offspring?',
    { label: 'Testcross offspring (count)', categories: ['AB', 'Ab', 'aB', 'ab'], series: [['Gamete from heterozygote', [80, 20, 20, 80]]] },
  ],
  'original-m-Q05': [
    'Blood passes from boundary 1 to boundary 5 through four consecutive vessel segments. Each carries the same flow. Which segment has the greatest resistance?',
    { label: 'Mean pressure at each boundary (mmHg)', categories: ['1', '2', '3', '4', '5'], series: [['Pressure', [96, 88, 35, 17, 5]]] },
  ],
  'original-m-Q19': [
    'A mature leaf supplies a developing tuber through a sieve tube. The concentration of sucrose in the tube is higher in the leaf than in the tuber. Which process at the source most directly maintains the measured pressure difference?',
    { label: 'Sieve tube hydrostatic pressure (MPa)', categories: ['Leaf', 'Tuber'], series: [['Pressure', [1.3, 0.5]]] },
  ],
  'original-m-Q40': [
    'Translation begins at the first base of exon 1 and ends in exon 4. Which single internal exon can be skipped while preserving the downstream reading frame?',
    { label: 'Exon length (bases)', categories: ['Exon 1', 'Exon 2', 'Exon 3', 'Exon 4'], series: [['Before exon skipping', [100, 84, 101, 96]]] },
  ],
  'original-o-Q12': [
    'A ligand stimulates production of an intracellular messenger. After prolonged exposure the ligand is washed away and the cells are tested again. Which result most specifically supports desensitization at the receptor or its coupling step?',
    { label: 'Peak messenger response (relative units)', categories: ['Fresh ligand', 'Direct enzyme activation'], series: [['Before exposure', [100, 96]], ['After washout', [8, 95]]] },
  ],
  'original-o-Q16': [
    'A protein unfolds reversibly in a single transition. At its melting temperature half the molecules are unfolded. A ligand binds only the folded state. A variant lacks one proposed contact. Which inference is **NOT** justified by the measurements?',
    { label: 'Melting temperature (°C)', categories: ['Original', 'Variant'], series: [['No ligand', [48, 44]], ['With ligand', [58, 48]]] },
  ],
  'original-o-Q24': [
    'In a coding sequence, compare substitutions per possible site. What is the ratio of nonsynonymous to synonymous rates and its usual interpretation?\n\n| Change | Possible sites |\n|---|---|\n| Synonymous | 100 |\n| Nonsynonymous | 200 |',
    { label: 'Observed substitutions (count)', categories: ['Synonymous', 'Nonsynonymous'], series: [['Changes', [12, 6]]] },
  ],
  'original-o-Q25': [
    'A grassland receives 20,000 kJ of light energy per square meter. Each bar gives production as a fraction of the energy supplied by the preceding level. For plants the input is incident light and the output is net production. How much predator production results per square meter?',
    { label: 'Production per unit of input (%)', categories: ['Plants', 'Herbivores', 'Predators'], series: [['Efficiency', [2, 15, 10]]] },
  ],
  'original-o-Q35': [
    'Matched chloroplast samples fix carbon under the conditions shown. In the final treatment both ATP and NADPH are available directly in the stroma. Which finding best supports a shortage of light reaction products as the cause of low fixation in dim light, assuming the same amount of Calvin cycle enzymes?',
    { label: 'Carbon fixation (relative units)', categories: ['Bright', 'Dim', 'Bright again', 'Dim + ATP and NADPH'], series: [['Fixation', [100, 20, 96, 91]]] },
  ],
}
