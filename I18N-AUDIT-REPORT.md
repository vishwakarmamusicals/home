# Vishwakarma Musicals — Bilingual i18n Root-Cause Audit

**Scope:** Full audit and repair of the static bilingual website archive. Hindi remains the first-visit default; English is selectable. This report and the verifier are included in the repaired project ZIP.

## Executive summary

The original archive had a fragile exact-string translation layer, 23 duplicate dictionary keys (24 excess definitions), 14 conflicting duplicate definitions, 16 unmatched Hindi-containing HTML text/attribute outputs, five mixed Hindi/Latin HTML outputs, and a syntax error in an inline `downloads.html` print/download script. Static HTML also contained untranslated description metadata and dynamic catalog copy that did not have complete English counterparts. The table/data renderers and status lookup had separate locale-dependent behavior that could become stale after a language change.

The repaired build consolidates the dictionary, adds normalized and explicit locale-aware translation, guards against partial translations that would leave mixed output, observes runtime DOM changes, adds robust catalog fallbacks, and makes status results rerender from locale-neutral state. The verifier now reports zero duplicate keys, zero mixed dictionary values, zero unmatched HTML outputs, and zero mixed HTML outputs. Browser checks exercised the language switch, dynamic insertion and text mutation, catalog rerendering, status errors and API status values, and all 14 HTML routes at a mobile viewport.

## Root causes found and repaired

1. **Duplicate and conflicting object-literal keys.** JavaScript silently keeps only the last value for a repeated property. The original map had 23 repeated keys, including 14 where the English values disagreed. Results depended on source order and later edits could overwrite an earlier translation without warning.
2. **Exact-string coupling.** Lookup depended on source text matching a key exactly. Harmless whitespace, HTML entities, punctuation variants, and formatting changes prevented matches. Partial substring replacement could translate only part of a phrase and leave Hindi fragments in the English result.
3. **Missing coverage on static nodes and attributes.** Thirteen pages had Hindi-only `meta` description content; the old runtime did not translate the `content` attribute. The product breadcrumb also had an untranslated `aria-label`. The catalog and downloads intro/list copy had no complete English entry.
4. **Dynamic HTML/JavaScript coupling.** Catalog table rows, source notes, status results, and print/download content are produced or replaced by JavaScript after the initial HTML translation pass. A language change during or after rendering could leave stale-language output. The catalog’s legacy fallback could reuse Hindi text as English; status lookup stored some errors in only the language active when the request failed.
5. **Malformed inline script.** In `downloads.html`, a multiline CSS block was placed inside a quoted JavaScript string, so the card-download handler did not parse. The code now uses a template literal and retains the generated card’s styling.
6. **Copy and terminology defects.** The English Jheeka description called the instrument a hammock and the Bellows copy called the bellows a mouthpiece. A proprietor translation added an unverified “35+ years of experience” claim. These were corrected; the proprietor name is consistently rendered as Tulsidas Vishwakarma in English. A smart-wrap phrase split the GSTIN line and was corrected. Redundant bilingual brand naming in the privacy copy was removed.

### Architecture changes

- Translation lookup normalizes whitespace, common HTML entities, Unicode punctuation, and equivalent dash/quote forms while preserving exact dictionary keys and exact-key priority.
- Explicit `data-i18n-hi` / `data-i18n-en` locale pairs are supported. Text, eligible attributes, and metadata `content` are handled; individual nodes can specify translated-attribute behavior.
- English-mode partial replacements are rejected when they would leave Hindi behind; this prevents mixed-language fragments rather than silently accepting incomplete translations.
- Translation runs on DOM readiness, the `vm:languagechange` event, and a debounced `MutationObserver`, while ignoring script/style/code/pre-like content and controlled dynamic result regions.
- First visit defaults to Hindi. The saved preference is respected thereafter and language state is shared through the root document attributes.
- Catalog rendering now avoids Hindi-as-English fallbacks, keeps locale-specific names/descriptions/categories/units, and rerenders cached rows and bilingual source notes on language changes.
- Status result strings keep Hindi and English forms in state and render using the current locale. Both mapped status codes and error results rerender on `vm:languagechange`.
- `scripts/verify-i18n.mjs` provides deterministic CLI checks for JavaScript and inline-script syntax, duplicate/conflicting dictionary keys, mixed dictionary values, and missing English coverage / mixed outputs across HTML.

