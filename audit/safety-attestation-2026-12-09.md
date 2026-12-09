# Safety-critical attestation / hold — 2026-12-09

Scope of completed source screening: Documents workspace and its 40 registry records at branch fix/documents-batch-qa-20261209. This is NOT a certification of ENJIGIRLING, a project, a structure, a person or equipment. No independent qualified expert review has been obtained. None of the 40 records is approved for operational use. Public deployment of the new restrictions has not been confirmed.

## Risks and required containment

| Risk ID | Severity | Failure mode | Control in this branch | Residual risk / acceptance |
|---|---|---|---|---|
| S01 | P0 | A keyword match is mistaken for legally applicable standards | Bibliography-only, each record BLOCKED; exact clause and independent project approval absent | No automated technical approval; complete scope review required |
| S02 | P0 | Door access security is mistaken for safe evacuation | ГОСТ Р 51241 scope separated from fire/evacuation; 123-ФЗ art. 6 and СП 1.13130 candidate references | Require actual building and egress design; never infer compliance |
| S03 | P0 | Construction norm used to plan work on any bridge | СП 46 limited to scope; unconfirmed ГЭСН bridge index link removed | Require project, bridge operator constraints, work plan and specialist review |
| S04 | P0 | Electrical/fire/height operation performed from non-specific reference | No automated settings, work instructions, limits or safe-work permission; explicit permitted-use banner and draft marking | Site is not a substitute for project-specific safety documentation |
| S05 | P0 | Generated act/TZ looks approved | Public act/TZ download fail-closed, preview only; all document types carry draft notice; no override checkbox | Human approval process not implemented. User can edit drafts outside product; no technical approval claimed |
| S06 | P1 | Cost estimate mistaken for normative estimate | XLSX commercial-only heading; no automatic normative coefficient | Validate pricing scope independently |
| S07 | P0 | Obsolete or inaccessible normative document treated as current | Conflicting and restricted editions labelled; unsupported direct link removed | Obtain current full texts, amendments and independent verification |
| S08 | P0 | Regression accidentally restores unrestricted export | Unit policy tests, actual file assertions, browser blocked-download test added | Native CI and public smoke not yet verified |
| S09 | P0 | Other engineering pages assumed attested from this audit | Separate site-wide scope and AGENTS safety policy | Whole-site claim-level audit and independent review remain open |

## Registry screening — per record

"card_and_scope_read" = official card and scope read, not complete normative text; "article_read"/"section_read" = limited passage read, not whole document. "secondary" = third-party source, not official verification. Search results alone do not establish current edition. None of these statuses is sufficient for operational approval.

