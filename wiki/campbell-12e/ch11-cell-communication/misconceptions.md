---
type: misconceptions
title: "Chapter 11 — Misconceptions"
chapter: ch11
---

# Chapter 11 — Misconceptions

Reusable, chapter-scoped misconceptions for pillar-3 wrong-answer explanations. Each
entry names the error, the correction (with source anchor), the misconception family,
and the concept page(s) it affects.

## Overview, evolution, and signaling distance

<a id="stage-misassignment"></a>
### Assigning an event to the wrong signaling stage
Calling enzyme activation part of "reception," or ligand binding part of "response."
**Correction:** reception = ligand binds receptor; transduction = the relay that converts
the signal; response = the final cellular activity (enzyme catalysis, gene activation,
cytoskeletal change). (ch11, book_page 216) *Family: cause/consequence swap.*
Affects: [[concepts/cell-signaling-overview-and-evolution]].

<a id="paracrine-vs-endocrine"></a>
### Paracrine confused with endocrine
Treating a local regulator (growth factor) as a blood-borne hormone, or vice versa.
**Correction:** paracrine signaling is **local** — a secreted regulator acts on nearby
cells; endocrine/hormonal signaling is **long-distance** — hormones travel through body
fluids (often blood) to distant targets. (ch11, book_page 215) *Family: scale error.*
Affects: [[concepts/cell-signaling-overview-and-evolution]].

<a id="all-cells-respond"></a>
### Every cell exposed to a signal responds
**Correction:** only cells with the matching **receptor** detect and respond to a given
signal; epinephrine reaches all cells but acts only on those bearing its receptor. (ch11, book_page 215)
*Family: cause/consequence swap.* Affects: [[concepts/cell-signaling-overview-and-evolution]],
[[concepts/cellular-response-and-regulation]].

## Reception and receptors

<a id="receptor-location-by-solubility"></a>
### Receptor location independent of ligand solubility
Thinking water-soluble signals use intracellular receptors, or hydrophobic signals use
surface receptors. **Correction:** **water-soluble** signals cannot cross the membrane,
so they bind **cell-surface** receptors; **hydrophobic/small** signals (steroid, thyroid
hormones, NO) cross the membrane and bind **intracellular** receptors. (ch11, book_page 220)
*Family: structure/function swap.* Affects: [[concepts/signal-reception-receptors]],
[[figures/figure-11-8-cell-surface-receptors]].

<a id="g-protein-switch"></a>
### Reversed G-protein GDP/GTP switch
Thinking GDP-bound = active, GTP-bound = inactive. **Correction:** a G protein is **off
when GDP is bound** and **on when GTP is bound**; GTP hydrolysis to GDP turns it off
again. (ch11, book_page 218) *Family: direction reversal.*
Affects: [[concepts/signal-reception-receptors]], [[figures/figure-11-8-cell-surface-receptors]].

<a id="rtk-vs-gpcr-pathways"></a>
### RTKs and GPCRs activate the same number of pathways
**Correction:** a **receptor tyrosine kinase** can activate **many** signaling pathways
at once (multiple relay proteins bind its several phosphotyrosines), whereas a **GPCR**
typically triggers a single pathway. (ch11, book_page 219) *Family: structure/function swap.*
Affects: [[concepts/signal-reception-receptors]], [[figures/figure-11-8-cell-surface-receptors]].

<a id="ligand-vs-voltage-gated"></a>
### Ligand-gated and voltage-gated channels are the same
**Correction:** a **ligand-gated** ion channel opens/closes when a chemical ligand binds;
a **voltage-gated** channel opens/closes in response to a change in membrane voltage.
Different triggers, same kind of gated pore. (ch11, book_page 220) *Family: cause/consequence swap.*
Affects: [[concepts/signal-reception-receptors]].

## Transduction and phosphorylation cascades

<a id="transduction-single-step"></a>
### Transduction is always a single step
**Correction:** transduction is usually a **multistep pathway** of relay molecules; the
multiple steps allow amplification and provide many points of control. (ch11, book_page 221)
*Family: cause/consequence swap.* Affects: [[concepts/signal-transduction-cascades]].

<a id="kinase-vs-phosphatase"></a>
### Kinase and phosphatase do the same thing
Thinking both add phosphates, or both remove them. **Correction:** a **protein kinase**
**adds** a phosphate (from ATP); a **protein phosphatase** **removes** a phosphate. Their
balance is the molecular on/off switch. (ch11, book_page 222, book_page 223)
*Family: direction reversal.* Affects: [[concepts/signal-transduction-cascades]].