## Baseline unmatched HTML outputs

The untouched archive contained 16 Hindi-containing outputs that were unmatched by the legacy translator. Thirteen were `meta[description] @content` values, one on each of: `about.html`, `cart.html`, `catalog.html`, `checkout.html`, `contact.html`, `disclaimer.html`, `downloads.html`, `index.html`, `instruments.html`, `privacy-policy.html`, `product.html`, `terms-and-conditions.html`, and `workshop.html`. The remaining three were:

- `catalog.html`: `Harmonium, Dholak, Tabla, Jheeka, Manjira, Bansuri, Traditional Wooden Damru तथा Amanganj कार्यशाला की मरम्मत और ट्यूनिंग सेवाओं की लाइव सूची।`
- `downloads.html`: `स्केल चेंजर Harmonium, Dholak, Tabla, Jheeka, Manjira, Bansuri तथा Amanganj कार्यशाला की मरम्मत सेवाओं की लाइव सूची।`
- `product.html @aria-label`: `ब्रेडक्रम्ब`

All 13 descriptions now have complete locale coverage; catalog/downloads copy has explicit English text; and the breadcrumb has an English label.

## Original duplicate translation keys

All 23 duplicate keys are listed below. “Conflicting” means the original property appeared more than once with different English values; the other duplicate definitions happened to be identical but were still order-sensitive source clutter.

| Original key | Original definitions conflicted? |
|---|---|
| `वाद्य यंत्र` | No |
| `संपर्क व दुकान` | No |
| `कैटलॉग` | No |
| `भाषा चुनें` | Yes |
| `वाद्य सूची लोड हो रही है...` | Yes |
| `वाद्य की जानकारी तैयार की जा रही है।` | Yes |
| `वाद्य विवरण और उपलब्ध जानकारी तैयार की जा रही है।` | No (three identical definitions) |
| `लकड़ी और सामग्री का सत्यापित विवरण हर वाद्य के व्यक्तिगत उत्पाद पृष्ठ पर देखें।` | Yes |
| `मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत` | No |
| `⏳ आधिकारिक कैटलॉग तैयार किया जा रहा है...` | No |
| `⏳ वाद्य यंत्रों की सूची तैयार की जा रही है...` | No |
| `⏳ कार्यशाला सेवाओं की सूची तैयार की जा रही है...` | Yes |
| `सभी वाद्यों की लकड़ी और सामग्री का सत्यापित विवरण संबंधित उत्पाद पृष्ठ पर देखें।` | Yes |
| `हर वाद्य की लकड़ी और सामग्री का सत्यापित विवरण उसके व्यक्तिगत उत्पाद पृष्ठ पर देखें।` | No |
| `मरम्मत या सुर मिलान के लिए अमानगंज कार्यशाला आने से पहले +91 97550 88022 पर कॉल करें।` | No |
| `विशेषज्ञता:` | Yes |
| `हमारी विरासत जानें →` | Yes |
| `प्रमुख वाद्य यंत्र संग्रह` | Yes |
| `लाइव वाद्य सूची लोड हो रही है...` | Yes |
| `सभी वाद्य यंत्र देखें →` | Yes |
| `1990 से हस्तनिर्मित परंपरा` | Yes |
| `सत्यापित GSTIN व MSME पंजीकरण` | Yes |
| `वाद्य खोजें` | Yes |

The old dictionary also contained four orphan/malformed keys that were removed: a malformed `replace(...)` expression accidentally used as a key, the English “hammock” description, `Sharp steel blades`, and an unused wood/material-detail English sentence. The repaired dictionary has no duplicate definitions.

## Before / after verification counts

