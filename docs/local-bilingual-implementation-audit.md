# Local Bilingual Implementation Audit

**Status: local implementation prepared for review; not fully runtime-tested.** No Git push, deployment, or external Sheet/API write was performed.

## Implemented locally

- Added a synchronous language bootstrap to all 13 top-level HTML pages. It reads `vm_preferred_lang_v1`, accepts only `hi`/`en`, sets `lang` and `data-vm-lang` before page content, and marks English first paint pending until the local controller applies translations.
- Removed runtime MyMemory/fallback call references. The current renderer uses explicit English catalog fields or exact curated translations, omits unavailable English fields, and does not show a visible pending-translation marker. `vm:languagechange` is dispatched after the selected locale is applied.
- Added shared bilingual catalog parsing/selection/validation for name, description, features, category, unit, and status-note fields. The catalog page now uses that shared parser and rerenders when language changes; product details select locale-specific fields and rerender; cart and checkout summaries rerender; the cart toast refreshes while visible; field guides carry Hindi and English variants.
- Added the bilingual catalog schema and a read-only PowerShell CSV validator. Both are local; they do not write to the source spreadsheet or any API.
- Retained the existing local cache version bump to `vm_dynamic_products_v21` so older single-language cached records are not treated as bilingual.

## Static checks performed

- 13 HTML pages found; 13 bootstrap references: **PASS**.
- MyMemory and stale `vmScheduleSheetFallback` / `vmApplySheetFallback` references in shared JS: **0 matches**.
- Prohibited zoom restrictions (`user-scalable=no`, `maximum-scale`, CSS `zoom`): **0 matches**.
- WhatsApp links outside page footers: **0 matches**.
- Forbidden glossary terms in HTML/JS/CSS source (excluding validator rules): **0 matches**.
- Validator smoke test was attempted but could not execute under the current local shell policy (`Access is denied` even with a process-scoped execution-policy bypass). This is an environment limitation, not a passing test.
- Browser visual/interactive QA was not available in this session; JavaScript runtime behavior is therefore not certified here.

## Catalog-data limitation

An earlier read-only catalog audit snapshot contained 46 rows and 408 text values, with 301 values still containing Hindi after curated dictionary matching. The public source feed also has explicit English fields (including legacy aliases) that the local parser recognizes. Populate the explicit `*_hi` / `*_en` columns and run `tools/Validate-BilingualCatalog.ps1` against a local CSV export before treating every source row as complete.

## Backup and review boundary

The complete pre-edit source snapshot is at `_backups/pre-update-2026-11-30` (60 files, 1,794,057 bytes; backups and Git metadata excluded from that snapshot). The review ZIP is generated separately under `_backups` and excludes `_backups` and `.git` content. All current changes remain local and require human review before any future deployment or push.


> **नोट (2026-12-04):** इस ऑडिट नोट में 21 ऐतिहासिक संदर्भ के रूप में दर्ज है; वर्तमान ssets/js/config.js में सक्रिय कैश कुंजी **22** (m_dynamic_products_v22) है।



सक्रिय कैश कुंजी नोट (2026-12-04): यहाँ v21 ऐतिहासिक संदर्भ के रूप में दर्ज है; वर्तमान assets/js/config.js में सक्रिय कैश कुंजी v22 (vm_dynamic_products_v22) है।



## Addendum — 2026-12-04 language-switch fix

- Updated home and instruments product-card rendering to use the bilingual catalog fields for names, descriptions, categories, and features. Empty/loading states, filters, counters, and related-product cards now follow the selected language; related cards rerender when the language changes. The catalog table’s details cell now reads the localized description instead of an undefined variable.
- Removed the unused runtime pending-translation constant and added targeted English translations for remaining visible home/instruments copy. The schema note now states that missing English fields are omitted rather than shown as a placeholder.
- Headless Chromium checks used a read-only snapshot of the public catalog feed: Hindi → English → Hindi passed on home and instruments cards; product-related cards and catalog rows rendered in English without Devanagari; full-page English scans of `index.html` and `instruments.html` found no visible Devanagari except the intentional `हि` language-switch option. No uncaught page errors were reported.
- `node --check` passed for the shared JavaScript and changed inline scripts. No source/API/Sheet write, Git push, or deployment was performed; no credentials or tokens were added.
