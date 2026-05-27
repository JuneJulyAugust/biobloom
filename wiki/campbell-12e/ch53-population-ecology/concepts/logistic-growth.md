---
id: logistic-growth
type: process
title: "Logistic Population Growth"
chapter: "53"
learning_objectives:
  - Apply the logistic growth equation.
  - Define carrying capacity ($K$).
usabo_relevance: high
related:
  - exponential-growth
  - density-dependent-regulation
source_anchors:
  - "[book_page 1198]"
  - "[book_page 1199]"
---
## Core Idea
The logistic model incorporates carrying capacity ($K$) to describe how the per capita growth rate decreases as a population size approaches the environmental limit, resulting in an S-shaped (sigmoid) curve.

## Why It Matters
It provides a realistic baseline for population dynamics where resources are finite, and forms the mathematical basis for sustainable harvest estimates and conservation of endangered species.

## Prerequisites
- Exponential growth model.

## Mechanism / Process
- The equation is $dN/dt = rN[(K - N)/K]$.
- $(K - N)/K$ represents the fraction of the carrying capacity still available for population growth.
- When $N$ is small, $(K - N)/K$ is close to 1, and growth resembles exponential growth.
- As $N$ approaches $K$, $(K - N)/K$ approaches 0, and the growth rate slows. When $N = K$, growth stops.
- The highest absolute addition of individuals ($dN/dt$) occurs at intermediate population sizes (typically $N = K/2$).

## Must-Know Facts
- Produces an S-shaped (sigmoid) curve.
- Real populations often overshoot $K$ temporarily due to delays in biological responses (e.g., using stored energy to reproduce) before experiencing a die-off.

## Common Misconceptions
- See [Carrying Capacity](../misconceptions.md#carrying-capacity) and [Logistic Growth Limit](../misconceptions.md#logistic-growth).

## Diagnostic Distractors
- Asserting the maximum number of individuals is added when the population is largest (it's actually at $K/2$).

## Key Figures
- `page_1198_fig_1.png` (Logistic vs exponential growth curves)
- `page_1199_fig_3.png` (Daphnia overshoot graph)

## Source Anchors
- (ch53, book_page 1198)
- (ch53, book_page 1199)

## USABO Angles
- Calculating $dN/dt$ given $r, N, K$.
- Recognizing the point of maximum growth rate (inflection point).

## Related
- [Exponential Growth](exponential-growth.md)
- [Density-Dependent Regulation](density-dependent-regulation.md)
