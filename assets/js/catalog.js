window.VMCsv = {
  parse: function (csvText) {
    var rows = [];
    var row = [];
    var cur = "";
    var inQuotes = false;
    var text = String(csvText || "").replace(/^\uFEFF/, "");
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { cur += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { cur += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === ",") { row.push(cur); cur = ""; }
        else if (ch === "\r" && next === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; i++; }
        else if (ch === "\n" || ch === "\r") { row.push(cur); rows.push(row); row = []; cur = ""; }
        else { cur += ch; }
      }
    }
    if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (cell) { return String(cell).trim() !== ""; }); });
  }
};

function vmNormalizeHeader(str) {
  return String(str || "")
    .replace(/^\uFEFF/, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function vmEscapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

window.vmEscapeHtml = window.vmEscapeHtml || vmEscapeHtml;

function vmSafeImageUrl(raw) {
  try {
    var url = new URL(String(raw || ""), window.location.href);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && url.origin === window.location.origin)) return "";
    return url.href;
  } catch (e) {
    return "";
  }
}

function vmHasHindiName(value) {
  return /[\u0900-\u097F]/.test(String(value || ""));
}

function vmHasLatinName(value) {
  return /[A-Za-z]/.test(String(value || ""));
}

function vmCleanNamePart(value) {
  return String(value || "")
    .replace(/^[\s|•:;,\-–—()[\]]+|[\s|•:;,\-–—()[\]]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function vmNameMatchesLanguage(value, language) {
  var text = String(value || "").trim();
  if (!text) return false;
  return language === "en"
    ? vmHasLatinName(text) && !vmHasHindiName(text)
    : vmHasHindiName(text) && !vmHasLatinName(text);
}

function vmParseName(rawName) {
  var cleanFn = typeof sanitizeVMText === "function" ? sanitizeVMText : function (v) { return String(v || ""); };
  var full = cleanFn(rawName).replace(/\s+/g, " ").trim();
  if (!full) return { full: "", hindi: "", english: "", englishLine: "" };

  var parenMatch = full.match(/^(.*?)\s*\(([^()]+)\)\s*(.*)$/);
  if (parenMatch) {
    var outside = vmCleanNamePart(parenMatch[1] + " " + (parenMatch[3] || ""));
    var inside = vmCleanNamePart(parenMatch[2]);
    if (vmHasHindiName(outside) && vmHasLatinName(inside) && !vmHasHindiName(inside)) {
      return { full: full, hindi: outside, english: inside, englishLine: inside };
    }
    if (vmHasLatinName(outside) && vmHasHindiName(inside) && !vmHasLatinName(inside)) {
      return { full: full, hindi: inside, english: outside, englishLine: outside };
    }
  }

  var hindiIdx = full.search(/[\u0900-\u097F]/);
  var latinIdx = full.search(/[A-Za-z]/);
  if (hindiIdx !== -1 && latinIdx !== -1) {
    var hiSplit = hindiIdx < latinIdx
      ? vmCleanNamePart(full.slice(hindiIdx, latinIdx))
      : vmCleanNamePart(full.slice(hindiIdx));
    var enSplit = latinIdx < hindiIdx
      ? vmCleanNamePart(full.slice(latinIdx, hindiIdx))
      : vmCleanNamePart(full.slice(latinIdx));
    if (hiSplit && enSplit) {
      return { full: full, hindi: hiSplit, english: enSplit, englishLine: enSplit };
    }
  }

  return vmHasHindiName(full)
    ? { full: full, hindi: full, english: "", englishLine: "" }
    : { full: full, hindi: "", english: full, englishLine: "" };
}

function vmGetSingleLanguageName(rawName, language, fallback) {
  var product = rawName && typeof rawName === "object" ? rawName : null;
  var source = product
    ? (product.nameFull || product.nameHi || product.nameHindi || product.nameEn || product.nameEnglish || product.name || "")
    : rawName;
  var parsed = vmParseName(source);
  if (!parsed.full) return "";
  if (product) {
    if (product.nameHi || product.nameHindi) parsed.hindi = vmCleanNamePart(product.nameHi || product.nameHindi);
    if (product.nameEn || product.nameEnglish) parsed.english = vmCleanNamePart(product.nameEn || product.nameEnglish);
  }
  var activeLanguage = String(language || (document.documentElement.getAttribute("data-vm-lang") || "hi")).toLowerCase() === "en" ? "en" : "hi";
  var candidate = activeLanguage === "en" ? parsed.english : parsed.hindi;
  if (vmNameMatchesLanguage(candidate, activeLanguage)) return candidate;

  var controller = window.VM_LangController;
  if (controller && typeof controller.getTranslatedText === "function") {
    var translated = vmCleanNamePart(controller.getTranslatedText(parsed.full, activeLanguage));
    if (vmNameMatchesLanguage(translated, activeLanguage)) return translated;
  }

  if (activeLanguage === "en") return "";  var safeFallback = vmCleanNamePart(fallback);
  if (vmNameMatchesLanguage(safeFallback, activeLanguage)) return safeFallback;
  return "वाद्य यंत्र";
}

function vmRenderTwoLineTitleHtml(rawName) {
  var name = vmGetSingleLanguageName(rawName);
  return name ? '<span class="vm-card-name">' + vmEscapeHtml(name) + "</span>" : "";
}

function vmCategoryLabel(rawCategory, language) {
  var cat = String(rawCategory || "").toLowerCase().trim();
  var labels = {
    harmonium: ["हारमोनियम", "Harmonium"], dholak: ["ढोलक", "Dholak"], tabla: ["तबला", "Tabla"],
    flute: ["बांसुरी", "Bansuri"], folk: ["लोक वाद्य", "Folk instruments"],
    accessories: ["सहायक सामग्री", "Accessories"], modern: ["आधुनिक सुरीला वाद्य", "Modern melodic instrument"],
    service: ["मरम्मत / ट्यूनिंग सेवा", "Repair / tuning service"]
  };
  if (labels[cat]) return labels[cat][language === "en" ? 1 : 0];
  return sanitizeVMText(rawCategory || "वाद्य यंत्र");
}

function vmTryCuratedEnglish(value) {
  var text = String(value || "").trim();
  if (!text) return "";
  if (!vmHasHindiName(text)) return text;
  var controller = window.VM_LangController;
  if (!controller || typeof controller.getTranslatedText !== "function") return "";
  var translated = String(controller.getTranslatedText(text, "en") || "").trim();
  return translated && !vmHasHindiName(translated) ? translated : "";
}

function vmReadField(row, index) {
  return index >= 0 && row[index] !== undefined ? sanitizeVMText(String(row[index])).trim() : "";
}

function vmSplitFeatureText(value) {
  if (Array.isArray(value)) return value.map(function (v) { return sanitizeVMText(String(v)).trim(); }).filter(Boolean);
  return String(value || "").split(/[|\n;]/).map(function (v) { return sanitizeVMText(v).trim(); }).filter(Boolean);
}

function vmParseCatalogRows(rows) {
  var empty = { products: [], services: [], issues: [], headerIssues: [] };
  if (!Array.isArray(rows) || rows.length < 2) return empty;
  var headerRowIndex = 0;
  for (var rIdx = 0; rIdx < Math.min(5, rows.length); rIdx++) {
    var candidate = rows[rIdx].map(vmNormalizeHeader);
    if (candidate.some(function (h) { return h.indexOf("sku") !== -1 || h === "item name" || h === "name hi"; })) {
      headerRowIndex = rIdx;
      break;
    }
  }
  var headers = rows[headerRowIndex].map(vmNormalizeHeader);
  function colExact(names) {
    for (var i = 0; i < names.length; i++) {
      var found = headers.indexOf(vmNormalizeHeader(names[i]));
      if (found !== -1) return found;
    }
    return -1;
  }
  function col(names) {
    var exact = colExact(names);
    if (exact !== -1) return exact;
    for (var i = 0; i < names.length; i++) {
      var found = headers.findIndex(function (h) { return h.indexOf(vmNormalizeHeader(names[i])) !== -1; });
      if (found !== -1) return found;
    }
    return -1;
  }
  var idx = {
    sku: col(["sku code", "sku", "item code"]),
    legacyName: colExact(["item name", "product title", "name"]),
    nameHi: colExact(["name hi", "name hindi", "item name hi", "product name hi"]),
    nameEn: colExact(["name en", "name english", "item name en", "product name en", "item_name_en", "name_en"]),
    legacyCategory: colExact(["category", "product category"]),
    categoryHi: colExact(["category hi", "category hindi"]),
    categoryEn: colExact(["category en", "category english", "category_en"]),
    price: col(["final customer price (₹)", "live price", "selling price", "price"]),
    status: col(["product_status", "product status", "status"]),
    itemType: col(["item type", "type"]),
    mainImage: col(["main_image_url", "public_https_main_image_url", "main image url", "main image", "image url", "thumbnail", "thumbnail url", "image"]),
    legacyDescription: colExact(["short description", "short desc", "description"]),
    descriptionHi: colExact(["description hi", "short description hi", "description hindi"]),
    descriptionEn: colExact(["description en", "short description en", "description english", "short_description_en", "description_en", "detailed_description_en"]),
    legacyFeatures: colExact(["key features", "features"]),
    featuresHi: colExact(["features hi", "key features hi", "features hindi"]),
    featuresEn: colExact(["features en", "key features en", "features english", "key_features_en", "specifications_en", "uses_benefits_en", "features_en"]),
    unitHi: colExact(["unit hi", "unit hindi"]),
    unitEn: colExact(["unit en", "unit english"]),
    statusNoteHi: colExact(["status note hi", "status note hindi"]),
    statusNoteEn: colExact(["status note en", "status note english"]),
    slug: col(["page slug", "slug"]),
    weight: col(["weight_grams", "weight grams", "weight (g)", "weight"]),
    liveStock: col(["live_stock", "live stock", "stock"]),
    publishGate: col(["catalog_publish_gate", "catalog publish gate"]),
    strictReadiness: col(["strict_publish_readiness", "strict publish readiness"]),
    mediaStatus: col(["media_status", "media status"])
  };
  ["sku", "nameHi", "nameEn", "descriptionHi", "descriptionEn", "featuresHi", "featuresEn", "categoryHi", "categoryEn"].forEach(function (key) {
    if (idx[key] === -1) empty.headerIssues.push("Missing column: " + key.replace(/([A-Z])/g, "_$1").toLowerCase());
  });
  var products = [], services = [], issues = [];
  for (var r = headerRowIndex + 1; r < rows.length; r++) {
    var row = rows[r];
    var sku = vmReadField(row, idx.sku).toUpperCase();
    if (!sku || vmNormalizeHeader(sku) === "sku" || vmNormalizeHeader(sku) === "sku code") continue;
    var status = vmReadField(row, idx.status).toLowerCase();
    if (["inactive", "disabled", "hidden", "no", "false", "0", "archived"].indexOf(status) !== -1) continue;
    // VM_STRICT_PUBLISH_GATE_V1
    var vmGateVal = idx.publishGate !== -1 ? vmReadField(row, idx.publishGate).toUpperCase() : "";
    var vmStrictVal = idx.strictReadiness !== -1 ? vmReadField(row, idx.strictReadiness).toUpperCase() : "";
    if (vmGateVal && vmGateVal.indexOf("BLOCKED") !== -1) continue;
    if (vmStrictVal && vmStrictVal.indexOf("BLOCKED") !== -1) continue;
    var vmWeightNum = idx.weight !== -1 ? parseFloat(String(vmReadField(row, idx.weight)).replace(/[^0-9.]/g, "")) : 0;
    var vmPriceNum = idx.price !== -1 ? parseFloat(String(vmReadField(row, idx.price)).replace(/[^0-9.]/g, "")) : 0;
    var vmImgVal = idx.mainImage !== -1 ? vmReadField(row, idx.mainImage).trim() : "";
    var vmStockNum = idx.liveStock !== -1 ? parseFloat(String(vmReadField(row, idx.liveStock)).replace(/[^0-9.-]/g, "")) : 1;
    if (!vmPriceNum || vmPriceNum <= 0 || !vmWeightNum || vmWeightNum <= 0 || !vmImgVal || vmStockNum <= 0) continue;
    var itemType = vmReadField(row, idx.itemType).toLowerCase();
    if (itemType.indexOf("raw") !== -1 || itemType.indexOf("pack") !== -1 || sku.indexOf("VM-RM") === 0 || sku.indexOf("VM-PK") === 0) continue;
    var isService = itemType.indexOf("service") !== -1 || itemType.indexOf("repair") !== -1 || sku.indexOf("VM-S") === 0 || sku.indexOf("VM-R") === 0;
    var legacyName = vmReadField(row, idx.legacyName);
    var parsedLegacyName = vmParseName(legacyName);
    var nameHi = vmReadField(row, idx.nameHi) || parsedLegacyName.hindi;
    var nameEn = vmReadField(row, idx.nameEn) || parsedLegacyName.english;
    if (nameEn && vmHasHindiName(nameEn)) nameEn = "";
    var rawCategory = vmReadField(row, idx.legacyCategory);
    var categoryHi = vmReadField(row, idx.categoryHi) || vmCategoryLabel(rawCategory, "hi");
    var categoryEn = vmReadField(row, idx.categoryEn) || vmTryCuratedEnglish(vmCategoryLabel(categoryHi || rawCategory, "hi"));
    if (categoryEn && vmHasHindiName(categoryEn)) categoryEn = "";
    var legacyDescription = vmReadField(row, idx.legacyDescription);
    var descriptionHi = vmReadField(row, idx.descriptionHi) || (vmHasHindiName(legacyDescription) ? legacyDescription : "");
    var descriptionEn = vmReadField(row, idx.descriptionEn) || (!vmHasHindiName(legacyDescription) ? legacyDescription : "");
    if (descriptionEn && vmHasHindiName(descriptionEn)) descriptionEn = "";
    var legacyFeatures = vmSplitFeatureText(vmReadField(row, idx.legacyFeatures));
    var featuresHi = vmSplitFeatureText(vmReadField(row, idx.featuresHi));
    var featuresEn = vmSplitFeatureText(vmReadField(row, idx.featuresEn));
    if (!featuresHi.length) featuresHi = legacyFeatures.filter(vmHasHindiName);
    if (!featuresEn.length) featuresEn = legacyFeatures.filter(function (v) { return !vmHasHindiName(v); });
    featuresEn = featuresEn.map(function (v) { return vmHasHindiName(v) ? "" : v; }).filter(Boolean);
    var unitHi = vmReadField(row, idx.unitHi), unitEn = vmReadField(row, idx.unitEn);
    var statusNoteHi = vmReadField(row, idx.statusNoteHi), statusNoteEn = vmReadField(row, idx.statusNoteEn);
    if (unitEn && vmHasHindiName(unitEn)) unitEn = "";
    if (statusNoteEn && vmHasHindiName(statusNoteEn)) statusNoteEn = "";
    var price = Number(vmReadField(row, idx.price).replace(/[^\d.]/g, "")) || 0;
    var slug = (vmReadField(row, idx.slug) || sku).toLowerCase();
    var product = {
      sku: sku, isService: isService,
      nameFull: legacyName || nameHi || nameEn || sku, nameHi: nameHi, nameEn: nameEn,
      nameHindi: nameHi, nameEnglish: nameEn,
      rawCategory: rawCategory, categoryHi: categoryHi, categoryEn: categoryEn,
      badgeLabel: categoryHi,
      descriptionHi: descriptionHi, descriptionEn: descriptionEn,
      shortDescHi: descriptionHi, shortDescEn: descriptionEn,
      shortDesc: descriptionHi || descriptionEn,
      featuresHi: featuresHi, featuresEn: featuresEn, features: featuresHi,
      unitHi: unitHi, unitEn: unitEn,
      statusNoteHi: statusNoteHi, statusNoteEn: statusNoteEn,
      price: price, mainImage: vmSafeImageUrl(vmReadField(row, idx.mainImage)),
      img: vmSafeImageUrl(vmReadField(row, idx.mainImage)),
      slug: slug, weightGrams: Number(vmReadField(row, idx.weight).replace(/[^\d.]/g, "")) || 0
    };
    var requiredPairs = ["name", "description", "category"];
    requiredPairs.forEach(function (field) {
      if (!vmGetLocalizedField(product, field, "hi") || vmGetLocalizedField(product, field, "hi") === "—") issues.push({ sku: sku, field: field, missingLanguage: "hi" });
      if (!vmGetLocalizedField(product, field, "en") || vmGetLocalizedField(product, field, "en") === "") issues.push({ sku: sku, field: field, missingLanguage: "en" });    });
    var hiFeatures = product.featuresHi || [];
    if (hiFeatures.length && (!product.featuresEn || product.featuresEn.length < hiFeatures.length)) issues.push({ sku: sku, field: "features", missingLanguage: "en" });
    [["unit", unitHi, unitEn], ["status_note", statusNoteHi, statusNoteEn]].forEach(function (pair) {
      if ((pair[1] && !pair[2]) || (!pair[1] && pair[2])) issues.push({ sku: sku, field: pair[0], missingLanguage: pair[1] ? "en" : "hi" });
    });
    (isService ? services : products).push(product);
  }
  return { products: products, services: services, issues: issues, headerIssues: empty.headerIssues };
}

function vmGetLocalizedField(product, field, language) {
  if (!product) return "—";
  var lang = language === "en" ? "en" : "hi";
  if (field === "name") return vmGetSingleLanguageName(product, lang);
  var keys = {
    description: ["descriptionHi", "descriptionEn"],
    category: ["categoryHi", "categoryEn"],
    features: ["featuresHi", "featuresEn"],
    unit: ["unitHi", "unitEn"],
    status_note: ["statusNoteHi", "statusNoteEn"]
  }[field];
  if (!keys) return "—";
  var value = product[keys[lang === "en" ? 1 : 0]];
  if (field === "features") {
    var values = Array.isArray(value) ? value : vmSplitFeatureText(value);
    if (lang === "hi") return values.length ? values : ["—"];
    if (!values.length) return [];
    var translatedFeatures = values.map(function (v) { return vmHasHindiName(v) ? vmTryCuratedEnglish(v) : v; });
    if (translatedFeatures.length && translatedFeatures.every(Boolean)) return translatedFeatures;
    return [""];  }
  if (lang === "hi") return value || "—";
  if (value && !vmHasHindiName(value)) return value;
  var hiValue = product[keys[0]];
  var curated = vmTryCuratedEnglish(hiValue);
  return curated || "";}

function vmValidateBilingualRows(rows) {
  return vmParseCatalogRows(rows);
}

  function vmSetCatalogDiag(source, ok, detail) {
    try {
      window.__VM_LAST_CATALOG_STATUS = {
        source: String(source || "unknown"),
        ok: Boolean(ok),
        detail: String(detail || ""),
        at: new Date().toISOString()
      };
      if (!ok && typeof console !== "undefined" && typeof console.warn === "function") {
        console.warn("[VMCatalog] " + source + ": " + (detail || "fetch failed"));
      }
    } catch (e) {}
  }

  function vmRecordCatalogSource(source, ok, detail) {
    try {
      window.__VM_CATALOG_SOURCE = {
        source: String(source || "unknown"),
        ok: Boolean(ok),
        detail: String(detail || ""),
        updatedAt: new Date().toISOString()
      };
    } catch (e) {}
  }

function vmMapRows(rows) {
  var result = vmParseCatalogRows(rows);
  if (result.issues.length || result.headerIssues.length) {
    window.VMCatalogTranslationIssues = result.issues.slice();
    window.VMCatalogSchemaIssues = result.headerIssues.slice();
    if (window.console && typeof window.console.warn === "function") {
      window.console.warn("Vishwakarma Musicals catalog: bilingual fields need review.", {
        rowIssues: result.issues.length, schemaIssues: result.headerIssues.length
      });
    }
    if (typeof window.CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("vm:translationmissing", { detail: { rowIssues: result.issues.length, schemaIssues: result.headerIssues.length } }));
    }
  }
  return result.products;
}

window.VMCatalog = {
  splitBilingualName: vmParseName,
  renderTwoLineTitleHtml: vmRenderTwoLineTitleHtml,
  getSingleLanguageName: vmGetSingleLanguageName,
  getLocalizedField: vmGetLocalizedField,
  parseCatalogRows: vmParseCatalogRows,
  validateBilingualRows: vmValidateBilingualRows,
  isTranslationMissing: function (product, field, language) {
    if (language !== "en") return false;
    var value = vmGetLocalizedField(product, field, "en");
    if (Array.isArray(value)) return !value.length || value.some(function (item) { return !item || vmHasHindiName(item) || item === ""; });
    return !value || vmHasHindiName(value) || value === "";  },
  refreshTitles: function (root) {
    var scope = root && root.querySelectorAll ? root : document;
    var titles = [];
    if (scope.matches && scope.matches("[data-vm-raw-name]")) titles.push(scope);
    if (scope.querySelectorAll) {
      titles = titles.concat(Array.prototype.slice.call(scope.querySelectorAll("[data-vm-raw-name]")));
    }
    var language = document.documentElement.getAttribute("data-vm-lang") || "hi";
    titles.forEach(function (el) {
      var rawName = {
        nameFull: el.getAttribute("data-vm-raw-name") || "",
        nameHi: el.getAttribute("data-vm-name-hi") || "",
        nameEn: el.getAttribute("data-vm-name-en") || ""
      };
      var name = vmGetSingleLanguageName(rawName, language);
      var html = '<span class="vm-card-name">' + vmEscapeHtml(name) + "</span>";
      if (el.innerHTML !== html) el.innerHTML = html;
      if (el.id === "product-heading") {
        document.title = name + " | " + (language === "en" ? "Vishwakarma Musicals Amanganj" : "विश्वकर्मा म्यूज़िकल्स अमानगंज");
      }
    });
  },
  getCachedProducts: function () {
    var key = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.catalogCacheKey) ? VM_CONFIG.catalogCacheKey : "vm_dynamic_products_v22";
    try {
      var raw = localStorage.getItem(key);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (errApi) { vmSetCatalogDiag('api', false, errApi && errApi.message ? errApi.message : 'API error'); return []; }
  },
  saveCachedProducts: function (products) {
    var key = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.catalogCacheKey) ? VM_CONFIG.catalogCacheKey : "vm_dynamic_products_v22";
    try { localStorage.setItem(key, JSON.stringify(products)); } catch (e) {}
  },
  fetchLiveProducts: async function () {
    var apiUrl = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.orderApiUrl) ? VM_CONFIG.orderApiUrl : "";
    var csvUrls = (typeof VM_CONFIG !== "undefined" && Array.isArray(VM_CONFIG.catalogCsvUrls)) ? VM_CONFIG.catalogCsvUrls : [];

    if (apiUrl) {
      try {
        var resApi = await fetch(apiUrl, { method: "GET", cache: "no-store" });
        if (resApi.ok) {
          var json = await resApi.json();
          if (json && Array.isArray(json.items) && json.items.length > 0) {
            var headers = Object.keys(json.items[0]);
            var rows = [headers].concat(json.items.map(function (obj) {
              return headers.map(function (h) { return obj[h] !== undefined ? String(obj[h]) : ""; });
            }));
            var prodsApi = vmMapRows(rows);
            if (prodsApi.length > 0) {
              this.saveCachedProducts(prodsApi);
              return prodsApi;
            }
          }
        }
      } catch (e) {}
    }

    for (var i = 0; i < csvUrls.length; i++) {
      try {
        var resCsv = await fetch(csvUrls[i], { cache: "no-store" });
        if (!resCsv.ok) continue;
        var csvText = await resCsv.text();
        var rowsCsv = window.VMCsv.parse(csvText);
        var prodsCsv = vmMapRows(rowsCsv);
        if (prodsCsv.length > 0) {
          this.saveCachedProducts(prodsCsv);
          return prodsCsv;
        }
      } catch (e) {}
    }

    return null;
  }
};








/* === VISHWAKARMA MUSICALS — STRICT PUBLISH GATE HELPER (v1.0) === */
window.vmIsItemOrderable = function(item) {
  if (!item) return false;
  if (typeof item.is_orderable === 'boolean') return item.is_orderable;
  var status = String(item.product_status || item.status || '').trim().toLowerCase();
  var price = Number(item.price_inr != null ? item.price_inr : item.price) || 0;
  var stock = Number(item.live_stock != null ? item.live_stock : (item.stock != null ? item.stock : 0)) || 0;
  var weight = Number(item.weight_grams != null ? item.weight_grams : (item.weight || 0)) || 0;
  var img = String(item.image_url || item.mainImage || '').trim();
  return status === 'active' && price > 0 && stock > 0 && weight > 0 && img !== '';
};