| ID | Source | Evidence level | Clause evidence | Technical approval |
|---|---|---|---|---|
| access | [ГОСТ Р 51241-2008](https://protect.gost.ru/gost/details/b6aab7df-fac3-40d3-8c34-42e037e737c5) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| video | [ГОСТ Р 51558-2014](https://protect.gost.ru/gost/details/7aa15ac5-0bcc-49e3-b9c3-0a9f25447a8e) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| electric | [СП 76.13330.2016](https://protect.gost.ru/sp/details/e7468d76-0b61-4d89-b386-c3b2682caee5) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| earth | [ГОСТ Р 50571.5.54-2024](https://protect.gost.ru/gost/details/45fc74f0-6fce-4163-8982-f2a89c8d1792) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| fire | [СП 484.1311500.2020](https://protect.gost.ru/sp/details/e891a0d8-5003-42a3-8b86-682f26c69f6d) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| bridge | [СП 46.13330.2012](https://protect.gost.ru/sp/details/9b61b384-f44e-497e-aa3e-1832c75ddbb2) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| method | [421/пр](https://www.consultant.ru/document/cons_doc_LAW_362957/) | contents_read | NOT VERIFIED | BLOCKED |
| winter | [325/пр](https://www.consultant.ru/document/cons_doc_LAW_391837/6eaefe5dd2381c6144513da73cab01bb582005e5/) | access_restricted | NOT VERIFIED | BLOCKED |
| height | [782н](https://www.consultant.ru/document/cons_doc_LAW_371453/57cf502ba1b1b7847e4b21a6014b65c4576cd503/) | section_read | Раздел I, пп. 1–4 | BLOCKED |
| electricsafety | [903н](https://www.consultant.ru/document/cons_doc_LAW_372952/) | contents_read | NOT VERIFIED | BLOCKED |
| accessguide | [Р 064-2024](https://rags.ru/documents/prod/metodicheskie-rekomendacii/1/r.html) | secondary_copy_contents_read | NOT VERIFIED | BLOCKED |
| evac | [СП 1.13130.2020](https://protect.gost.ru/sp/details/9fdcb635-708c-4c67-81a7-83e6baad9ab3) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| voice | [СП 3.13130.2026](https://protect.gost.ru/sp/details/adbbe747-e283-43c0-bb61-0efd01572113) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| firepower | [СП 6.13130.2025](https://protect.gost.ru/sp/details/40528e45-0061-4e4f-816d-8789a254389f) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| cablefire | [ГОСТ 31565-2012](https://protect.gost.ru/gost/details/1ec12685-51c3-482f-aa46-84d87e03a378) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| pue | [ПУЭ](https://www.consultant.ru/document/cons_doc_LAW_98464/) | secondary_reference_read | NOT VERIFIED | BLOCKED |
| gesnm8 | [ГЭСНм 81-03-08-2022](https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html) | secondary_index_read | NOT VERIFIED | BLOCKED |
| gesnm10 | [ГЭСНм 81-03-10-2022](https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html) | secondary_index_read | NOT VERIFIED | BLOCKED |
| gesnm11 | [ГЭСНм 81-03-11-2022](https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html) | secondary_index_read | NOT VERIFIED | BLOCKED |
| gesnp2 | ГЭСНп 81-05-02-2022 | no_direct_source_established | NOT VERIFIED | BLOCKED |
| gesnp1 | ГЭСНп 81-05-01-2022 | source_access_failed | NOT VERIFIED | BLOCKED |
| gesn30 | ГЭСН 81-02-30-2022 | index_match_not_established | NOT VERIFIED | BLOCKED |
| gesn9 | [ГЭСН 81-02-09-2022](https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html) | secondary_index_read | NOT VERIFIED | BLOCKED |
| gesn1 | ГЭСН 81-02-01-2022 | source_access_failed | NOT VERIFIED | BLOCKED |
| gesn6 | ГЭСН 81-02-06-2022 | no_direct_source_established | NOT VERIFIED | BLOCKED |
| gesn15 | ГЭСН 81-02-15-2022 | no_direct_source_established | NOT VERIFIED | BLOCKED |
| overhead | [812/пр](https://www.consultant.ru/document/cons_doc_LAW_380545/) | revision_conflict_access_restricted | NOT VERIFIED | BLOCKED |
| profit | [774/пр](https://www.consultant.ru/document/cons_doc_LAW_376851/) | revision_conflict_access_restricted | NOT VERIFIED | BLOCKED |
| telecom | [СП 134.13330.2022](https://protect.gost.ru/sp/details/b8acbe38-84cc-4813-8b47-5807ef276d6c) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| fire-install | [ГОСТ Р 59638-2021](https://protect.gost.ru/gost/details/afb408c1-5af0-4e49-91c1-356ee2c4d610) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| voice-install | [ГОСТ Р 59639-2021](https://protect.gost.ru/gost/details/25e6e9dc-31c2-4660-8db7-45f530b36be0) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| extinguish-install | [ГОСТ Р 59636-2021](https://protect.gost.ru/gost/details/8b969bb8-fec5-4d77-947f-7427d59cf179) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| electric-test | [ГОСТ Р 50571.16-2019](https://protect.gost.ru/gost/details/92a6e7ce-18d4-4a2c-9e69-fdf1a34dc98e) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| design-docs | [ГОСТ Р 21.101-2026](https://protect.gost.ru/gost/details/17bc12e8-6579-4145-b141-56855e772e7f) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| pipe-mount | ГЭСНм 81-03-12-2022 | no_direct_source_established | NOT VERIFIED | BLOCKED |
| as-tz | [ГОСТ 34.602-2020](https://protect.gost.ru/gost/details/5876f733-ee91-431a-8cb6-9e02ea2436ac) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| as-test | [ГОСТ Р 59792-2021](https://protect.gost.ru/gost/details/60279c95-21dc-430c-bf2c-f626c588576e) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| as-stages | [ГОСТ Р 59793-2021](https://protect.gost.ru/gost/details/2899faee-25e2-4cd1-9f30-e7e01a4b9b8d) | card_and_scope_read | NOT VERIFIED | BLOCKED |
| law-building | [384-ФЗ, статья 15](https://www.consultant.ru/document/cons_doc_LAW_95720/4a26a6f92ff426799b232f66c99512b5d9ce6573/) | article_read | ст. 15, ч. 5–7 | BLOCKED |
| law-fire | [123-ФЗ, статья 6](https://www.consultant.ru/document/cons_doc_LAW_78699/f27fa3d38eeacc9ea8a5670722496031c7c0c297/) | article_read | ст. 6, ч. 1, 7 | BLOCKED |

Actual source findings: 384-ФЗ art. 15 parts 5–7 requires project-specific justification and approval of relevant supporting results; 123-ФЗ art. 6 conditions for fire conformity. ГОСТ Р 51241-2008 covers anti-criminal access control, not evacuation conformity. СП 1.13130.2020 has exclusions by object and building characteristics. СП 3.13130.2026 effective 01.06.2026 according to official card; СП 6.13130.2025 effective 29.06.2026. ГОСТ Р 21.101-2026 effective 01.04.2026. All claims remain limited to opened metadata/passages. Current source for 325/пр is access restricted; opened 812/пр and 774/пр pages show older revisions than search results, so current full text NOT VERIFIED. No exact clauses for these methodologies were approved.

## Wider site inventory / pending P0 review

README, AGENTS, engineering-lab-core.js, calculator-practical-core.js, engineer-calculators.js and tests/engineering-safety-matrix.cjs inspected in part. These files are evidence of existing modules and test vectors, not proof of domain safety. The following are NOT ATTESTED: electrical calculations (including voltage drop and power); maritime navigation/fuel/displacement; material and process guidance; robotics and measurement simulations; educational tasks/academy; all other published engineering claims and external references. A resistive-only voltage drop model is visible in calculator-practical-core.js; it does not by itself justify conductor sizing or protection selection. The maritime test vectors do not certify seaworthiness, navigation or loading. Do not extrapolate this registry audit to these modules. Audit each formula, parameter, range, units, omitted effects, applicable sources and UI output against a claim-level matrix before any operational-use claim.

## Required evidence to approve a technical decision

Stable claim ID; route/export; hazard and consequence; intended use and prohibited use; exact source URL and version; effective date and amendments; full relevant source clause including exceptions; project/installation context; applicability and legal basis; units and assumptions; independent benchmark calculation or test; named qualified human reviewer and dated decision; evidence reference; invalidation triggers. Missing evidence = BLOCKED. Any applicable statutory approval or project expertise remains outside this software. No checkbox, model response or green build replaces it.

## Release gate

Technical attestation: BLOCKED. Commercial-draft-only functionality is a separate release decision; confirm unit, file, browser and public smoke tests for exact commit. Do not deploy the batch as an attested engineering system. Public access attempts to enjigirling.ru/document-builder.html and estimate-matrix.html failed from this research environment; this does not prove that the site is down. Existing production version may still lack restrictions. Prior releases were not fully accepted. No full-site safety assurance or legal certification is claimed.

## Additional model screening, 2026-12-09

- Exact source snapshot `2debcdaf101ed4eb79b817cb7098ea1142b28062`: executed 2,724 saved non-default reference cases for 734 atlas models, 2,788 comparisons, zero mismatches; 734/734 default examples returned finite results. Browser namespace V8 execution, not a browser UI, Node CI, or new independent expert review. Earlier stored review matrix is historical evidence only.
- Inventory `audit/technical-model-inventory-2026-12-09.json`: 734 atlas models in 34 groups and 32 exported calculation/helper functions from engineering-lab-core.js and calculator-practical-core.js. Conservative triage identifies 514 atlas models and 19 special functions as P0 candidates; no approval is granted by group or by a numerical PASS.
- Source snapshot `fc7cdfe98e6865d92cd38c164d42de04a874061c`: 816 structural/targeted arithmetic checks passed in V8 (model IDs, BLOCKED flags, zero-power-factor rejection, source example for TPC, unit conversion, DC example). Full Node hash gate, browser regression, Office rendering and deployment remain NOT VERIFIED. `tests/technical-attestation-gate.cjs` added to CI, not itself executed under Node in this session.
- Electrical: Schneider Electric, figure G29, https://www.electrical-installation.org/enwiki/Calculation_of_voltage_drop_in_steady_load_conditions — AC voltage-drop estimate omits reactive term in existing model. Explicit output warning and zero-PF rejection added; no conductor sizing approval.
- Maritime: Transport Canada 3.2.4–3.2.5 and 3.3, https://tc.canada.ca/en/marine-transportation/publications/tp-14609-study-guide-applicants-fourth-class-engineer-certificate-stcw-endorsement — TPC arithmetic checked, assumes locally constant waterplane; no stability or load approval. NIST Table 9, https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-5-units-outside-si — nautical mile and knot verified. IMO A.893(21) annex 1–3 read in extracted text; page screenshot failed, not a complete document audit.
- Rosstandart cards re-opened in this pass for access, electric, bridge, voice, firepower and electric-test. Scope confirmed at card level. For SP 6.13130.2025, approving order 1263 paragraphs 1–3 read: https://www.consultant.ru/document/cons_doc_LAW_524326/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/ . June 5 correction to clause 6.4 changes the condition on voltage and referenced conductors: https://www.consultant.ru/document/cons_doc_LAW_539113/ . An additional correction appeared in search, but its source page could not be opened; full amendment chain not verified. Do not rely on the uncorrected rule. Registry firepower entry remains BLOCKED.
- New safety warnings placed adjacent to atlas output and in practical calculation copy text. Marine outputs identified as teaching models. No claim that warnings by themselves prevent misuse. No full review of all other site technical claims or actual operating limits; no expert signatures. Release remains blocked.

## Site-wide continuation
- Current live data and JSON exports: 210 processes, 172 materials, 562 terms, 54 professions = 998 distinct record IDs; all inventoried with field coverage, no ID coverage gaps in the structural comparison. This does not verify each factual claim. See `audit/site-claim-inventory-2026-12-09.json`.
- 98 academy exercises + 6 introductory exercises: 104 independently recomputed arithmetic/logic answers matched, 107 assertions executed in V8 with an adapter for exact source contents. Subject-matter review and legal/normative applicability remain unverified.
- Robotics: 8 malformed input categories rejected (null, undefined, boolean, whitespace, hexadecimal, array, object), two valid cases reproduced. Measurement UI enum/timebase validation strengthened; no browser test yet. Added use limits to robotics output and process/material cards.
- Corrected two dictionary definitions in the source and six exports. TWI's friction-welding description supports joining without melting; 116-ФЗ art. 1 supports defining industrial safety as a protected state. See source-scoped correction records. The complete current legal edition was not verified. Knowledge generation --check reproduced exact outputs using a V8 filesystem adapter; 998 records and cross-links valid.
- ГОСТ ISO 12100-2013, ГОСТ Р 60.1.2.2-2016 and ГОСТ Р 60.1.2.3-2021 scope cards opened. TR TS 010/2011 art. 4 paras 1–7 checked against displayed original PDF pages 9–10; full amendment chain and project applicability not established. These are source candidates only, not operating authorization.
- Added immutable source fingerprints for atlas engines and UI (including implementation-only changes), current dataset and lesson source fingerprints, independent academy arithmetic tests, and draft-branch native QA trigger. Native CI result, physical tests, qualified human review and public deployment remain unverified. Technical approval BLOCKED. No safety claims for unaudited routes.
