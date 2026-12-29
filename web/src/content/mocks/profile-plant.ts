import type { Replacement } from './profile-types'

export const plants: Record<string, Replacement> = {
  'original-d-Q18': ['Plant physiology', [
    'Two oat shoot segments have equal turgor. Auxin lowers the pH of the cell wall and increases elongation in the first. The second has an inactive plasma membrane proton pump. Auxin now fails to stimulate elongation, but lowering the wall pH directly restores it. Which conclusion best fits both observations?',
    'Wall acidification can bypass the defective pump', 'Acidification acts only by turning on the pump', 'Auxin must enter the vacuole to drive water loss', 'The pump supplies the pressure that stretches the wall', 'The pump normally moves protons into the cytosol',
    'The second shoot still elongates if the wall is acidic, so the machinery that loosens the wall still works. Supplying acid replaces an output of the pump. Turgor then drives expansion of the more yielding wall.',
  ], [
    'With wall pH held low, which change would slow expansion in this model?', 'Loss of turgor', 'Greater wall extensibility', 'Even a yielding wall needs an outward force. Loss of turgor removes that force.',
  ], [
    'In a young shoot, proton export can activate wall-loosening proteins called expansins. Turgor is the pressure of the cell contents against the wall.',
    'Trace the rescue backward. What did the external acid supply that auxin could no longer provide?',
  ], [
    'The rescue succeeds while the pump remains inactive.', 'Water loss would lower the force driving expansion.', 'Both segments start at the same pressure and respond differently.', 'Export from the cytosol supplies protons to the wall.',
  ]],
  'original-f-Q18': ['Plant physiology', [
    'A flowering plant uses gametophytic self-incompatibility. The style rejects a pollen grain if the grain’s single S allele matches either allele of the style. Pollen from an S₂S₃ plant lands on an S₁S₂ style. Assume equal segregation. Which combination gives the fraction of pollen accepted and the fraction of resulting embryos carrying S₂?',
    '½ accepted, ½ of embryos carry S₂', '½ accepted, no embryos carry S₂', '½ accepted, all embryos carry S₂', 'All accepted, ¾ of embryos carry S₂', 'None accepted, no embryos form',
    'Of the donor grains, only S₃ grows through this style. That accounts for half the pollen. The recipient still makes S₁ and S₂ eggs equally often, so S₁S₃ and S₂S₃ embryos occur in equal proportions.',
  ], [
    'The same donor pollinates an S₁S₄ plant. What fraction of its pollen is accepted?', 'All', 'Half', 'Neither S₂ nor S₃ matches the new style. Both pollen classes can contribute.',
  ], [
    'Each pollen grain carries one allele. The diploid style tests that allele before fertilization. The test leaves segregation in the maternal ovules unchanged.',
    'List pollen genotypes on one line and egg genotypes on another. Cross out rejected pollen only.',
  ], [
    'An egg can still supply S₂ even though S₂ pollen fails.', 'Half the eggs carry S₁, giving embryos without S₂.', 'The style rejects the S₂ half of the pollen before fertilization.', 'A shared allele eliminates only the grains bearing it.',
  ]],
  'original-h-Q18': ['Plant physiology', [
    'For a C₃ leaf, the CO₂ compensation point is the external CO₂ level at which net CO₂ exchange is zero. In bright light it falls from 50 to 12 ppm when oxygen is lowered. Mitochondrial respiration stays constant. Which explanation accounts for the direction of the shift?',
    'Less oxygenation of ribulose bisphosphate reduces carbon loss', 'Rubisco releases more CO₂ during carboxylation', 'The light reactions now consume more external oxygen', 'The leaf stops mitochondrial respiration', 'Rubisco now needs more CO₂ to balance carbon loss',
    'At 50 ppm, fixation originally balanced both respiratory and photorespiratory losses. Lower oxygen suppresses one of those losses. At the old balance point the leaf now gains carbon, so CO₂ must fall to restore zero net exchange.',
  ], [
    'Near the compensation point, net uptake rises with CO₂. At 30 ppm under low oxygen, does the leaf gain or lose carbon?', 'Gain', 'Lose', 'Use the new threshold. At 30 ppm the leaf is above 12 ppm even though it is below 50 ppm.',
  ], [
    'Rubisco adds either CO₂ or O₂ to ribulose bisphosphate. Recycling the oxygenation product through photorespiration releases some previously fixed carbon.',
    'Hold CO₂ at the old threshold while you lower oxygen. Which loss term gets smaller?',
  ], [
    'Carboxylation incorporates CO₂ into organic molecules.', 'Splitting water in the light reactions releases oxygen.', 'The comparison holds mitochondrial respiration constant.', 'A higher requirement would move the threshold above 50 ppm.',
  ]],
  'original-j-Q18': ['Plant physiology', [
    'Just before sunrise a well-watered grass has droplets only at the tips of leaf veins. Humidity is high and the droplets contain dissolved mineral ions. All of the following support a root-pressure explanation EXCEPT which observation?',
    'Xylem pressure stays below atmospheric pressure throughout droplet formation', 'Root cells accumulate ions in the xylem', 'Transpiration remains low overnight', 'Water enters the root down a water potential gradient', 'Droplets emerge at pores connected to vein endings',
    'Guttation requires positive pressure to push xylem fluid out through hydathodes at the leaf margins. A sustained negative pressure would pull water inward there. The other observations explain how pressure builds or where the fluid exits.',
  ], [
    'Which observation favors dew over guttation?', 'Droplets also coat nearby glass', 'Liquid appears only at vein tips', 'Dew forms by condensation on cool surfaces. Glass can collect dew even though it lacks xylem.',
  ], [
    'Roots can load solutes into xylem, lowering its water potential. Water entry can build positive root pressure when transpiration is low.',
    'Find the contradiction. To push liquid out of a vein into air, which side must have the higher pressure?',
  ], [
    'Solute loading promotes osmotic entry of water.', 'Low evaporation allows positive pressure to build.', 'Osmotic water uptake provides the fluid under pressure.', 'Hydathodes connect the vein endings to the leaf surface.',
  ]],
  'original-l-Q18': ['Plant physiology', [
    'A rosette needs several weeks of cold before it can flower in long days. After cold, a floral repressor stays silent through many mitotic divisions in warmth. Seedlings from these plants again require cold. Which model fits both generations most directly?',
    'A chromatin state persists during growth and resets during reproduction', 'Cold deletes the repressor gene in all cells including gametes', 'The cold signal must be continuously present in the air', 'A stable dominant DNA mutation is transmitted to every seed', 'Long days permanently silence the repressor in all seedlings',
    'Persistence in warm conditions means that daughter cells retain information about the cold period. The offspring need cold again, so the inherited DNA can still produce a functional repressor. A reversible change in gene expression accounts for both timescales.',
  ], [
    'In this model, what should be high in a new unchilled seedling compared with the chilled parent?', 'Repressor transcript abundance', 'Fraction of cells with the repressor gene deleted', 'Resetting restores transcription. The DNA sequence can stay intact in both generations.',
  ], [
    'Vernalization is the acquisition of flowering competence after prolonged cold. Chromatin can preserve a pattern of gene activity as cells divide.',
    'Test each model twice. Does it explain persistence in the parent and loss of that memory in the offspring?',
  ], [
    'A deletion in all gametes would remove the gene from the offspring too.', 'Silencing persists after the plant returns to warmth.', 'A mutation passed to every seed does not explain the return of cold sensitivity.', 'Unchilled seedlings still need cold even under long days.',
  ]],
  'original-l-Q48': ['Plant physiology', [
    'A plant receives almost no new nitrogen. Older leaves lose chlorophyll while newly expanding leaves stay green. Nitrogen atoms marked in old leaf proteins later appear in young leaf proteins. Which route best explains this redistribution?',
    'Amino acids move from old source leaves to young sinks in phloem', 'Intact chloroplasts travel up xylem into young leaves', 'Nitrogen gas diffuses from old leaves and is fixed by young mesophyll', 'New nitrogen is made from carbon dioxide in the Calvin cycle', 'Root uptake alone supplies all of the marked nitrogen',
    'The label begins in old proteins. Breaking those proteins down frees organic nitrogen that a source leaf can export in the phloem. Growing leaves import it and assemble new proteins, so they can stay green while older leaves lose chlorophyll.',
  ], [
    'Where would a shortage of an element with poor phloem mobility usually appear first?', 'Young tissue', 'Old leaves only', 'Young sinks cannot draw much of that element from existing stores when new uptake falls.',
  ], [
    'A source exports resources and a sink imports them. Nitrogen can be remobilized from aging leaves into growing tissues in soluble organic compounds.',
    'Follow the marked atoms. Which organ contained them before the shortage, and which organ is now building protein?',
  ], [
    'Whole chloroplasts stay in their cells during nitrogen export.', 'Ordinary mesophyll cells cannot fix atmospheric nitrogen.', 'The Calvin cycle incorporates carbon and cannot create nitrogen atoms.', 'The mark originated in leaf protein, so new uptake cannot be its sole source.',
  ]],
  'original-n-Q17': ['Plant physiology', [
    'In a tree, the diameter of an old branch expands slightly every night and contracts during the day. Even when compared at the same tissue water content, its diameter increases over the growing season. Which pair best explains the reversible daily change and the lasting seasonal increase, respectively?',
    'Water storage in elastic tissues and addition of secondary xylem', 'Daily production and loss of wood and elongation at the shoot tip', 'Opening of lenticels and growth of root hairs', 'Daily loss of cambial cells and replacement of leaves', 'Starch breakdown in seeds and elongation of internodes',
    'Daytime transpiration draws on water stored in living stem tissues. Those tissues shrink and refill overnight. At equal water content the later branch is still thicker. The vascular cambium adds new wood, accounting for this lasting increase.',
  ], [
    'After rain, a branch thickens measurably in an hour. What should you check before attributing the change to wood production?', 'Whether it shrinks again as water is lost', 'Whether the tree has flowers', 'Reversible swelling can change diameter much faster than a new layer of wood forms.',
  ], [
    'Secondary growth adds tissue around a stem. Hydration also changes stem diameter because living tissues swell as they gain water.',
    'Separate the change that reverses every morning from the one that accumulates over months.',
  ], [
    'Wood persists overnight, and shoot tips add length.', 'Gas exchange openings and root hairs do not add wood to a branch.', 'Loss of cambial cells each day would undermine continued growth.', 'Internode elongation changes length and seed reserves do not account for the daily cycle.',
  ]],
  'original-n-Q48': ['Plant physiology', [
    'A root tip stained for newly synthesized DNA shows a band of labeled nuclei behind the root cap. Farther back, individual cells rapidly lengthen, and farther still, root hairs emerge. Which event is LEAST likely in a typical epidermal cell that has already formed a mature root hair?',
    'Repeated mitotic divisions that add cells to the tip', 'Import of mineral ions across its plasma membrane', 'Water entry when external water potential is higher', 'Maintenance of a large central vacuole', 'Use of ATP to support proton export',
    'The band of new DNA marks cells preparing to divide near the tip. Farther back, cells first elongate and then differentiate. A mature hair identifies a specialized absorptive cell in the last region. New cells for root extension arise primarily in the apical meristem near the tip.',
  ], [
    'A mark on a root surface moves rapidly away from a second nearby mark. Which zone best explains the increase in spacing?', 'Elongation zone', 'Mature root hair zone', 'Lengthening cells increase the distance between marks already on the root.',
  ], [
    'Meristems contain cells that supply new tissue by division. Root hairs are extensions of differentiated epidermal cells that increase absorptive surface area.',
    'Locate the cell by its visible structure. Which process belongs to a different zone of the root?',
  ], [
    'The hair provides a large membrane area for ion uptake.', 'Water moves toward the lower water potential inside the cell.', 'The vacuole helps maintain turgor in a mature epidermal cell.', 'Proton pumps help create the gradient used for nutrient uptake.',
  ]],
}
