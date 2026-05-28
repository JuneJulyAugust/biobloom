# Pillar 3 — Per-Question Analysis Log

Resume anchor. Read the [pillar 3 spec](../superpowers/specs/2026-05-27-pillar3-per-question-analysis-design.md)
first, then this log. Progress = presence of `## Analysis` on a question page.

```bash
grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | wc -l
```

## Status
| Batch | Status | Notes |
| --- | --- | --- |
| 2024 Q1–Q10 (pilot) | done | full self-contained format |
| 2024 Q1–Q20 (rubric-first enhancement pilot) | done | added Core rule and Why this question is hard sections; toned hooks; standardized official-key caveat wording |
| All remaining questions (rubric-first enhancement scale) | done | first scale pass added Core rule and Why this question is hard to the remaining 1062 analyses; standardized official-key caveat wording where detected |
| All remaining questions (Q01-Q20-style deep enhancement scale) | done | second scale pass deepened What you need to know with Broader Concept/Rule bullets, added explicit roots/hooks, rebuilt five-step reasoning walkthroughs, and restored official question block fidelity |
| 2024 Q11–Q50 (year pass) | done | continued pilot format; flagged likely key/text issues in Q26, Q27, Q33, Q34 |
| Essentials sheets (all Campbell chapters) | done | 56 chapter quick references at `wiki/campbell-12e/ch*/essentials.md`; ch06 pilot preserved |
| 2023 Q1-Q10 | done | pilot completed and verified |
| 2023 Q11-Q50 (year pass) | done | completed and flagged several key conflicts (Q23, Q25, Q27, Q31, Q41, Q45) |
| 2022 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/extraction caveats (Q12, Q17, Q31, Q33, Q50) |
| 2021 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q11, Q16, Q25, Q36) |
| 2020 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q04, Q09, Q13, Q14, Q17, Q19, Q41) |
| 2019 Q1-Q47 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q05, Q17, Q20, Q22) |
| 2018 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q11, Q29, Q39) |
| 2017 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q04, Q12, Q16, Q40, Q43, Q44, Q48) |
| 2016 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q09, Q15, Q21, Q40, Q41, Q45, Q50) |
| 2015 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q02, Q11, Q14, Q33) |
| 2014 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q17, Q20, Q22, Q28, Q49) |
| 2013 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats and missing source key (Q08, Q10, Q27, Q28, Q29, Q30, Q33, Q45) |
| 2012 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q07, Q12, Q14, Q25, Q30, Q50) |
| 2011 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q01, Q08, Q12, Q25, Q29, Q30, Q36, Q47, Q49, Q50) |
| 2010 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q03, Q21, Q25, Q35, Q39, Q42, Q44, Q47, Q50) |
| 2009 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q01, Q02, Q05, Q21, Q22, Q23, Q26, Q30, Q33, Q41, Q43, Q45, Q49, Q50) |
| 2008 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q03, Q28, Q34, Q43, Q44, Q50) |
| 2007 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q14, Q38, Q49, Q50) |
| 2006 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q12, Q18, Q26, Q40, Q46) |
| 2005 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q04, Q07, Q21, Q38, Q44, Q45) |
| 2004 Q1-Q50 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q01, Q09, Q21, Q32, Q41, Q47) |
| 2003 Q1-Q35 (year pass) | done | full 2024-style pass with page citations; flagged key/text caveats (Q04, Q07, Q13, Q15, Q28, Q30, Q34) |

**Next action:** Parent review of the deep enhancement style across a few
representative years; then decide whether any year needs hand-tuned wording beyond
the parser-assisted deep pass.

## Teaching conventions
- Lead with **In plain words** (decode the stem) — she struggles to parse questions.
- Add **Core rule** immediately after plain-words decoding — one crisp rule that solves the question.
- **Formula-first**: hand over the rule/definition, don't derive (she's lost in textbook prose).
- Self-contained: define every term in stem/options inline.
- Add **Why this question is hard** after active recall — name the exam trap in one sentence.
- Prefer calm word roots and direct memory hooks over cute or brand-like hooks.
- Tone: clear, concise, accurate.
- If an official key or stem appears inconsistent with the biological rule, keep the official key visible and use an explicit **Official-key caveat** sentence.
