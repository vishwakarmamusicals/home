
/* VM_NAME_I18N_FALLBACK_PATCH */
function vmResolveItemName(item, lang) {
  if (!item || typeof item !== "object") return "";
  const activeLang = String(lang || window.VM_LANG || document.documentElement.lang || "hi").toLowerCase();
  const isEn = activeLang.startsWith("en");
  const hi = String(item.nameHi || item.Item_Name_HI || item.name_hi || item.name || "").trim();
  const en = String(item.nameEn || item.Item_Name_EN || item.name_en || item.name || "").trim();
  return isEn ? (en || hi) : (hi || en);
}

function vmEscapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function vmInlineJsArg(value) {
  var json = JSON.stringify(String(value == null ? "" : value))
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return vmEscapeHtml(json);
}

function vmInlineJsSingleQuoteContent(value) {
  var text = String(value == null ? "" : value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/[\r\n]/g, "\\n")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

window.vmEscapeHtml = window.vmEscapeHtml || vmEscapeHtml;
window.vmInlineJsArg = window.vmInlineJsArg || vmInlineJsArg;
window.vmInlineJsSingleQuoteContent = window.vmInlineJsSingleQuoteContent || vmInlineJsSingleQuoteContent;

function sanitizeVMText(str) {
  var value = String(str || "");
  value = value.replace(/\bsafri\b/gi, "Safri");
  return value;
}

function ensureVMToast() {
  var toast = document.getElementById("vm-cart-toast");
  if (toast) return toast;
  toast = document.createElement("div");
  toast.id = "vm-cart-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.style.cssText = "position:fixed;top:50%;left:50%;z-index:260;background:#1a0e06;color:#ffffff;border:2px solid #e6b84d;border-radius:16px;padding:14px 18px;box-shadow:0 18px 40px rgba(0,0,0,0.65);display:flex;flex-direction:column;align-items:center;text-align:center;align-items:center;gap:12px;max-width:min(420px,calc(100vw - 32px));opacity:0;transform:translate(-50%,-50%) scale(0.96);pointer-events:none;transition:opacity 0.25s ease,transform 0.25s ease;";
  var close = document.createElement("button");
  close.type = "button";
  close.textContent = "✕";
  close.setAttribute("aria-label", "जारी रखें / संदेश बंद करें");
  close.style.cssText = "position:absolute;top:6px;right:8px;border:0;background:transparent;color:#fff;font-size:1rem;cursor:pointer;padding:4px 7px;";
  close.addEventListener("click", function () { toast.style.opacity = "0"; toast.style.transform = "translate(-50%,-50%) scale(0.96)"; toast.style.pointerEvents = "none"; if (vmToastTimer) clearTimeout(vmToastTimer); });
  toast.appendChild(close);
  var msg = document.createElement("span");
  msg.id = "vm-cart-toast-msg";
  msg.style.cssText = "flex:1;font-size:0.9rem;line-height:1.45;";
  var link = document.createElement("a");
  link.href = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.cartPageUrl) ? VM_CONFIG.cartPageUrl : "cart.html";
  link.textContent = "कार्ट देखें →";
  link.style.cssText = "background:linear-gradient(180deg,#fce09b 0%,#d89f31 100%);color:#1a0e04;font-weight:800;font-size:0.84rem;padding:6px 12px;border-radius:999px;white-space:nowrap;border:1px solid #734c0a;text-decoration:none;align-self:center;margin-top:2px;";
  toast.appendChild(msg);
  toast.appendChild(link);
  document.body.appendChild(toast);
  return toast;
}

