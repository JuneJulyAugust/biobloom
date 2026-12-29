// Practice analogies. None of these publications is a claimed source of an exam item.
const structure = {
  label: 'AlphaFold 3 · Nature, 2024',
  url: 'https://www.nature.com/articles/s41586-024-07487-w',
}
const microRNA = {
  label: 'MicroRNA · Nobel Prize, 2024',
  url: 'https://data.nobelprize.org/resource/nobelprize/Physiology_or_Medicine/2024',
}
const stomata = {
  label: 'Heat and drought · Nature Plants, 2024',
  url: 'https://www.nature.com/articles/s41477-024-01859-w',
}
const atlas = {
  label: 'Single-cell maps · Nature Immunology, 2025',
  url: 'https://www.nature.com/articles/s41590-025-02267-8',
}
const tolerance = {
  label: 'Peripheral immune tolerance · Nobel Prize, 2025',
  url: 'https://www.nobelprize.org/uploads/2025/10/press-medicineprize2025.pdf#page=1',
}
const hemoglobin = {
  label: 'Fetal hemoglobin · FDA, 2023',
  url: 'https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease',
}

export const researchConnections: Record<string, [source: typeof structure, application: string]> = {
  'original-a-Q01': [structure, 'A predicted fold places Lys near Asp. Could the model alone prove the salt bridge stabilizes the protein? Proximity makes it plausible. The stability measurements provide the second line of evidence.'],
  'original-b-Q42': [microRNA, 'A microRNA can reduce translation. Would unchanged message and less protein prove that explanation? Faster protein breakdown gives the same snapshot. A measurement of new protein production separates the possibilities.'],
  'original-c-Q40': [stomata, 'Heat can favor open pores for cooling, while drought favors closure. How does this comparison isolate a third factor? Both sets of pores are closed, so water loss through the cuticle becomes visible.'],
  'original-d-Q01': [structure, 'A model places two side chains equally close to a phosphate. Distance alone cannot choose between them. Assign each side chain a charge at the stated pH before predicting attraction.'],
  'original-e-Q42': [structure, 'A predicted pocket fits a substrate. Can the partners meet? Put both in their cellular compartments first. A membrane can keep a perfect structural match apart.'],
  'original-f-Q20': [hemoglobin, 'Raising fetal hemoglobin can reduce sickling. Does this graph measure sickling? The vertical axis reports oxygen binding. You would need evidence about red cell shape to draw the second conclusion.'],
  'original-g-Q44': [tolerance, 'Regulatory T cells help restrain attacks on self. Loss of tolerance can contribute to pancreatic beta-cell loss. The question starts later in that chain, when low insulin changes the liver’s fuel supply.'],
  'original-h-Q13': [stomata, 'A pore can respond to both heat and water supply. What extra evidence would distinguish ordinary midday closure from CAM? Look for a rise in organic acids overnight.'],
  'original-i-Q34': [structure, 'A structure model can suggest a clash. To distinguish crowding from polarity, compare replacements that stay nonpolar but differ in size. The buried position makes that difference matter.'],
  'original-j-Q04': [structure, 'A structure shows sodium and sugar together inside a transporter. Does that tell you their direction of travel? Only the transport observations here distinguish moving together from exchanging places.'],
  'original-k-Q02': [microRNA, 'Some microRNAs accelerate message loss. If the half-life fell from six minutes to three, how much would remain at 18 minutes? Six halvings leave 1/64.'],
  'original-l-Q02': [structure, 'A model predicts normal ligand binding after a mutation. Which step is still untested? The extracellular pocket can remain intact while a missing chemical group prevents signaling inside the cell.'],
  'original-m-Q16': [microRNA, 'A microRNA can recognize a site in the 3′ untranslated region. A longer version of that region can change protein output while leaving every amino acid unchanged.'],
  'original-n-Q05': [atlas, 'An atlas can put markers in the same tissue. Does that put them in the same cells? Only a joint count at single-cell resolution answers the question here.'],
  'original-o-Q38': [structure, 'A model may show a bend near a substitution. To explain why, inspect the backbone. A lost hydrogen bond donor and greater rotational freedom are different mechanisms.'],
}
