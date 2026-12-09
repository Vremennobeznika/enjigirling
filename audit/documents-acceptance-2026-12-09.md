# Documents workspace — acceptance matrix and handoff (2026-12-09)

Scope: integrated document builder and commercial estimate. Baseline: main commit d4bb720b2a67938025c373c67ffa16135570ef61. Prior browser regression: 30 pass / 1 fail (new navigation item violated old expected menu count), run 48331794097. Prior production smoke: deployment verify failed stale/future MC price snapshot, run 48331793998. The MC price gate remains unchanged; do not extend expiry or invent a source date. No user data, passwords or prompts copied.

| ID | Priority | Requirement | Criterion and evidence | Status before final CI |
|---|---|---|---|---|
| D01 | P0 | Real financial values | Exact kopecks, reject nonnumeric/from/ranges/currency conflicts; tests/document-builder.cjs | NOT RUN |
| D02 | P0 | Estimate consistency | Import schema, total and scope validation; document-builder.spec.cjs | NOT RUN |
| D03 | P0 | Actual acceptance | Separate contract and act dates, numbers, acceptance, measured volume and signatory fields; negative and E2E tests | NOT RUN |
| D04 | P0 | Untrusted files | Invalid ZIP/DOCX, malformed JSON, sizes, XML escaping, no code execution, local-only processing | NOT RUN |
| D05 | P1 | Native Office output | Independent ZIP CRC/XML parsing, cached values and Decimal totals; tests/document-builder-ooxml.py. Office GUI opening/rendering remains separate | NOT RUN |
| D06 | P1 | Normative evidence | Registry match, negative cases; 38 records (28 linked, 10 candidate). Eight new official cards read; one piping collection candidate only. No universal commercial percentages or conformity claims | PARTIAL |
| D07 | P1 | Source traceability | Separate internal JSON; source classification where supplied; unclassified remains explicitly unknown; customer package excludes QA | NOT RUN |
| D08 | P1 | Regression | Existing navigation destinations plus one approved Documents entry; validate exact route list, not fewer checks | NOT RUN |
| D09 | P1 | Compatibility | Chromium, Firefox, WebKit functional document tests and 320/390/1366 px smoke | NOT RUN |
| D10 | P1 | Offline | Generation after initial page load without network; no claim of offline reload | NOT RUN |
| D11 | P1 | Accessibility / UX | Labels, live errors, keyboard and mobile regression; physical devices, independent user research not executed | PARTIAL |
| D12 | P1 | Publication | CI for exact head SHA and fresh public smoke; existing MC freshness blocker must be resolved from actual source | BLOCKED |
| D13 | P1 | Document standards | ГОСТ Р 7.0.97-2025 section 3 layout guidance; article 9 of 402-FZ and FSBU 27/2021 section II reference/field checks. No full legal attestation | PARTIAL |
| D14 | P2 | Load/recovery | Limits 10 files, 8 MiB each, 24 MiB aggregate, 500 estimate positions; no benchmark or crash-recovery proof yet | PARTIAL |
| D15 | P2 | Formats | TXT, CSV text, JSON, DOCX; PDF/OCR and XLSX import not implemented. DOCX/XLSX/ZIP export supported subject to tests | PARTIAL |

Sources checked in this session: official cards for ГОСТ Р 59638-2021, 59639-2021, 59636-2021, 50571.16-2019, 21.101-2026, ГОСТ 34.602-2020, ГОСТ Р 59792-2021, 59793-2021; URLs in estimate-norm-registry.js. All 11 previous official card URLs opened; full normative text and project-specific applicability remain unverified. Formatting text section 3: https://legalacts.ru/doc/gost-r-7097-2025-natsionalnyi-standart-rossiiskoi-federatsii-sistema-standartov/ . Statutory reference and official formatting card in document-builder.html. Candidate norms are not priced or marked applicable automatically.

Run in checkout: node tests/document-builder.cjs; node tests/estimate-norm-registry.cjs; python3 tests/document-builder-ooxml.py; node scripts/all-checks.cjs; npx playwright test tests/document-builder.spec.cjs tests/estimate-matrix.spec.cjs tests/measurement-lab.spec.cjs; npx playwright test -c playwright.cross-browser.config.cjs. Use actual CI logs, not this checklist, to update statuses. No release without passing mandatory gates. Rollback: revert the new PR merge commit after identifying actual deployed SHA, preserve user files and legacy JSON. Next step: inspect final branch CI, resolve failures without weakening checks; verify public route after successful deployment. 