var vmToastTimer = null;
var vmToastLastItem = "";
function showVMToast(itemName) {
  vmToastLastItem = String(itemName || "");
  var toast = ensureVMToast();
  var msg = document.getElementById("vm-cart-toast-msg");
  if (!msg) return;
  var activeLanguage = document.documentElement.getAttribute("data-vm-lang") || "hi";
  if (activeLanguage === "en") {
    var englishName = window.VMCatalog && typeof window.VMCatalog.getSingleLanguageName === "function"
      ? window.VMCatalog.getSingleLanguageName(itemName, "en")
      : "";
    msg.textContent = englishName && !/[\u0900-\u097F]/.test(englishName)
      ? "✓ " + sanitizeVMText(englishName) + " added to your cart."
      : "✓ Item added to your cart.";
  } else {
    msg.textContent = "✓ " + sanitizeVMText(itemName) + " कार्ट में जोड़ा गया।";
  }
  toast.style.opacity = "1";
  toast.style.transform = "translate(-50%,-50%) scale(1)";
  toast.style.pointerEvents = "auto";
  if (vmToastTimer) clearTimeout(vmToastTimer);
  vmToastTimer = setTimeout(function () {
    toast.style.opacity = "0";
    toast.style.transform = "translate(-50%,-50%) scale(0.96)";
    toast.style.pointerEvents = "none";
  }, 3600);
}

window.VMCartUI = {
  storageKey: (typeof VM_CONFIG !== "undefined" && VM_CONFIG.cartStorageKey) ? VM_CONFIG.cartStorageKey : "vm_cart_items_v1",
  readCart: function () {
    try {
      var raw = localStorage.getItem(this.storageKey);
      return raw ? this.normalizeItems(JSON.parse(raw)) : [];
    } catch (e) { return []; }
  },
  normalizeItems: function (items) {
    if (!Array.isArray(items)) return [];
    return items.filter(function (i) { return i && i.sku; }).map(function (i) {
      return {
        sku: String(i.sku).trim(),
        name: sanitizeVMText(vmResolveItemName(i) || String(i.sku || "").trim()),
        price: Number(i.price) || 0,
        qty: Math.max(1, Math.min(10000, Number(i.qty) || 1)),
        weightGrams: Number(i.weightGrams) || 5000
      };
    });
  },
  summarize: function (items) {
    var list = this.normalizeItems(items);
    return {
      count: list.reduce(function (s, i) { return s + i.qty; }, 0),
      total: list.reduce(function (s, i) { return s + i.price * i.qty; }, 0)
    };
  },
  addItem: function (sku, name, price) {
    var cleanSku = String(sku || "").trim().toUpperCase();
    var cleanName = sanitizeVMText(String(name || cleanSku).trim());
    var cleanPrice = Number(price) || 0;
    var items = this.readCart();
    var existing = items.find(function (i) { return i.sku === cleanSku; });
    if (existing) {
      existing.qty = Math.min(10000, existing.qty + 1);
      if (cleanPrice > 0) existing.price = cleanPrice;
    } else {
      items.push({
        sku: cleanSku,
        name: cleanName,
        price: cleanPrice,
        qty: 1,
        weightGrams: cleanSku === "VM-H02" ? 6500 : (cleanSku.indexOf("VM-H") === 0 ? 9500 : ((cleanSku.indexOf("VM-D") === 0 || cleanSku.indexOf("VM-T") === 0 || cleanSku === "VM-O04") ? 5500 : 800))
      });
    }
    try { localStorage.setItem(this.storageKey, JSON.stringify(items)); } catch (e) {}
    this.syncBadge();
    showVMToast(cleanName);
  },
  syncBadge: function () {
    var summary = this.summarize(this.readCart());
    var countEl = document.getElementById("header-cart-count");
    if (countEl) countEl.textContent = String(summary.count);
  }
};

document.addEventListener("DOMContentLoaded", function () {
  window.VMCartUI.syncBadge();
});

window.addEventListener("storage", function (event) {
  if (event.key === window.VMCartUI.storageKey) window.VMCartUI.syncBadge();
});

document.addEventListener("vm:languagechange", function () {
  var toast = document.getElementById("vm-cart-toast");
  if (vmToastLastItem && toast && toast.style.opacity === "1") showVMToast(vmToastLastItem);
});