The baseline was measured against a fresh extraction of the original ZIP using the verifier’s `--legacy` mode to reproduce legacy lookup behavior. The final column is the standard repaired-mode run. Both scans cover the same 14 HTML pages.

| Measure | Original archive | Repaired archive |
|---|---:|---:|
| Translation dictionary source properties | 782 | 756 |
| Effective translation keys | 758 | 756 |
| Duplicate keys | 23 keys / 24 excess definitions | 0 / 0 |
| Duplicate keys with conflicting values | 14 | 0 |
| Mixed Hindi/English dictionary values | 0 | 0 |
| Unmatched Hindi-containing HTML nodes/attributes | 16 | 0 |
| Mixed Hindi/Latin HTML outputs | 5 | 0 |
| JavaScript syntax | **Fail:** one malformed inline script in `downloads.html` | **Pass:** all 9 external JS/MJS files and all inline scripts |

The mixed-output count uses a deterministic Unicode-script check (Devanagari plus Latin letters); baseline examples included partially translated catalog/download copy and Hindi description metadata. Final zero means no scanned English output contains residual Devanagari and no Hindi-only output remains unmatched under the repaired coverage rules.

## Validation performed

- `node scripts/verify-i18n.mjs` — PASS: 14 HTML pages; 9 external JS/MJS files plus inline scripts; 756 dictionary keys; zero duplicates, mixed dictionary values, unmatched HTML outputs, or mixed outputs.
- Browser-tested the Hindi first-visit default, English toggle, return to Hindi, newly inserted Hindi content while English is active, mutated text-node content, and explicit locale attributes.
- Browser-tested normalized lookup with repeated whitespace, a non-breaking space, an HTML `&nbsp;` entity, and ellipsis-versus-three-period punctuation; all variants resolved to the intended English translation.
- Browser-tested status lookup error rendering and Hindi → English → Hindi persistence. A deterministic mock API response verified `PAYMENT_REVIEW` and `DISPATCHED` render as `भुगतान जाँच में` / `भेज दिया गया` in Hindi and “Payment under review” / “Dispatched” in English.
- Browser-tested cached catalog rows and source note in Hindi and English. All 14 HTML routes returned HTTP 200 at a 390-pixel mobile viewport; zero uncaught page JavaScript errors were observed.
- Preservation scan found no forbidden terminology and no AppSheet reference in HTML/JS. Every WhatsApp link remains inside the footer’s social-links group.
- `apps-script/Code.gs` is byte-for-byte identical to the original. SHA-256 before and after: `36979eec0c428f02ad4901cce3fee0fbbe997364758553bdc68d7395dda33608`.
- No backend, payment, or order-processing code was edited. `assets/js/config.js` is also byte-for-byte identical to the original.

## Changelog — modified and added files

**HTML localization and copy (13 files):** `about.html`, `cart.html`, `catalog.html`, `checkout.html`, `contact.html`, `disclaimer.html`, `downloads.html`, `index.html`, `instruments.html`, `privacy-policy.html`, `product.html`, `terms-and-conditions.html`, `workshop.html`. These add localized descriptions and/or explicit locale pairs for uncovered copy and attributes; `downloads.html` also repairs the inline download-card script.

**Frontend JavaScript (5 files):**

- `assets/js/vm-ui-v9.js` — consolidated translations, removed duplicate/orphan definitions, normalized lookup, explicit locales, safe all-or-nothing partial translation, debounced DOM updates, and smart-wrap/copy fixes.
- `assets/js/vm-lang-bootstrap.js` — Hindi-first preference initialization and root language state.
- `assets/js/catalog.js` — catalog name/description/category fallback and bilingual title rendering safeguards.
- `assets/js/catalog-page.js` — locale-safe table data, units, cached data, and source-note rerendering.
- `assets/js/status-lookup.js` — new frontend result renderer with locale-neutral error state and bilingual API status labels.

**Added audit/delivery files:** `scripts/verify-i18n.mjs` (deterministic verifier) and `I18N-AUDIT-REPORT.md` (this report). `apps-script/Code.gs` and `assets/js/config.js` were not modified.
