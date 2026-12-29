import type { Replacement } from './profile-types'

export const physiologyContrasts: Record<string, Replacement> = {
  'original-a-Q22': ['Animal physiology', [
    'A mammal secretes excess aldosterone independently of angiotensin II. The kidneys respond normally, and sodium retention has expanded the extracellular fluid volume and raised arterial pressure. Which change is **NOT** expected as part of this response?',
    'Greater renin release from the kidneys', 'More active sodium channels at the luminal surface of collecting duct principal cells', 'Greater capacity for potassium secretion by principal cells', 'Less angiotensin II production through the renin pathway', 'A tendency for plasma potassium concentration to fall',
    'Aldosterone increases sodium recovery and favors potassium secretion. As the retained sodium expands extracellular volume, higher renal perfusion suppresses renin release. Ordinarily that would also reduce the stimulus for aldosterone production. Here the gland keeps secreting aldosterone independently, so elevated aldosterone can coexist with low renin.',
  ], [
    'Suppose instead that a fall in renal perfusion initiates the response and the adrenal gland remains under normal control. What happens to renin initially?', 'It rises', 'It falls', 'Reduced perfusion stimulates renin release, which can increase angiotensin II and then aldosterone.',
  ], [
    'Renin initiates a pathway that normally stimulates aldosterone secretion. Sodium and water retention feed back on the kidneys as blood volume and pressure rise.',
    'Follow the hormone signal to the collecting duct. Then use the resulting change in arterial pressure to predict the kidney’s response.',
  ], [
    'Principal cells take up more sodium from the tubular fluid through these channels when aldosterone signaling increases.', 'Greater sodium uptake makes the lumen electrically more negative and favors potassium movement into it.', 'Volume expansion suppresses renin, reducing the supply of angiotensin I from which angiotensin II is made.', 'Loss of more potassium in urine tends to lower its concentration in plasma if intake stays the same.',
  ]],
  'original-a-Q42': ['Behavior', [
    'An alarm call saves two offspring of the caller’s full sibling if a predator is present. False alarms help no one. Relatedness to the sibling is 0.5. The caller pays the stated cost in expected surviving offspring on every call. In which setting would calling **NOT** give a strictly positive net inclusive fitness gain?',
    'Predator on 60% of calls, cost 0.60', 'Predator on 35% of calls, cost 0.20', 'Predator on 50% of calls, cost 0.30', 'Predator on 75% of calls, cost 0.50', 'Predator on 90% of calls, cost 0.70',
    'When a predator is present, the sibling gains two surviving offspring, worth 0.5 × 2 = 1 to the caller under Hamilton’s rule. At 60% reliability the expected benefit per call is 0.60. A cost of 0.60 on every call cancels that benefit exactly.',
  ], [
    'If the beneficiary is a half sibling with relatedness 0.25 and a predator is present on half the calls, does calling pay at a cost of 0.30?', 'No', 'Yes', 'The expected benefit falls to 0.25 × 2 × 0.5 = 0.25 per call, below the cost of 0.3.',
  ], [
    'Hamilton’s rule compares a direct reproductive cost with a relative’s reproductive gain weighted by relatedness. An uncertain gain also depends on how often the benefit occurs.',
    'Work out the value of a useful alarm first. Decide which part of the calculation still applies to a false alarm.',
  ], [
    'A useful alarm on 35% of calls gives 0.35 − 0.20 = 0.15 extra expected offspring per call after weighting.', 'At 50% reliability the weighted benefit is 0.50, leaving a gain of 0.20 after paying the cost.', 'A predator on 75% of calls gives a weighted gain of 0.75 before the cost and 0.25 afterward.', 'At 90% reliability the expected benefit is 0.90, exceeding the cost of a call by 0.20.',
  ]],
  'original-b-Q09': ['Animal physiology', [
    'A natural killer cell receives a strong activating signal from every target in a panel. Its only inhibitory receptor recognizes one particular form of class I major histocompatibility complex, M. Binding enough M completely suppresses granule release. Which encounter will **NOT** trigger release under this model?',
    'The target displays abundant M carrying a different peptide that preserves receptor binding', 'The target has lost all class I molecules', 'The target displays only a class I form the receptor cannot bind', 'The target displays abundant M but the inhibitory receptor is blocked', 'The target makes M but retains all of it inside the cell',
    'Every target supplies the activating signal, so only an effective inhibitory contact prevents release. The peptide change leaves that contact intact because the receptor can still bind abundant surface M. Producing M inside a target or displaying an unrecognized class I form cannot provide the same inhibition.',
  ], [
    'A cytotoxic T cell recognizes a specific peptide bound to M. If a new peptide abolishes recognition by its T-cell receptor, can abundant M alone restore that signal?', 'No', 'Yes', 'The T-cell receptor requires the specific peptide and M together. Increasing M bearing the wrong peptide cannot restore that recognition.',
  ], [
    'Natural killer cells integrate activating and inhibitory signals. A surface molecule on a target can inhibit killing only if a receptor on the natural killer cell can engage it.',
    'For each encounter, check both sides of the contact. Is the recognized form of M exposed, and can the receptor reach and bind it?',
  ], [
    'Loss of class I removes M along with every other class I form, leaving activation unopposed.', 'The alternative form reaches the surface but fails to engage the inhibitory receptor.', 'Even abundant M cannot inhibit this cell through a receptor whose binding site is blocked.', 'Internal M is inaccessible to a receptor on the surface of a neighboring cell.',
  ]],
  'original-d-Q28': ['Animal physiology', [
    'Light activates the usual signaling cascade in a retinal rod, but a variant of the cyclic GMP-gated channel maintains the same inward current as in darkness even when cyclic GMP falls. Ignore adaptation and other light responses. Which event should **NOT** follow a flash in this rod?',
    'A fall in glutamate release caused by hyperpolarization', 'A change in the shape of retinal within rhodopsin', 'Activation of the G protein transducin', 'Increased activity of the enzyme that hydrolyzes cyclic GMP', 'A decrease in the concentration of cyclic GMP in the outer segment',
    'Activated rhodopsin still signals through transducin to speed cyclic GMP breakdown. Normally the resulting loss of inward current hyperpolarizes the rod, reduces calcium entry at the terminal and lowers glutamate release. In the variant, the inward current persists, interrupting that sequence before the voltage changes.',
  ], [
    'If the same rod is hyperpolarized directly while its terminal calcium channels work normally, what happens to glutamate release?', 'It decreases', 'It increases', 'Directly changing voltage bypasses the outer segment defect. Fewer terminal calcium channels open, so fewer vesicles release glutamate.',
  ], [
    'In darkness, cyclic GMP keeps cation channels open in the outer segment. This inward current helps maintain the voltage that supports continuous release at the synaptic terminal.',
    'Trace the flash from pigment to messenger to current. Mark the first step at which the altered channel prevents a response.',
  ], [
    'Light still changes retinal from its bent 11-cis form to the all-trans form before channel gating matters.', 'Activated rhodopsin can still activate transducin because the defect lies downstream in the channel.', 'Transducin activates phosphodiesterase, which can hydrolyze cyclic GMP even while the channels stay open.', 'Cyclic GMP still falls because its breakdown accelerates. The channel has lost its normal response to that decrease.',
  ]],
  'original-e-Q25': ['Animal physiology', [
    'A normal human secondary oocyte has just been ovulated after a surge of luteinizing hormone. Fertilization has yet to occur. Which observation would **NOT** fit this stage? Count chromosomes in the oocyte alone.',
    'A second polar body has already separated from the oocyte', 'The first polar body has already been extruded', 'The oocyte contains 23 chromosomes', 'The oocyte contains 46 chromatids', 'Homologous chromosomes have already separated from one another',
    'The first meiotic division separates homologs and releases the first polar body. Each of the 23 chromosomes still consists of two sister chromatids. The calcium rise at fertilization normally releases the second arrest, allowing the sisters to separate and the second polar body to form.',
  ], [
    'After the second polar body forms and before DNA replication, how many chromatids belong to the maternal chromosome set retained in the egg?', '23', '46', 'One chromatid from each sister pair remains in the egg. The other enters the second polar body.',
  ], [
    'Human oocytes pause twice in meiosis. The first division reduces the number of chromosome sets, and the second division separates the sister chromatids.',
    'Start with one pair of homologs, each replicated. Follow the two products of the first division before counting anything in the ovulated cell.',
  ], [
    'Extrusion of the first polar body accompanies completion of meiosis I before ovulation.', 'Separation of the homologs leaves one chromosome from each of the 23 pairs in the secondary oocyte.', 'The 23 chromosomes are still duplicated, giving 23 × 2 = 46 chromatids.', 'Homologs moved apart at anaphase I. Sister chromatids remain together at the second metaphase.',
  ]],
  'original-f-Q24': ['Animal physiology', [
    'A B cell captures a folded pollen protein through its surface antibody. A helper T cell then recognizes a peptide from that protein on the B cell and delivers help. Which condition is **NOT** required for this interaction?',
    'The two receptors must recognize the same stretch of amino acids', 'The folded protein must expose a site that the B cell can bind', 'The B cell must internalize enough of the captured protein for processing', 'A peptide from the protein must bind a class II presentation molecule on the B cell', 'The helper T-cell receptor must recognize the displayed peptide together with its presenting molecule',
    'The B cell binds an exposed surface of the folded protein and takes up the whole molecule. Processing can release a peptide from a buried region far from that surface. The helper T cell sees this peptide on a class II molecule, so the two recognition sites can differ.',
  ], [
    'A change prevents the helper peptide from binding class II but leaves the B cell’s binding site on the folded protein intact. Which step can still occur?', 'Capture of the protein by the B cell', 'Recognition of that peptide by the helper T cell', 'The exposed site still supports capture. The helper cell loses its signal because the altered peptide cannot be displayed.',
  ], [
    'A B cell can bind an intact antigen through membrane immunoglobulin. A conventional helper T cell recognizes a peptide displayed by a class II major histocompatibility complex molecule.',
    'Draw the folded antigen before uptake and the displayed fragment after processing. Ask which part of the protein each cell actually encounters.',
  ], [
    'An accessible binding site is what allows this B cell to capture the folded protein through its antibody.', 'Uptake delivers the captured protein to the compartments where the B cell releases peptide fragments.', 'The class II molecule holds a fragment at the B cell surface where the helper can inspect it.', 'Recognition of the peptide–class II complex is the signal that directs this helper cell to the presenting B cell.',
  ]],
  'original-h-Q29': ['Animal physiology', [
    'A mammalian embryo goes from 8 to 64 cells by equal cleavages without growth or a change in total cell volume. To compare surface areas, model every cell as a sphere and count each cell’s entire surface. Which statement is **NOT** consistent with this model?',
    'The sum of all cell surface areas increases fourfold', 'Three rounds of division occur', 'Each final cell has one eighth the volume of an initial cell', 'Each final cell has half the radius of an initial cell', 'The surface area of each individual cell falls to one quarter of its initial value',
    'Eight times as many cells share the same volume. Each cell therefore has one eighth the volume, half the radius and one quarter the surface area. Multiplying the area per cell by the cell count gives 8 × 1/4 = 2 times the original combined area.',
  ], [
    'What happens to the total surface area if the 64 cells each divide three more times under the same rules?', 'It doubles again', 'It stays constant', 'Three rounds again multiply the cell count by eight and divide the area per cell by four. The total doubles relative to the 64-cell stage.',
  ], [
    'Early cleavage partitions existing cytoplasm. In the spherical model, cell volume scales with the cube of radius, while membrane area scales with its square.',
    'Calculate the change for one cell before multiplying by the new cell count. Keep the surface of the whole embryo separate from the sum of cell surfaces.',
  ], [
    'Successive doublings give 8, 16, 32 and 64 cells, spanning three divisions per lineage.', 'Dividing the same total volume among eight times as many equal cells leaves each with one eighth as much.', 'Halving a sphere’s radius multiplies volume by one half cubed, exactly the required one eighth.', 'At half the radius, a single cell has one half squared, or one quarter, of its previous area.',
  ]],
  'original-l-Q22': ['Animal physiology', [
    'A person with a normal ovulatory cycle has a sustained rise in basal body temperature and high progesterone seven days after ovulation. Which finding is **NOT** expected at this time?',
    'The onset of normal menstrual shedding', 'A well-developed corpus luteum in the ovary', 'Secretory activity in the endometrial glands', 'Cervical mucus that is less permeable to sperm than at ovulation', 'Lower luteinizing hormone levels than during the preovulatory surge',
    'The temperature rise and high progesterone place the observation in the middle of the luteal phase. The corpus luteum is supporting a secretory uterine lining. Menstrual shedding normally follows a fall in progesterone as the corpus luteum regresses. The measured hormone level indicates that this support is still present.',
  ], [
    'In a cycle without pregnancy, what should happen to basal temperature as the corpus luteum regresses?', 'It should fall toward the preovulatory level', 'It should rise further', 'Regression reduces progesterone secretion and removes the signal that sustained the higher basal temperature.',
  ], [
    'After ovulation the follicle becomes the corpus luteum. Its progesterone supports a secretory endometrium, changes cervical mucus and raises resting body temperature slightly.',
    'Use both measurements to locate the observation relative to ovulation and the eventual loss of luteal function.',
  ], [
    'The corpus luteum supplies much of the progesterone responsible for the sustained temperature rise at this point in the cycle.', 'Progesterone acts on the lining previously exposed to estrogen, encouraging the glands to secrete material.', 'Progesterone makes cervical mucus thicker than the estrogen-dominated mucus present near ovulation.', 'The brief surge precedes ovulation. Luteal steroid feedback helps keep luteinizing hormone below that peak.',
  ]],
  'original-m-Q10': ['Animal physiology', [
    'Two models could explain why a swallowed bolus remains in the esophagus. In model P the propulsive wave is absent but the lower esophageal sphincter relaxes normally. In model S the wave is normal but the sphincter fails to relax. There is no other obstruction. Which observation would **NOT** distinguish P from S?',
    'Imaging shows that the bolus has yet to enter the stomach', 'Sensors detect a normal sequence of contractions moving toward the stomach', 'Pressure at the lower sphincter falls normally during swallowing', 'The esophageal body shows no propulsive contraction after swallowing', 'The lower sphincter maintains its resting pressure throughout the attempted swallow',
    'Delivery requires a pressure wave behind the bolus and an open route into the stomach. Failure of either step can leave the bolus in the esophagus. Observing retention alone leaves both models possible. Pressure recordings can distinguish them by measuring propulsion and sphincter relaxation separately.',
  ], [
    'A new recording shows a normal wave and normal sphincter relaxation, yet the bolus still cannot pass. Can either proposed defect alone explain this recording?', 'No', 'Yes', 'Each model predicts failure of one measured event. If both are normal, another explanation for the obstruction is needed.',
  ], [
    'Peristalsis moves a bolus along the esophagus. Relaxation of the lower esophageal sphincter allows the bolus to pass through the junction with the stomach.',
    'Compare predictions for contraction, relaxation and final bolus location separately. Look for the measurement shared by both models.',
  ], [
    'A normal traveling wave fits S. P specifically lacks the contraction that would produce this sequence.', 'The normal pressure drop indicates relaxation, as in P. S keeps the sphincter closed.', 'Loss of the wave matches P and conflicts with the intact propulsion in S.', 'Sustained sphincter pressure fits S. The normally relaxing sphincter in P would show a pressure drop.',
  ]],
}
