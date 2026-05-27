---
id: action-potential-propagation
type: process
title: Action Potential Generation and Propagation
chapter: 48
learning_objectives:
  - Explain the roles of voltage-gated sodium and potassium channels in producing an action potential.
  - Describe the sequence of depolarization, repolarization, and hyperpolarization during an action potential.
  - Explain why action potentials propagate in one direction and how myelin increases conduction speed.
usabo_relevance: high
related:
  - resting-potential-and-ion-pumps
  - synaptic-transmission
source_anchors:
  - "[book_page 1073]"
  - "[book_page 1074]"
  - "[book_page 1075]"
  - "[book_page 1076]"
---

## Core Idea
An action potential is a massive, transient change in membrane voltage (all-or-none) that travels along an axon. It is driven by the sequential opening and closing of voltage-gated $\text{Na}^+$ and $\text{K}^+$ channels. As the action potential propagates, continuous regeneration prevents signal decay, and myelin sheaths (in vertebrates) accelerate this process.

## Why It Matters
Action potentials are the fundamental signals of the nervous system. By communicating through changes in action potential frequency, neurons encode and transmit information over long distances without loss of signal strength.

## Prerequisites
- Resting membrane potential and $E_{Na}$ vs $E_K$.
- The structure and function of voltage-gated ion channels.

## Process / Mechanism
1. **Resting State**: Most voltage-gated $\text{Na}^+$ and $\text{K}^+$ channels are closed. The resting potential is maintained by ungated leak channels.
2. **Depolarization**: A stimulus opens some gated $\text{Na}^+$ channels. $\text{Na}^+$ diffuses in, causing the membrane to depolarize.
3. **Rising Phase**: If depolarization reaches the threshold (often ~-55 mV), many voltage-gated $\text{Na}^+$ channels rapidly open in a positive-feedback loop. Massive $\text{Na}^+$ influx spikes the membrane potential towards $E_{Na}$ (+62 mV).
4. **Falling Phase**: Voltage-gated $\text{Na}^+$ channels undergo *inactivation* (an inactivation loop physically blocks the open channel pore). Simultaneously, voltage-gated $\text{K}^+$ channels (which are slower to open) fully open. $\text{K}^+$ rapidly flows out of the cell, repolarizing the membrane.
5. **Undershoot (Hyperpolarization)**: $\text{Na}^+$ channels remain inactivated and then close. $\text{K}^+$ channels remain open briefly after the resting potential is reached, driving the membrane potential closer to $E_K$ (-90 mV) than the usual resting level. The $\text{K}^+$ channels then close, restoring the resting state.

### Propagation and Conduction
- **One-way Travel**: Action potentials only move in one direction (towards synaptic terminals) because the membrane immediately behind the traveling wave of depolarization is in a **refractory period** (caused by inactivated $\text{Na}^+$ channels).
- **Conduction Speed Adaptations**:
  - **Axon Diameter**: Invertebrates often use giant, wide axons (up to 1 mm) which have less electrical resistance.
  - **Myelination**: Vertebrate axons are insulated by myelin sheaths (produced by oligodendrocytes in the CNS and Schwann cells in the PNS). Voltage-gated channels are clustered at gaps called **Nodes of Ranvier**. Depolarizing current jumps from node to node (saltatory conduction), vastly increasing speed.

## Must-Know Facts
- An action potential is an **all-or-none** event; intensity of a stimulus is encoded by the *frequency* of action potentials, not their *amplitude*.
- Graded potentials, unlike action potentials, vary in magnitude with stimulus strength and decay over distance.
- The absolute refractory period prevents backward travel of the signal.

## Common Misconceptions
- **Misconception**: The peak of the action potential reaches $E_{Na}$ exactly.
  - **Correction**: It approaches $E_{Na}$ but typically falls slightly short before repolarization begins.
- **Misconception**: Massive amounts of ions must exchange to produce an action potential.
  - **Correction**: The flow of charged particles during a single action potential involves far too few ions to significantly change the bulk concentration gradients of the entire cell.

## Diagnostic Distractors
- Stating that louder sounds or stronger muscle contractions are signaled by *larger* (taller) action potentials (they are signaled by more *frequent* action potentials).
- Stating that voltage-gated $\text{K}^+$ channels close *before* $\text{Na}^+$ channels during the action potential (they open and close slower than $\text{Na}^+$ channels, causing the undershoot).

## Key Figures
- **Figure 48.12**: The role of voltage-gated ion channels in generating the five stages of an action potential (Resting, Depolarization, Rising phase, Falling phase, Undershoot).
- **Figure 48.13**: Conduction of an action potential down an axon segment.

## Source Anchors
- (ch48, book_page 1073)
- (ch48, book_page 1074)
- (ch48, book_page 1075)
- (ch48, book_page 1076)

## USABO Angles
- Expect to analyze modified action potential graphs based on specific channel mutations or neurotoxins (e.g., tetrodotoxin blocks voltage-gated $\text{Na}^+$ channels, preventing the rising phase).
- Questions may test the concept of the refractory period limiting the maximum frequency of firing (as modeled by the duration of the action potential).

## Related
- resting-potential-and-ion-pumps
- synaptic-transmission