<a id="phosphorylation-always-activates"></a>
### Phosphorylation always activates a protein
**Correction:** phosphorylation changes a protein's shape and **usually** activates it,
but in some proteins it **inactivates** them; the effect depends on the specific protein.
(ch11, book_page 222) *Family: cause/consequence swap.*
Affects: [[concepts/signal-transduction-cascades]].

## Second messengers

<a id="second-messenger-is-protein"></a>
### Second messengers are proteins
**Correction:** second messengers are **small, water-soluble, non-protein** molecules or
ions (cyclic AMP, Ca²⁺) that spread the signal by diffusion. Relay enzymes are proteins;
the messengers they generate are not. (ch11, book_page 223) *Family: structure/function swap.*
Affects: [[concepts/second-messengers]].

<a id="calcium-cytosol-level"></a>
### Cytosolic calcium is normally high
**Correction:** the cytosol keeps Ca²⁺ **very low**; pumps export it from the cell and
import it into the **ER**, so extracellular and ER stores are far higher. This gradient is
why a small release is a large signal. (ch11, book_page 224) *Family: direction reversal.*
Affects: [[concepts/second-messengers]].

<a id="cholera-toxin-effect"></a>
### Cholera toxin turns the G protein off
**Correction:** cholera toxin **locks the G protein on** (it can no longer hydrolyze GTP),
so adenylyl cyclase runs continuously, cAMP stays high, and intestinal cells dump salts
and water → severe diarrhea. (ch11, book_page 224) *Family: direction reversal.*
Affects: [[concepts/second-messengers]].

<a id="calcium-source"></a>
### Signaling calcium comes only from outside the cell
**Correction:** in the IP₃ pathway, the released Ca²⁺ comes primarily from the **ER**:
phospholipase C makes IP₃, which opens an **IP₃-gated Ca²⁺ channel in the ER membrane**.
(ch11, book_page 225) *Family: structure/function swap.* Affects: [[concepts/second-messengers]].

## Cellular response and regulation

<a id="no-amplification"></a>
### One ligand produces one product
**Correction:** enzyme cascades **amplify** — each active enzyme acts on many substrate
molecules, so a few epinephrine molecules release **hundreds of millions** of glucose
molecules. (ch11, book_page 227) *Family: scale error.*
Affects: [[concepts/cellular-response-and-regulation]].

<a id="same-signal-same-response"></a>
### The same signal must give the same response everywhere
**Correction:** the response depends on the cell's **particular set of relay and response
proteins**; epinephrine makes a liver cell break down glycogen but makes a heart cell
contract faster. (ch11, book_page 227, book_page 228) *Family: cause/consequence swap.*
Affects: [[concepts/cellular-response-and-regulation]].

<a id="no-termination"></a>
### Signals do not need to be turned off
**Correction:** each step must be **reversible and short-lived**; receptors revert as
ligand falls, G proteins hydrolyze GTP, phosphodiesterase degrades cAMP, and phosphatases
dephosphorylate kinases. A component stuck "on" (cholera) is pathological. (ch11, book_page 229)
*Family: cause/consequence swap.* Affects: [[concepts/cellular-response-and-regulation]].

## Apoptosis

<a id="apoptosis-vs-leakage"></a>
### Apoptosis spills cell contents like necrosis
**Correction:** apoptosis is **orderly** — the cell fragments into membrane-bound vesicles
that scavengers engulf, leaving no leakage. This contrasts with messy necrotic death that
releases contents and inflames neighbors. (ch11, book_page 230) *Family: cause/consequence swap.*
Affects: [[concepts/apoptosis]].

<a id="ced9-role"></a>
### Ced-9 promotes apoptosis
**Correction:** **Ced-9 is a brake** — it **inhibits** apoptosis when no death signal is
present. A death signal **inactivates Ced-9**, freeing Ced-4 to activate the Ced-3 caspase.
(ch11, book_page 230) *Family: direction reversal.* Affects: [[concepts/apoptosis]].

<a id="apoptosis-triggers"></a>
### Apoptosis is triggered only from outside the cell
**Correction:** cells integrate **external** signals (death-ligand at a surface receptor)
**and internal** signals (irreparable DNA damage from the nucleus, excessive protein
misfolding in the ER). (ch11, book_page 231) *Family: cause/consequence swap.*
Affects: [[concepts/apoptosis]].

<a id="cytochrome-c-dual-role"></a>
### Cytochrome c only works in respiration
**Correction:** the same mitochondrial **cytochrome c** that carries electrons in the
electron transport chain becomes a **death factor** when released into the cytosol,
triggering caspase activation. (ch11, book_page 230) *Family: structure/function swap.*
Affects: [[concepts/apoptosis]].
