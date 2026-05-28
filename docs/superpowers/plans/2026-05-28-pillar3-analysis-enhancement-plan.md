# Pillar 3 — Per-Question Analysis Enhancement Plan (2026-05-28)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enhance the existing analyses for all 1082 questions with broader concept coverage, vivid memory hooks, conversational clarity, explicit reasoning paths, and verified textbook references.

**Architecture:** Same as the initial pass, but applying the enhanced spec. The parent agent will direct a subagent (or use a script) to rewrite the `## Analysis` sections.

**Spec:** [2026-05-27-pillar3-per-question-analysis-design.md](../specs/2026-05-27-pillar3-per-question-analysis-design.md) (Updated 2026-05-28)

---

## Task 1: Re-Pilot 2024 Q01–Q10

**Files:**
- Modify: `wiki/usabo-open-exam/questions/2024/Q01.md` … `Q10.md`

- [ ] **Step 1: Re-analyze using the new spec**
Read the existing `## Analysis` and rewrite it to explicitly include:
- `Broader Concept:` alongside the `Rule:`.
- Vivid, associative memory hooks in the `Word roots / memory hooks` section.
- Conversational, simple language.
- Explicit `1. Deconstruct the stem`, `2. Identify the biological principle`, `3. Evaluate the options`, `4. Identify pitfalls`, `5. Conclude` steps in the reasoning walkthrough.
- Verification that `book_page` citations actually contain the stated facts.

- [ ] **Step 2: Commit and Stop for Review**
```bash
git add wiki/usabo-open-exam/questions/2024/Q0[1-9].md wiki/usabo-open-exam/questions/2024/Q10.md
git commit -m "feat(pillar3): enhanced 2024 Q1-Q10 pilot with broader coverage and deeper reasoning"
```
Present to the parent.

---

## Task 2: Scale Enhancement to All 1082 Questions

*(To be executed only after Task 1 pilot is approved.)*

- [ ] **Step 1: Orchestrate bulk processing**
Use Python script orchestrating the LLM, or chunk into batches via subagents (e.g., one year per subagent task).
- [ ] **Step 2: Verify and Commit**
Verify format consistency via `grep` for the new headers (`Broader Concept:`, `Deconstruct the stem:`, etc.).
