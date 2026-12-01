(function () {
  "use strict";
  function lang() {
    return (document.documentElement.lang || localStorage.getItem("vm_lang") || "hi").toLowerCase().startsWith("en") ? "en" : "hi";
  }
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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
    return items.map(function (obj, idx) {
      var sku = String(obj["SKU Code"] || obj.sku || obj.code || ("VM-" + (idx + 1))).trim();
      var fullName = String(obj["Item Name"] || obj.nameHi || obj.nameEn || obj.name || sku).trim();
      var cat = String(obj.Category || obj.categoryHi || obj.category || "").trim();
      var desc = String(obj.Short_Description || obj.Key_Features || obj.Product_Subtitle || obj.descriptionHi || obj.description || "").trim();
      var price = parsePrice(obj["Final Customer Price (₹)"] || obj.MRP_Price || obj.price || 0);
      var itemType = String(obj.Item_Type || obj.type || "").trim().toLowerCase();
      var imgRaw = String(obj.Main_Image_URL || obj.mainImage || obj.thumbnail || obj.image || "").trim();
      return {
        sku: sku,
        nameHi: fullName,
        nameEn: fullName,
        nameFull: fullName,
        categoryHi: cat,
        categoryEn: cat,
        descHi: desc,
        descEn: desc,
        price: price,
        unit: String(obj.Unit || obj.unit || "").trim(),
        mainImage: imgRaw,
        type: itemType
      };
    }).filter(function (it) {
      return it.sku || it.nameFull;
    });
  }
  function rowHtml(item, service) {
    var isEn = lang() === "en";
    var name = item.nameFull || item.nameHi || item.nameEn || item.sku;
    var detail = [item.categoryHi || item.categoryEn || "", item.descHi || item.descEn || ""].filter(Boolean).join(" — ");
    var label = service ? (isEn ? "Service" : "सेवा") : (isEn ? "Instrument" : "वाद्य यंत्र");
    var url = "product.html?sku=" + encodeURIComponent(item.sku || "");
    var unitText = (!service && item.unit) ? (" / " + esc(item.unit)) : "";
    var thumbSrc = pickThumb(item);
    var thumbHtml = thumbSrc
      ? '<a href="' + esc(service ? "workshop.html" : url) + '" style="display:inline-block;margin-right:8px;vertical-align:middle;"><img src="' + esc(thumbSrc) + '" alt="' + esc(name) + '" loading="lazy" style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid #d89f31;" onerror="this.style.display=\'none\'"></a>'
      : '';
    return '<tr>' +
      '<td data-label="' + label + ' code"><span class="sku-pill">' + esc(item.sku) + '</span></td>' +
      '<td data-label="' + label + '">' + thumbHtml + '<strong class="vm-catalog-item-title" data-vm-raw-name="' + esc(name) + '" data-vm-name-hi="' + esc(name) + '" data-vm-name-en="' + esc(name) + '">' + esc(name) + '</strong></td>' +
      '<td data-label="' + (isEn ? "Details" : "विवरण") + '">' + esc(detail || "—") + '</td>' +
      '<td data-label="' + (isEn ? "Price" : "मूल्य") + '" class="price-cell">' + esc(money(item.price)) + unitText + '</td>' +
      '<td class="no-print"><a class="btn action-link" href="' + (service ? "tel:+919755088022" : url) + '">' + (service ? (isEn ? "Call" : "कॉल करें") : (isEn ? "View" : "देखें")) + '</a></td>' +
      '</tr>';
  }
  function render(items) {
    var pBody = document.getElementById("products-table-body");
    var sBody = document.getElementById("services-table-body");
    var note = document.getElementById("catalog-sync-note");
    var isEn = lang() === "en";
    var prods = items.filter(function (x) { return !/service|repair|tuning|मरम्मत|सेवा/.test(x.type + " " + x.categoryHi); });
    var servs = items.filter(function (x) { return /service|repair|tuning|मरम्मत|सेवा/.test(x.type + " " + x.categoryHi); });
    if (pBody) {
      pBody.innerHTML = prods.length
        ? prods.map(function (it) { return rowHtml(it, false); }).join("")
        : '<tr><td colspan="5" style="text-align:center;padding:18px;">' + esc(isEn ? "No instruments found in sheet." : "शीट में कोई वाद्य यंत्र नहीं मिला।") + '</td></tr>';
    }
    if (sBody) {
      sBody.innerHTML = servs.length
        ? servs.map(function (it) { return rowHtml(it, true); }).join("")
        : '<tr><td colspan="5" style="text-align:center;padding:18px;">' + esc(isEn ? "No workshop services found in sheet." : "शीट में कोई कार्यशाला सेवा नहीं मिली।") + '</td></tr>';
    }
    if (note) {
      note.textContent = isEn
        ? ("Synced live from master sheet (" + prods.length + " instruments, " + servs.length + " services).")
        : ("मास्टर शीट से लाइव सिंक (" + prods.length + " वाद्य यंत्र, " + servs.length + " कार्यशाला सेवाएँ)।");
    }
    if (window.vmFitCardTitles) window.vmFitCardTitles(document.querySelector(".catalog-sheet"));
  }
  async function loadCatalog() {
    var api = window.VM_CONFIG && VM_CONFIG.orderApiUrl;
    var loaded = [];
    if (api) {
      try {
        var r = await fetch(api, { method: "GET", cache: "no-store" });
        if (r.ok) {
          var j = await r.json();
          if (j && Array.isArray(j.items) && j.items.length) {
            loaded = mapJsonItems(j.items);
          }
        }
      } catch (ignore) {}
    }
    render(loaded);
  }
  document.addEventListener("DOMContentLoaded", loadCatalog);
  window.addEventListener("vm:languagechange", loadCatalog);
})();
