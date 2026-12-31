(function () {
  "use strict";

  function lang() {
    var attr = document.documentElement.getAttribute("data-vm-lang") || document.documentElement.lang || "";
    var stored = "";
    try {
      stored = window.localStorage.getItem("vm_preferred_lang_v1") || window.localStorage.getItem("vm_lang") || "";
    } catch (e) {}
    return String(attr || stored || "hi").toLowerCase().indexOf("en") === 0 ? "en" : "hi";
  }

  function esc(v) {
    if (typeof window.vmEscapeHtml === "function") return window.vmEscapeHtml(v);
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pickThumb(item) {
    var raw = (item && (item.mainImage || item.img || item.Main_Image_URL || item.thumbnail || item.image || item.imageUrl)) || "";
    raw = String(raw).trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw) || raw.indexOf("/") === 0 || raw.indexOf("assets/") === 0 || raw.indexOf("./") === 0) {
      return raw;
    }
    return "assets/images/" + raw.replace(/^\/+/, "");
  }

  function parsePrice(raw) {
    var clean = String(raw == null ? "" : raw).replace(/[^0-9.]/g, "");
    var num = Number(clean);
    return isNaN(num) ? 0 : num;
  }

  function money(n) {
    var num = parsePrice(n);
    return "₹" + num.toLocaleString("en-IN");
  }

  function normalizeItem(obj, idx) {
    var sku = String(obj.sku || obj["SKU Code"] || obj["SKU_Code"] || obj.code || "").trim().toUpperCase();
    var rawName = String(obj.nameFull || obj["Item Name"] || obj.name || sku).trim();
    var splitName = window.VMCatalog && typeof window.VMCatalog.splitBilingualName === "function"
      ? window.VMCatalog.splitBilingualName(rawName) : null;
    var nameHi = String(obj.name_hi || obj["Item Name (HI)"] || obj.nameHi || (splitName && splitName.hindi) || (/[\u0900-\u097F]/.test(rawName) ? rawName : "")).trim();
    var nameEn = String(obj.nameEn || obj.nameEnglish || obj.item_name_en || obj.name_en || obj["Item Name (EN)"] || (splitName && splitName.english) || (/^[^\u0900-\u097F]*$/.test(rawName) ? rawName : "")).trim();
    if (/[\u0900-\u097F]/.test(nameEn)) nameEn = "";
    if (!nameEn && window.VMCatalog && typeof window.VMCatalog.getSingleLanguageName === "function") {
      nameEn = window.VMCatalog.getSingleLanguageName({ nameFull: rawName, nameHi: nameHi, nameEn: "" }, "en", sku);
    }
    if (!nameEn || /[\u0900-\u097F]/.test(nameEn)) nameEn = sku;
    if (!nameHi) nameHi = nameEn || sku;
    var catRaw = String(obj.Category || obj.category || "").trim();
    var catHi = String(obj.categoryHi || obj.category_hi || (/[\u0900-\u097F]/.test(catRaw) ? catRaw : "")).trim();
    var catEn = String(obj.categoryEn || obj.category_en || (/^[^\u0900-\u097F]*$/.test(catRaw) ? catRaw : "")).trim();
    if (/[\u0900-\u097F]/.test(catEn)) catEn = "";
    var descRaw = String(obj.Product_Subtitle || obj.description || "").trim();
    var descHi = String(obj.descriptionHi || obj.shortDescHi || obj.description_hi || (/[\u0900-\u097F]/.test(descRaw) ? descRaw : "")).trim();
    var descEn = String(obj.descriptionEn || obj.shortDescEn || obj.description_en || (/^[^\u0900-\u097F]*$/.test(descRaw) ? descRaw : "")).trim();
    if (/[\u0900-\u097F]/.test(descEn)) descEn = "";
    var price = parsePrice(obj.price != null ? obj.price : (obj["Final Customer Price (₹)"] || obj.MRP_Price || 0));
    var itemType = String(obj.type || obj.Item_Type || "").trim().toLowerCase();
    var isService = Boolean(obj.isService) || /service|repair|tuning|मरम्मत|सेवा/.test(itemType + " " + catHi + " " + catEn) || sku.indexOf("VM-S") === 0 || sku.indexOf("VM-R") === 0;
    var imgRaw = String(obj.mainImage || obj.img || obj.Main_Image_URL || obj.thumbnail || obj.image || "").trim();
    var unitHi = String(obj.unitHi || obj.unit_hi || obj.Unit || obj.unit || "").trim();
    var unitEn = String(obj.unitEn || obj.unit_en || ((obj.Unit || obj.unit) && !/[\u0900-\u097F]/.test(String(obj.Unit || obj.unit)) ? (obj.Unit || obj.unit) : "")).trim();
    var rawStatus = obj.status != null ? obj.status : (obj["Product_Status"] || obj["Product Status"] || obj["Website_Status"] || obj["Website Status"] || obj["Item_Status"] || obj["Item Status"] || obj["Active_Status"] || obj["Active Status"] || obj["Status"] || obj["Is_Active"] || obj["Active"] || "");
    var isActive = obj.isActive === true || (window.VMCatalog && typeof window.VMCatalog.isItemActive === "function"
      ? window.VMCatalog.isItemActive(rawStatus)
      : ["active", "yes", "true", "1", "सक्रिय"].indexOf(String(rawStatus).trim().toLowerCase()) !== -1);
    var isInternalMaterial = itemType.indexOf("raw") !== -1 || itemType.indexOf("pack") !== -1 || sku.indexOf("VM-RM") === 0 || sku.indexOf("VM-PK") === 0;

    return {
      status: String(rawStatus).trim(),
      isActive: isActive,
      isInternalMaterial: isInternalMaterial,
      sku: sku,
      isService: isService,
      nameHi: nameHi,
    nameEn: nameEn,
      nameFull: rawName || nameHi || nameEn || sku,
      categoryHi: catHi,
      categoryEn: catEn,
      descHi: descHi,
      descEn: descEn,
      price: price,
      unitHi: unitHi,
      unitEn: unitEn,
      mainImage: imgRaw,
      type: itemType
    };
  }

  function mapObjectList(items) {
    if (!Array.isArray(items)) return [];
    return items.map(normalizeItem).filter(function (it) {
      return Boolean(it.sku) && it.isActive === true && !it.isInternalMaterial;
    });
  }

  function parseCsvViaCentral(csvText) {
    if (window.VMCsv && typeof window.VMCsv.parse === "function") {
      var rows = window.VMCsv.parse(csvText);
      if (window.VMCatalog && typeof window.VMCatalog.parseCatalogRows === "function") {
        var parsed = window.VMCatalog.parseCatalogRows(rows);
        var combined = [].concat(parsed.products || [], parsed.services || []);
        return mapObjectList(combined);
      }
      if (rows.length >= 2) {
        var headers = rows[0].map(function (h) { return String(h || "").trim(); });
        var objs = [];
        for (var r = 1; r < rows.length; r++) {
          var obj = {};
          for (var c = 0; c < headers.length; c++) {
            obj[headers[c]] = rows[r][c] != null ? String(rows[r][c]).trim() : "";
          }
          objs.push(obj);
        }
        return mapObjectList(objs);
      }
    }
    return [];
  }

  function rowHtml(item, service) {
    var isEn = lang() === "en";
    var name = isEn ? (item.nameEn || item.sku) : (item.nameHi || item.sku);
    var cat = isEn ? (item.categoryEn || "") : (item.categoryHi || item.categoryEn || "");
    var desc = isEn ? (item.descEn || "") : (item.descHi || "");
    var detail = desc;
    var label = service ? (isEn ? "Service" : "सेवा") : (isEn ? "Instrument" : "वाद्य यंत्र");
    var url = "product.html?sku=" + encodeURIComponent(item.sku || "");
    var unitVal = isEn ? item.unitEn : (item.unitHi || item.unitEn);
    var unitText = (!service && unitVal) ? (" / " + esc(unitVal)) : "";
    var thumbSrc = pickThumb(item);
    var thumbHtml = thumbSrc
      ? '<a href="' + esc(service ? "workshop.html" : url) + '" style="display:inline-block;margin-right:8px;vertical-align:middle;"><img src="' + esc(thumbSrc) + '" alt="' + esc(name) + '" loading="lazy" style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid #d89f31;" onerror="this.style.display=\'none\'"></a>'
      : "";
    return "<tr>" +
      '<td data-label="' + esc(label + " code") + '"><span class="sku-pill">' + esc(item.sku) + "</span></td>" +
      '<td data-label="' + esc(label) + '">' + thumbHtml + '<strong class="vm-catalog-item-title" data-vm-raw-name="' + esc(name) + '" data-vm-name-hi="' + esc(name) + '" data-vm-name-en="' + esc(item.nameEn || name) + '">' + esc(name) + "</strong></td>" +
      '<td data-label="' + esc(isEn ? "Details" : "विवरण") + '">' + esc(detail || "—") + "</td>" +
      '<td data-label="' + esc(isEn ? "Price" : "मूल्य") + '" class="price-cell">' + esc(money(item.price)) + unitText + "</td>" +
      '<td class="no-print"><a class="btn action-link" href="' + esc(service ? "tel:+919755088022" : url) + '">' + esc(service ? (isEn ? "Call" : "कॉल करें") : (isEn ? "View" : "देखें")) + "</a></td>" +
      "</tr>";
  }

  var currentItems = null;
  var currentSourceNote = null;

  function render(items, sourceNote) {
    currentItems = Array.isArray(items) ? items : [];
    currentSourceNote = sourceNote || currentSourceNote;
    items = currentItems;
    var pBody = document.getElementById("products-table-body");
    var sBody = document.getElementById("services-table-body");
    var note = document.getElementById("catalog-sync-note");
    var isEn = lang() === "en";
    var prods = items.filter(function (x) { return !x.isService; });
    var servs = items.filter(function (x) { return x.isService; });
    if (pBody) {
      pBody.innerHTML = prods.length
        ? prods.map(function (it) { return rowHtml(it, false); }).join("")
        : '<tr><td colspan="5" style="text-align:center;padding:18px;">' + esc(isEn ? "No instruments found in sheet." : "शीट में कोई वाद्य यंत्र नहीं मिला।") + "</td></tr>";
    }
    if (sBody) {
      sBody.innerHTML = servs.length
        ? servs.map(function (it) { return rowHtml(it, true); }).join("")
        : '<tr><td colspan="5" style="text-align:center;padding:18px;">' + esc(isEn ? "No workshop services found in sheet." : "शीट में कोई कार्यशाला सेवा नहीं मिली।") + "</td></tr>";
    }
    if (note && currentSourceNote) {
      note.textContent = currentSourceNote[isEn ? "en" : "hi"] || "";
    }
  }

  function getCacheKey() {
    return (typeof VM_CONFIG !== "undefined" && VM_CONFIG.catalogCacheKey) || "vm_dynamic_products_v23";
  }

  function saveCache(items) {
    try {
      localStorage.setItem(getCacheKey(), JSON.stringify(items));
    } catch (e) {}
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(getCacheKey());
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return mapObjectList(parsed);
      if (parsed && Array.isArray(parsed.items)) return mapObjectList(parsed.items);
      return [];
    } catch (errPage) { try { window.__VM_CATALOG_PAGE_STATE = { ok: false, error: errPage && errPage.message ? errPage.message : 'load failed', at: new Date().toISOString() }; } catch (ignore) {} return []; }
  }

  function loadFromCsvUrls(urls, idx) {
    if (!Array.isArray(urls) || idx >= urls.length) {
      return Promise.resolve(null);
    }
    var u = String(urls[idx] || "").trim();
    if (!u) return loadFromCsvUrls(urls, idx + 1);
    return fetch(u, { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("CSV HTTP " + r.status);
        return r.text();
      })
      .then(function (txt) {
        if (String(txt || "").trim()) return parseCsvViaCentral(txt);
        return loadFromCsvUrls(urls, idx + 1);
      })
      .catch(function () {
        return loadFromCsvUrls(urls, idx + 1);
      });
  }

  function initCatalogPage() {
    var cfg = typeof VM_CONFIG !== "undefined" ? VM_CONFIG : {};
    var apiUrl = String(cfg.orderApiUrl || "").trim();
    var csvUrls = Array.isArray(cfg.catalogCsvUrls) ? cfg.catalogCsvUrls : [];

    var cached = readCache();
    if (cached.length > 0) {
      render(cached, { hi: "कैश कैटलॉग दिख रहा है; लाइव शीट सिंक हो रही है...", en: "Showing cached catalog; syncing the live sheet..." });
    }

    var apiPromise = apiUrl
      ? fetch(apiUrl, { cache: "no-store" })
          .then(function (r) {
            if (!r.ok) throw new Error("API HTTP " + r.status);
            return r.json();
          })
          .then(function (j) {
            var rawItems = Array.isArray(j && j.items) ? j.items : (Array.isArray(j) ? j : []);
            return mapObjectList(rawItems);
          })
          .catch(function (errPage) { try { window.__VM_CATALOG_PAGE_STATE = { ok: false, error: errPage && errPage.message ? errPage.message : 'load failed', at: new Date().toISOString() }; } catch (ignore) {} return []; })
      : Promise.resolve([]);

    apiPromise.then(function (apiItems) {
      if (apiItems.length > 0) {
        saveCache(apiItems);
        render(apiItems, { hi: "लाइव शीट API से सिंक किया गया।", en: "Synced from the live sheet API." });
        return;
      }
      loadFromCsvUrls(csvUrls, 0).then(function (csvItems) {
        if (Array.isArray(csvItems)) {
          saveCache(csvItems);
          render(csvItems, { hi: "प्रकाशित शीट CSV से सिंक किया गया।", en: "Synced from the published sheet CSV." });
          return;
        }
        if (cached.length === 0) {
          render([], { hi: "अभी लाइव शीट डाटा लोड नहीं हो सका।", en: "Live sheet data could not be loaded right now." });
        }
      });
    });
  }

  document.addEventListener("vm:languagechange", function () {
    if (currentItems) render(currentItems, currentSourceNote);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCatalogPage);
  } else {
    initCatalogPage();
  }
})();
