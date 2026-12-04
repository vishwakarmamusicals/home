# Bilingual Catalog CSV Schema

This project reads a public catalog feed but does not write to it. Use a local CSV export for validation and review; never run a validator against a write endpoint.

## Required header fields

| Field | Meaning | Required |
|---|---|---|
| `sku` | Stable unique product/service code | Yes |
| `name_hi`, `name_en` | Hindi and English display name | Yes |
| `description_hi`, `description_en` | Short product/service description | Yes |
| `category_hi`, `category_en` | Category label | Yes |
| `features_hi`, `features_en` | Parallel feature lists; separate entries with `|` | Recommended for product rows with features |
| `unit_hi`, `unit_en` | Unit label | Optional pair; if one is supplied, supply both |
| `status_note_hi`, `status_note_en` | Availability/status note | Optional pair; if one is supplied, supply both |

The parser also recognizes `*_hindi` and `*_english` aliases, plus legacy `item name`, `category`, `short description`, and `key features` fields. Legacy combined names may be parsed for display, but are not a replacement for explicit bilingual columns in new or edited rows.

## Completeness and language checks

- Each active row must have both locale values for name, description, and category.
- English values must contain no Devanagari characters. The site uses explicit English catalog fields (or an exact curated translation where available); if English content is absent, it is omitted rather than displaying a pending-translation placeholder. Complete the English fields in the source catalog for full bilingual coverage.
- When features are maintained, the English list should have the same number of entries as the Hindi list and preserve meaning/order.
- Unit and status-note columns are optional, but must be supplied as a pair.
- Do not put SKU, price, or other operational data into descriptive translation fields.
- Keep prices and status active/inactive flags separate from translated text.

## Mandatory glossary checks

Reject or correct the following terms in all locale fields: `रेडीमेड`, `readymade`, `धम्मन`, `बेलो`, `बेलोज़`, `भाथी`, `सफ़ारी`, `Safari`, `झकोरा`, `झाकोरा`, `Jhakora`, `काष्ठ डमरू`, `Next to Hardaul Temple`, and `हरदौल मंदिर के बगल में`.

Use the approved forms: `धोंकनी`; `सफ़री हारमोनियम` / `सफ़री` / `Safri`; `झीका` / `Jheeka`; `पारंपरिक लकड़ी का डमरू` / `Traditional Wooden Damru`; and `Near Hardaul Temple` / `हरदौल मंदिर के पास`.

## Local validation

Run `powershell -ExecutionPolicy Bypass -File .\tools\Validate-BilingualCatalog.ps1 -Path .\path\to\catalog.csv`. The script reads the selected local file only and writes no files or external data.
