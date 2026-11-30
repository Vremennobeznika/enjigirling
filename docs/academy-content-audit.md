# Academy content audit — 2026-11-30
Release status: BLOCKED pending content revision and independent verification.
Reviewed academy.html (98 exercises, 49 topics, blob 8b43d87845566b6cc062da4a3095c0a62f550772) and engineering-lessons.html (6 exercises, 3 topics). Total 104 exercises, 52 topics. Editorial assessment, not accreditation.

- replace: 21 topics — E04 E10 A04 A07 A08 A10 A11 A12 C02 C06 C08 C09 C10 M03 M10 Q02 Q05 Q06 Q07 Q08 Q10
- deepen: 21 topics — E03 E06 E08 E09 A01 A02 A05 A06 A09 C04 C05 C07 M02 M04 M05 M06 M07 M08 Q01 Q03 Q09
- foundation: 9 topics — E01 E02 E07 A03 C01 C03 M01 M09 Q04
- merge: 1 topics — E05

## Defects
A11 tests addition/subtraction instead of change control; A07 repeats the answer supplied in the prompt; A04 tests endpoint scaling instead of diagnosis; A10 and Q05 count records rather than assess evidence; C02 and C09 count revisions or links rather than reconstruct configuration history; M03 sums time instead of analyzing a process window; M10 calculates mass without comparing material constraints; Q07 and Q08 count hypotheses or events without testing causal claims. E04 does not assess resolution; E05 duplicates unit conversion. E10/A12/C10/Q10 are not integrated cases.

## Acceptance gates
1. Explicit observable competence per topic and alignment of every task to it.
2. Foundation drills marked as such; no arithmetic-only task masquerading as process competence.
3. Applied scenario and independent transfer task; integrated cases require multiple linked decisions.
4. State assumptions, units, evidence and decision rules; no operational authorization implied.
5. Verify reference actually supports the concept; separate author-designed examples from standards.
6. Independent worked solution and adversarial ambiguity check.
7. Support structured decisions, multiple-choice and evidence selection, not only scalar numeric inputs.
8. Regression test answer validation, accessibility, progress, navigation and existing anchors.
9. Separate beginner practice from competency assessment. No release until all gates verified.

No source verification or browser regression has been completed in this audit. Main branch unchanged.
