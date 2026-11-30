# Navigation architecture review
Status: proposed, not approved for production.

Existing navigation.js already implements contextual breadcrumbs, sibling menus, keyboard Escape and tab-local history. academy-knowledge-map.html implements a separate learning-dependency graph. Preserve both until regression tests pass.

| ID | Alternatives | Proposed decision | Verification |
|---|---|---|---|
| R01 | tree / DAG / graph | typed graph, acyclic containment | reject containment cycles |
| R02 | single / multiple parent / facets | multiple parents | two routes resolve same ID |
| R03 | path / persistent ID | retain URLs, persistent IDs | existing deep links resolve |
| R04 | canonical / visited / context | validated context with canonical fallback | direct entry and back |
| R05 | hover / click / sidebar | native disclosure, hover enhancement | touch and keyboard |
| R06 | hex / grid / radial | interchangeable views | same edges in all views |
| R07 | manual / computed | curated edges first | trace every edge |
| R08 | untyped / typed | typed relations | reject unknown types |
| R09 | full graph / local / breadcrumb | local plus breadcrumb | find location from deep link |
| R10 | geometric / semantic zoom | defer pending prototype | compare task completion |
| R11 | dense / progressive | progressive disclosure | no inaccessible hidden links |
| R12 | duplicate / recontextualize | same object in different contexts | same URL identity |
| R13 | full text / facets / semantic | reuse existing search | regression query set |
| R14 | custom history / browser | browser navigation plus optional recent list | back/forward/reload |
| R15 | recommendations / curated routes | explainable curated routes | show reason for link |
| R16 | dynamic / stable coordinates | deterministic local order | repeat visits |
| R17 | desktop only / responsive | native disclosures on touch | narrow screen and keyboard |
| R18 | JSON / SQL / graph DB | static JSON or JS registry | no server dependency |
| R19 | auto / manual / reviewed | reviewed publication | no unapproved edges |
| R20 | overwrite / versioned | versioned registry | migration and rollback |

## Release gates
Inventory published routes; check all targets and fragments; verify containment DAG; distinguish learning prerequisites from thematic relations; test 320px width, light/dark, keyboard, touch, direct entry, back/forward, disabled storage, and no-JS fallback. Do not expose unpublished content. Do not merge until tested.

## Research limitation
This is an engineering review, not a completed systematic literature review. HECS remains unverified. All decisions are provisional.
