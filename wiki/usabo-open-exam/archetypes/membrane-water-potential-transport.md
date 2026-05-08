# Membrane Potential, Water Potential, And Transport Direction

| Field | Value |
| --- | --- |
| Slug | `membrane_water_potential_transport` |
| Primary subtopic | `membrane_transport_osmosis_electrochemical_gradients` |
| Secondary subtopic | `plant_tissues_xylem_phloem_water_transport` |
| Typical reasoning tags | `quantitative_calculation`, `mechanism_perturbation` |

## Abstract Mechanism

Predict the direction of net flux from the algebraic sum of components: solute concentration, hydrostatic pressure, and (for ions) membrane potential. The archetype binds three related calculations under one decision rule:

- Water potential ψ = ψ_s + ψ_p (with ψ_s ≤ 0 and ψ_p typically ≥ 0). Water moves from high to low ψ.
- Osmosis between two compartments: net flux toward the higher solute concentration when the membrane is water-permeable but solute-impermeable.
- Electrochemical gradient: ions move along the sum of concentration gradient and membrane-potential force; Nernst equation defines equilibrium potential.

## Required Prior Knowledge

- Water-potential decomposition and sign conventions.
- Osmotic-pressure relation Π = iMRT where applicable.
- Nernst equation E = (RT/zF) ln([out]/[in]); approximate values for major ions in animal cells.
- Goldman/Donnan equilibrium when multiple permeable ions are present.
- Active vs passive transport; symport/antiport coupling.

## Typical Prompt Setup

- Two compartments with stated solute concentrations and pressures, or a cell with stated ion concentrations and membrane potential.
- The question asks which direction net flux occurs, or what membrane potential drives equilibrium.
- A Roman variant lists four claims about flux direction across distinct cells or tissues.

## Correct-Answer Logic

1. Compute ψ for each compartment if water flow is asked. Move water from high ψ to low ψ.
2. For an ion, compute Nernst equilibrium potential. Compare with the actual membrane potential.
3. If actual Vm − E_ion is positive, the driving force on a cation is outward; on an anion, inward. Reverse for negative.
4. Account for active pumps if the ion's flux must be sustained against its electrochemical gradient.

## Distractor Families

- Reading water potential as a scalar magnitude rather than an algebraic sum.
- Reversing direction when osmotic and pressure components conflict.
- Ignoring sign of membrane potential when computing driving force.
- Picking equilibrium at concentration equality without considering potential.
- Treating active transport as direction-only without ATP cost.

## Difficulty Knobs

- Mix water-potential and ion-flux questions in one stem.
- Provide compartments where ψ_s and ψ_p oppose each other.
- Hold one ion at equilibrium and ask which direction another ion flows.
- Add a pump perturbation and ask the new steady-state flux direction.

## Safe Original Variants

- Two plant cells with stated solute and pressure; ask water-flow direction.
- Animal cell with paraphrased Vm and ion concentrations; ask which ions are above their equilibrium.
- Cotransport scenario where blocking the primary pump reverses secondary transport.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
