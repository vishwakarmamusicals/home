# Vishwakarma Musicals - Master Feature & Architecture Blueprint

- **Business:** Vishwakarma Musicals (Established 1990)
- **Proprietor & Solo Operator:** Tulsidas Vishwakarma
- **Address:** House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India
- **Phone:** +91 97550 88022
- **Email:** info@vishwakarmamusicals.in
- **Website:** https://vishwakarmamusicals.in
- **Hosting & Data Model:** GitHub Pages + Cloudflare CDN + Master Google Sheet + Google Apps Script + Delhivery One
- **Safety & Git Policy:** Read-Only default, timestamped backups under E:\_backups, and strictly NO PUSH without explicit user approval.

## 1. Zero-Duplication Architecture
- Shared Config & State (assets/js/config.js, assets/js/vm-lang-bootstrap.js): Single source of truth for contact details and Hindi <-> English state.
- Shared UI & Components (assets/css/main.css, assets/js/vm-ui-v9.js): Centralized styling, standard 100% browser zoom without CSS zoom hacks, and footer-only WhatsApp links beside social media icons.
- Catalog & Cart Modules (assets/js/catalog.js, assets/js/catalog-page.js, assets/js/cart.js): Google Sheet / Apps Script sync with fallback, bilingual rerendering, no public admin panel on the live site, and brief confirmation popup on Add to Cart (no slide-out cart drawer).

## 2. Core Pages & Workflows
- Storefront & Discovery: index.html, instruments.html, catalog.html, product.html
- Cart & Order Flow: cart.html, checkout.html (Google Apps Script + Delhivery One)
- Workshop & Downloads: workshop.html, downloads.html
- Trust, Legal & Contact: about.html, contact.html, privacy-policy.html, terms-and-conditions.html, disclaimer.html, CNAME, sitemap.xml

## 3. Mandatory Terminology & Display Rules
- Always write Near Hardaul Temple or हरदौल मंदिर के पास.
- Use only +91 97550 88022 and info@vishwakarmamusicals.in; keep WhatsApp links only in footers beside social icons; never put inquiry WhatsApp buttons on product cards.
- Always use धोंकनी (never धम्मन, भाथी, बेलो, बेलोज़), सफ़री हारमोनियम / सफ़री / Safri (never सफ़ारी / Safari), झीका / Jheeka (never झकोरा, झाकोरा, Jhakora), and पारंपरिक लकड़ी का डमरू (never काष्ठ डमरू).
- Never use रेडीमेड / readymade for workshop instruments; state wood/material details only when verified for that item; exclude dynamic years-of-experience text or डमरू/झांझ illustrations from signboards.
