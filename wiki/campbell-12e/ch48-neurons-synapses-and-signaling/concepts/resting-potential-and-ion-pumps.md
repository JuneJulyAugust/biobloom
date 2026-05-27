---
id: resting-potential-and-ion-pumps
type: concept
title: Resting Potential and Ion Pumps
chapter: 48
learning_objectives:
  - Explain how the sodium-potassium pump and ion leak channels establish a neuron's resting potential.
  - Apply the Nernst equation to determine the equilibrium potential for a specific ion.
  - Describe the balance of chemical and electrical forces in generating a resting potential.
usabo_relevance: high
related:
  - neuron-structure-and-organization
  - action-potential-propagation
source_anchors:
  - "[book_page 1069]"
  - "[book_page 1070]"
  - "[book_page 1071]"
---

## Core Idea
The resting potential of a neuron (typically -60 to -80 mV) is established and maintained primarily by the active transport of $\text{Na}^+$ and $\text{K}^+$ ions via the sodium-potassium pump, and the differential permeability of the plasma membrane caused by continuously open $\text{K}^+$ leak channels.

## Why It Matters
A neuron must maintain a resting potential to act as a battery; this stored electrical potential energy is essential for the neuron to generate action potentials and transmit signals in response to stimuli.

## Prerequisites
- Active transport and the mechanism of the $\text{Na}^+$/$\text{K}^+$ pump.
- Diffusion and chemical concentration gradients.

## Mechanism / Process
1. **The Sodium-Potassium Pump**: Uses ATP to actively transport 3 $\text{Na}^+$ ions out of the cell for every 2 $\text{K}^+$ ions pumped into the cell. This creates steep concentration gradients: $\text{K}^+$ is high inside (140 mM) and low outside (5 mM), while $\text{Na}^+$ is low inside (15 mM) and high outside (150 mM).
2. **Leak Channels**: The resting membrane has many open $\text{K}^+$ channels ("leak channels") but very few open $\text{Na}^+$ channels. This means the membrane is highly permeable to potassium but weakly permeable to sodium.
3. **Equilibrium State**: $\text{K}^+$ diffuses down its concentration gradient to the outside. As positively charged $\text{K}^+$ ions leave, the interior of the cell becomes increasingly negatively charged (since large intracellular anions cannot cross the membrane). The electrical gradient (negative inside) begins to attract the positively charged $\text{K}^+$ back inside, opposing the chemical concentration gradient. When these two opposing forces balance, net diffusion stops, forming the resting potential.

## Must-Know Facts
- The equilibrium potential ($E_{\text{ion}}$) can be calculated using the Nernst equation. At $37^\circ\text{C}$, $E_{\text{ion}} = 62\text{ mV} \times \log\left(\frac{[\text{ion}]_{\text{outside}}}{[\text{ion}]_{\text{inside}}}\right)$.
- For $\text{K}^+$, $E_K = -90\text{ mV}$. For $\text{Na}^+$, $E_{Na} = +62\text{ mV}$.
- The actual resting potential of a mammalian neuron (-60 to -80 mV) is much closer to $E_K$ because there are many open $\text{K}^+$ channels and only a few open $\text{Na}^+$ channels. The slight permeability to $\text{Na}^+$ pulls the resting potential to be slightly less negative than $E_K$.

## Common Misconceptions
- **Misconception**: The resting potential requires equal concentrations of positive and negative ions inside the cell.
  - **Correction**: The resting potential arises from a net movement of a very small fraction of ions across the membrane, resulting in a tiny excess of negative charges inside the cell immediately at the membrane face, leaving the bulk concentrations relatively unchanged.
- **Misconception**: The sodium-potassium pump directly creates the large negative resting potential by pumping 3 positive charges out for every 2 in.
  - **Correction**: While it contributes slightly to the negative charge (electrogenic effect), the vast majority of the $-70\text{ mV}$ resting potential results from the diffusion of $\text{K}^+$ ions out through leak channels.

## Diagnostic Distractors
- Changing $\text{Na}^+$ concentration inside the cell to drastically alter resting potential (incorrect because the resting membrane is only slightly permeable to $\text{Na}^+$).
- Stating the Nernst equation output is the resting potential (it only gives the equilibrium potential for a *single* ion type, not the combined resting potential).

## Key Figures
- **Figure 48.6**: Summary of active transport by the sodium-potassium pump.
- **Figure 48.7**: The basis of the membrane potential, illustrating the selective permeability of $\text{K}^+$ leak channels.
- **Figure 48.8**: Modeling a mammalian neuron using an artificial membrane to understand $E_K$ and $E_{Na}$.

## Source Anchors
- (ch48, book_page 1069)
- (ch48, book_page 1070)
- (ch48, book_page 1071)

## USABO Angles
- USABO frequently asks quantitative questions using the Nernst equation or modified versions of it (like the Goldman equation). Know how manipulating extracellular $\text{K}^+$ (e.g., hyperkalemia) shifts $E_K$ and thus the resting potential.
- Expect questions predicting resting membrane potential changes if a specific toxin blocks the $\text{Na}^+$/$\text{K}^+$ pump (e.g., ouabain) or modifies leak channels.

## Related
- neuron-structure-and-organization
- action-potential-propagation
