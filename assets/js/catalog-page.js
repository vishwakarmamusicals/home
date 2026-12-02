(function () {
  "use strict";

  function lang() {
    return (document.documentElement.lang || localStorage.getItem("vm_lang") || "hi").toLowerCase().startsWith("en") ? "en" : "hi";
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pickThumb(item) {
    var raw = (item && (item.Main_Image_URL || item.mainImage || item.img || item.thumbnail || item.image || item.imageUrl)) || "";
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

  function mapJsonItems(items) {
    if (!Array.isArray(items)) return [];
    return items.map(function (obj, idx) {
      var sku = String(obj["SKU Code"] || obj.sku || obj.code || ("VM-" + (idx + 1))).trim();
      var nameHi = String(obj.name_hi || obj["Item Name (HI)"] || obj["Item Name"] || obj.nameHi || obj.name || sku).trim();
      var nameEn = String(obj.name_en || obj["Item Name (EN)"] || obj["Item Name"] || obj.nameEn || obj.name || sku).trim();
      var fullName = lang() === "en" ? (nameEn || nameHi || sku) : (nameHi || nameEn || sku);
      var catHi = String(obj.category_hi || obj.Category || obj.categoryHi || obj.category || "").trim();
      var catEn = String(obj.category_en || obj.Category || obj.categoryEn || obj.category || "").trim();
      var descHi = String(obj.description_hi || obj.Short_Description || obj.Key_Features || obj.Product_Subtitle || obj.descriptionHi || obj.description || "").trim();
      var descEn = String(obj.description_en || obj.Short_Description || obj.Key_Features || obj.Product_Subtitle || obj.descriptionEn || obj.description || "").trim();
      var price = parsePrice(obj["Final Customer Price (₹)"] || obj.MRP_Price || obj.price || 0);
      var itemType = String(obj.Item_Type || obj.type || "").trim().toLowerCase();
      var imgRaw = String(obj.Main_Image_URL || obj.mainImage || obj.thumbnail || obj.image || "").trim();
      var unitHi = String(obj.unit_hi || obj.Unit || obj.unit || "").trim();
      var unitEn = String(obj.unit_en || obj.Unit || obj.unit || "").trim();
      return {
        sku: sku,
        nameHi: nameHi,
        nameEn: nameEn,
        nameFull: fullName,
        categoryHi: catHi,
        categoryEn: catEn,
        descHi: descHi,
        descEn: descEn,
        price: price,
        unit: lang() === "en" ? (unitEn || unitHi) : (unitHi || unitEn),
        mainImage: imgRaw,
        type: itemType
      };
    }).filter(function (it) {
      return Boolean(it.sku || it.nameFull);
    });
  }

  function parseCsvLine(line) {
    var out = [];
    var cur = "";
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function parseCsvText(csvText) {
    var lines = String(csvText || "").split(/\r?\n/).filter(function (l) { return l.trim().length > 0; });
    if (lines.length < 2) return [];
    var headers = parseCsvLine(lines[0]).map(function (h) { return h.trim(); });
    var rows = [];
    for (var i = 1; i < lines.length; i++) {
      var cols = parseCsvLine(lines[i]);
      var obj = {};
      for (var c = 0; c < headers.length; c++) {
        obj[headers[c]] = cols[c] != null ? String(cols[c]).trim() : "";
      }
      rows.push(obj);
    }
    return mapJsonItems(rows);
  }

  function rowHtml(item, service) {
    var isEn = lang() === "en";
    var name = isEn ? (item.nameEn || item.nameHi || item.sku) : (item.nameHi || item.nameEn || item.sku);
    var cat = isEn ? (item.categoryEn || item.categoryHi || "") : (item.categoryHi || item.categoryEn || "");
    var desc = isEn ? (item.descEn || item.descHi || "") : (item.descHi || item.descEn || "");
    var detail = [cat, desc].filter(Boolean).join(" — ");
    var label = service ? (isEn ? "Service" : "सेवा") : (isEn ? "Instrument" : "वाद्य यंत्र");
    var url = "product.html?sku=" + encodeURIComponent(item.sku || "");
    var unitText = (!service && item.unit) ? (" / " + esc(item.unit)) : "";
    var thumbSrc = pickThumb(item);
    var thumbHtml = thumbSrc
      ? '<a href="' + esc(service ? "workshop.html" : url) + '" style="display:inline-block;margin-right:8px;vertical-align:middle;"><img src="' + esc(thumbSrc) + '" alt="' + esc(name) + '" loading="lazy" style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid #d89f31;" onerror="this.style.display=\'none\'"></a>'
      : "";
    return "<tr>" +
      '<td data-label="' + esc(label + " code") + '"><span class="sku-pill">' + esc(item.sku) + "</span></td>" +
      '<td data-label="' + esc(label) + '">' + thumbHtml + '<strong class="vm-catalog-item-title" data-vm-raw-name="' + esc(name) + '" data-vm-name-hi="' + esc(item.nameHi || name) + '" data-vm-name-en="' + esc(item.nameEn || name) + '">' + esc(name) + "</strong></td>" +
      '<td data-label="' + esc(isEn ? "Details" : "विवरण") + '">' + esc(detail || "—") + "</td>" +
      '<td data-label="' + esc(isEn ? "Price" : "मूल्य") + '" class="price-cell">' + esc(money(item.price)) + unitText + "</td>" +
      '<td class="no-print"><a class="btn action-link" href="' + esc(service ? "tel:+919755088022" : url) + '">' + esc(service ? (isEn ? "Call" : "कॉल करें") : (isEn ? "View" : "देखें")) + "</a></td>" +
      "</tr>";
  }

  var currentItems = null;
  var currentSourceNote = "";

  function render(items, sourceNote) {
    currentItems = Array.isArray(items) ? items : [];
    currentSourceNote = sourceNote || currentSourceNote;
    items = currentItems;
    var pBody = document.getElementById("products-table-body");
    var sBody = document.getElementById("services-table-body");
    var note = document.getElementById("catalog-sync-note");
    var isEn = lang() === "en";
    var prods = items.filter(function (x) { return !/service|repair|tuning|मरम्मत|सेवा/.test(String(x.type || "") + " " + String(x.categoryHi || "") + " " + String(x.categoryEn || "")); });
    var servs = items.filter(function (x) { return /service|repair|tuning|मरम्मत|सेवा/.test(String(x.type || "") + " " + String(x.categoryHi || "") + " " + String(x.categoryEn || "")); });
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
    if (note && sourceNote) {
      note.textContent = sourceNote;
    }
  }

  function saveCache(items) {
    try {
      var key = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.catalogCacheKey) || "vm_dynamic_products_v21";
      localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), items: items }));
    } catch (e) {}
  }

  function readCache() {
    try {
      var key = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.catalogCacheKey) || "vm_dynamic_products_v21";
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed && parsed.items) ? parsed.items : [];
    } catch (e) {
      return [];
    }
  }

  function loadFromCsvUrls(urls, idx) {
    if (!Array.isArray(urls) || idx >= urls.length) {
      return Promise.resolve([]);
    }
    var u = String(urls[idx] || "").trim();
    if (!u) return loadFromCsvUrls(urls, idx + 1);
    return fetch(u, { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("CSV HTTP " + r.status);
        return r.text();
      })
      .then(function (txt) {
        var parsed = parseCsvText(txt);
        if (parsed.length > 0) return parsed;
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
      render(cached, lang() === "en" ? "Showing cached catalog; syncing live sheet..." : "कैश कैटलॉग दिख रहा है; लाइव शीट सिंक हो रही है...");
    }

    var apiPromise = apiUrl
      ? fetch(apiUrl, { cache: "no-store" })
          .then(function (r) {
            if (!r.ok) throw new Error("API HTTP " + r.status);
            return r.json();
          })
          .then(function (j) {
            var rawItems = Array.isArray(j && j.items) ? j.items : (Array.isArray(j) ? j : []);
            return mapJsonItems(rawItems);
          })
          .catch(function () {
            return [];
          })
      : Promise.resolve([]);

    apiPromise.then(function (apiItems) {
      if (apiItems.length > 0) {
        saveCache(apiItems);
        render(apiItems, lang() === "en" ? "Synced from live sheet API." : "लाइव शीट API से सिंक किया गया।");
        return;
      }
      loadFromCsvUrls(csvUrls, 0).then(function (csvItems) {
        if (csvItems.length > 0) {
          saveCache(csvItems);
          render(csvItems, lang() === "en" ? "Synced from published sheet CSV." : "प्रकाशित शीट CSV से सिंक किया गया।");
          return;
        }
        if (cached.length === 0) {
          render([], lang() === "en" ? "Unable to load live sheet data right now." : "अभी लाइव शीट डाटा लोड नहीं हो सका।");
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