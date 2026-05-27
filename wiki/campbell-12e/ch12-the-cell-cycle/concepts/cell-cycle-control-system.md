---
id: cell-cycle-control-system
type: process
title: The Cell Cycle Control System — Cyclins, Cdks, and Checkpoints
chapter: ch12
source_anchors: [book_page 244, book_page 245, book_page 246, book_page 247]
figures: [page_0245_fig_1.png, page_0246_fig_1.png]
usabo_relevance: high
related: [cell-cycle-phases, cancer-and-loss-of-control]
learning_objectives:
  - Explain how cyclin-Cdk complexes (e.g., MPF) drive cell-cycle transitions and why cyclin concentration oscillates.
  - Describe the G1, G2, and M checkpoints and the signals each integrates.
  - Predict the consequence of failing a checkpoint (e.g., entering anaphase with unattached kinetochores).
prerequisites: [cell-cycle-phases]
---

## Core Idea
The cell cycle is run by a **control system** of oscillating molecules. **Cyclins**
fluctuate in concentration and bind **cyclin-dependent kinases (Cdks)**; the active
**cyclin-Cdk** complexes phosphorylate targets to drive transitions. The cycle is paused
at **checkpoints** (G₁, G₂, M) until internal and external "go-ahead" signals arrive. (ch12, book_page 245, book_page 246)

## Why It Matters
This is the molecular logic that times division and the system that **fails in cancer**.
The cytoplasmic-signal fusion experiments and the MPF/checkpoint mechanism are high-yield
and connect to [[../../ch11-cell-communication/concepts/signal-transduction-cascades]]. (ch12, book_page 244, book_page 246)

## Mechanism / Process
Evidence for cytoplasmic control (ch12, book_page 244, book_page 245):
- Fusing two cells showed cytoplasmic molecules drive transitions: an S-phase cell fused
  to a G₁ cell pushed the G₁ nucleus **immediately into S**; an M-phase cell fused to a
  G₁ cell forced the G₁ nucleus **immediately into mitosis** (spindle + condensation),
  even though its chromosomes were not duplicated. (ch12, book_page 244, book_page 245)

Cyclins and Cdks (the clock) (ch12, book_page 245, book_page 246):
- **Cdks** are present at roughly constant levels but are usually **inactive**; a Cdk is
  active only when bound to a **cyclin**, whose concentration rises and falls cyclically.
- **MPF** (M-phase-promoting factor) = a cyclin-Cdk complex that triggers passage through
  the **G₂ checkpoint** into mitosis. MPF phosphorylates targets that drive nuclear-
  envelope fragmentation, chromosome condensation, and spindle formation. (ch12, book_page 246)
- MPF then **switches itself off** during anaphase by triggering destruction of its own
  cyclin; the Cdk persists, inactive, until it binds new cyclin in the next cycle. (ch12, book_page 246)

Checkpoints (ch12, book_page 246, book_page 247):
- A **checkpoint** is a control point where stop/go signals can halt or advance the cycle.
  The three main ones are **G₁, G₂, and M**. Signals come from internal surveillance (was
  this step done correctly?) and from outside the cell (transmitted by signal transduction).
- **G₁ checkpoint** (often the most important): with a go-ahead signal the cell completes
  the cycle; without one it may exit into the nondividing **G₀** phase (where most body
  cells, including mature nerve and muscle cells, reside). (ch12, book_page 246)
- **M checkpoint**: anaphase will **not** begin until **all** kinetochores are attached
  to the spindle; unattached kinetochores keep sister chromatids together, then a
  regulatory complex activates **separase** to cleave cohesins — preventing missing/extra
  chromosomes. (ch12, book_page 246, book_page 247)
- Additional checkpoints exist (e.g., an S-phase DNA-damage checkpoint). (ch12, book_page 247)

## Must-Know Facts
- Cdks are constant but inactive; they need a **cyclin** partner to act. (ch12, book_page 245)
- MPF (cyclin-Cdk) drives the **G₂ → M** transition, then destroys its own cyclin. (ch12, book_page 246)
- Three main checkpoints: **G₁, G₂, M**; G₁ is usually most important. (ch12, book_page 246)
- Without a G₁ go-ahead, a cell exits to **G₀** (most body cells are in G₀). (ch12, book_page 246)
- The M checkpoint blocks anaphase until all kinetochores are attached. (ch12, book_page 246, book_page 247)

## Common Misconceptions
- Thinking Cdk levels oscillate (it's **cyclin** that does) — see [[../misconceptions#cyclin-vs-cdk-oscillation]].
- Thinking checkpoints only sense internal signals — see [[../misconceptions#checkpoints-internal-only]].
- Thinking G₀ cells have died or permanently exited — see [[../misconceptions#g0-is-dead]].
- Calling MPF a maturation factor that acts at G₁ — see [[../misconceptions#mpf-g2-checkpoint]].

## Diagnostic Distractors
- "Cdk concentration rises and falls to time the cell cycle."
- "Checkpoints respond only to molecules inside the cell."
- "A cell in G₀ is dead and can never re-enter the cycle."
- "MPF triggers the cell to pass the G₁ checkpoint."

## Key Figures
- Figure 12.14 Cytoplasmic-signal cell-fusion experiment (ch12, book_page 245):
  `figures/page_0245_fig_1.png`.
- Figure 12.16 MPF and the G₂ checkpoint (ch12, book_page 246): `figures/page_0246_fig_1.png`.

## Source Anchors
- (ch12, book_page 244, book_page 245) — cell-fusion experiments; cytoplasmic control.
- (ch12, book_page 245) — cyclins and Cdks; the clock; MPF naming.
- (ch12, book_page 246) — MPF at G₂ checkpoint; self-inactivation; checkpoint concept;
  G₁ checkpoint and G₀.
- (ch12, book_page 247) — M checkpoint (kinetochore attachment); separase; extra
  checkpoints; growth factors as external signals.

## USABO Angles
- Predict the cell-fusion outcome if phases were autonomous, not cytoplasm-driven (WHAT IF). (ch12, book_page 245)
- Explain how MPF passes the G₂ checkpoint (Concept Check 12.3). (ch12, book_page 250)
- Predict the result of ignoring the M checkpoint (aneuploid daughters). (ch12, book_page 247)

## Related
[[cell-cycle-phases]] · [[cancer-and-loss-of-control]] · [[mitotic-spindle]]
