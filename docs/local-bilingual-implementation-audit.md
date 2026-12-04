# Local Bilingual Implementation Audit

**Status: local implementation prepared for review; not fully runtime-tested.** No Git push, deployment, or external Sheet/API write was performed.

## Implemented locally

- Added a synchronous language bootstrap to all 13 top-level HTML pages. It reads `vm_preferred_lang_v1`, accepts only `hi`/`en`, sets `lang` and `data-vm-lang` before page content, and marks English first paint pending until the local controller applies translations.
- Removed runtime MyMemory/fallback call references and replaced unknown English output with the visible `English translation pending` marker. `vm:languagechange` is dispatched after the selected locale is applied.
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

The last available read-only catalog audit snapshot contained 46 rows and 408 text values, with 301 values still containing Hindi after curated dictionary matching. A fresh read-only CSV fetch failed in the prior session. Accordingly, the implementation deliberately surfaces missing English rather than claiming the existing source data is completely translated. Populate the explicit `*_hi` / `*_en` columns and run `tools/Validate-BilingualCatalog.ps1` against a local CSV export before treating the catalog as complete.

## Backup and review boundary

The complete pre-edit source snapshot is at `_backups/pre-update-2026-11-30` (60 files, 1,794,057 bytes; backups and Git metadata excluded from that snapshot). The review ZIP is generated separately under `_backups` and excludes `_backups` and `.git` content. All current changes remain local and require human review before any future deployment or push.


> **नोट (2026-12-04):** इस ऑडिट नोट में 21 ऐतिहासिक संदर्भ के रूप में दर्ज है; वर्तमान ssets/js/config.js में सक्रिय कैश कुंजी **22** (m_dynamic_products_v22) है।



सक्रिय कैश कुंजी नोट (2026-12-04): यहाँ v21 ऐतिहासिक संदर्भ के रूप में दर्ज है; वर्तमान assets/js/config.js में सक्रिय कैश कुंजी v22 (vm_dynamic_products_v22) है।

