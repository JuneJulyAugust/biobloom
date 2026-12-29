import type { Replacement } from './profile-types'

export const mechanisms: Record<string, Replacement> = {
  'original-n-Q28': ['Animal physiology', [
    'After damage to the axons linking the hypothalamus to the posterior pituitary, the kidney still responds normally to circulating vasopressin. Assume the damage prevents release of the hormone into blood. Which prediction is **NOT** consistent with this isolated defect?',
    'At the same plasma hormone concentration, collecting ducts insert fewer water channels',
    'Vasopressin synthesis can continue in hypothalamic cell bodies',
    'A rise in plasma osmolarity can still excite hypothalamic neurons',
    'Less vasopressin reaches the kidney during water deprivation',
    'Urine is more dilute than in an unaffected individual with the same water intake',
    'A damaged axon separates the site of production from the site of secretion. Circulating hormone falls, so less water is reabsorbed. The key comparison holds the hormone concentration fixed. A normal kidney should then insert the usual number of channels, even if hormone delivery was poor before the comparison.',
  ], [
    'A second individual has high vasopressin and persistently dilute urine during water deprivation. Which defect better explains this pattern?',
    'Loss of kidney sensitivity', 'Loss of release from axon endings',
    'High blood hormone shows that release has occurred. Failure to conserve water despite that signal places the problem downstream.',
  ], [
    'Hypothalamic neurons make vasopressin and release it from their terminals in the posterior pituitary. It increases water permeability by recruiting aquaporin channels to the collecting duct surface.',
    'Mark the damaged link between synthesis and release. Now find the choice that would require an additional defect in the receiving tissue.',
  ], [
    'The cell bodies lie upstream of the axon damage.', 'Input to an osmosensitive neuron can remain intact when its output fails.',
    'Water deprivation can increase firing, but the signal cannot trigger normal release.', 'Low vasopressin reduces water recovery, so more water remains in the urine.',
  ]],
  'original-n-Q41': ['Genetics & evolution', [
    'Several isolated islands each receive 20 founding beetles from one large mainland population. Another island receives 200 founders from that same population. A marker allele starts at 40% on the mainland. Under a model with random sampling, no migration, no mutation and equal reproductive success in expectation, which outcome is **NOT** possible?',
    'An island loses the allele entirely and it returns three generations later',
    'Two islands begin with different marker frequencies',
    'An island reaches fixation even though the marker gives no advantage',
    'An island starts above 40% and later drops below 40%',
    'A much larger founding sample starts closer to 40% than most small samples',
    'Drift samples copies already present. It can change allele frequency in either direction while both variants are present. Once every copy of an allele is gone, no parent can pass it on. Its return would require a source such as immigration or mutation, both excluded here.',
  ], [
    'An allele disappears from the adults but survives in dormant eggs. Can it appear in next year’s adults without immigration or mutation?',
    'Yes, a local copy survived', 'No, the adult count alone establishes loss',
    'A zero count among active adults can miss a reservoir in another life stage. Complete loss must include every source of future offspring.',
  ], [
    'Genetic drift is a change in allele frequencies caused by chance sampling across generations. A founder effect is sampling when a small group starts a population.',
    'Distinguish a rare event from an impossible event. In each scenario, ask where the next copy of the allele could come from.',
  ], [
    'Each group samples the mainland independently, so founders can differ.', 'Repeated sampling can leave only one variant even when selection is absent.',
    'The mainland proportion places no lower bound on later island frequencies.', 'Larger samples tend to vary less around the source frequency.',
  ]],
}
