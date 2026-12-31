/* === VM UI UNIFIED RUNTIME (Clean, Zero-Flicker, Pinch-Zoom Safe) === */
(function () {
  if (window.__VM_UI_UNIFIED_LOADED__) return;
  window.__VM_UI_UNIFIED_LOADED__ = true;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTwoLineName(rawName) {
    if (window.VMCatalog && typeof window.VMCatalog.renderTwoLineTitleHtml === "function") {
      return window.VMCatalog.renderTwoLineTitleHtml(rawName);
    }
    var txt = String(rawName || "").replace(/\s+/g, " ").trim();
    if (!txt) return "";
    var parenMatch = txt.match(/^(.*?)\s*\(([^()]+)\)\s*(.*)$/);
    if (parenMatch && parenMatch[1].trim()) {
      var hiPart = (parenMatch[1] + " " + (parenMatch[3] || "")).replace(/\s+/g, " ").trim();
      var enPart = "(" + parenMatch[2].trim() + ")";
      return (
        '<span class="vm-card-hi-line">' + escapeHtml(hiPart) + "</span>" +
        '<span class="vm-card-en-line">' + escapeHtml(enPart) + "</span>"
      );
    }
    var latinIdx = txt.search(/[A-Za-z]/);
    if (latinIdx > 0 && /[^\x00-\x7F]/.test(txt.slice(0, latinIdx))) {
      var hi = txt.slice(0, latinIdx).replace(/[-–—|•:]+$/g, "").trim();
      var en = txt.slice(latinIdx).trim();
      if (hi && en) {
        return (
          '<span class="vm-card-hi-line">' + escapeHtml(hi) + "</span>" +
          '<span class="vm-card-en-line">' + escapeHtml(en) + "</span>"
        );
      }
    }
    return '<span class="vm-card-hi-line">' + escapeHtml(txt) + "</span>";
  }
  window.vmFormatTwoLineName = formatTwoLineName;

  function splitAndFitTitles(root) {
    if (window.VMCatalog && typeof window.VMCatalog.refreshTitles === "function") {
      window.VMCatalog.refreshTitles(root || document);
    }
  }
  window.vmFitCardTitles = splitAndFitTitles;

  function setPageAttributes() {
    var path = (window.location.pathname || "").toLowerCase();
    var isHome = path === "/" || path.endsWith("/index.html") || path === "index.html" || path === "";
    var isWorkshop = path.endsWith("/workshop.html") || path === "workshop.html" || path.endsWith("/workshop_2.html");
    var isContact = path.endsWith("/contact.html") || path === "contact.html";

    if (document.body) {
      if (isHome) document.body.setAttribute("data-vm-home-page", "1");
      if (isWorkshop) document.body.setAttribute("data-vm-workshop-page", "1");
      if (isContact) document.body.setAttribute("data-vm-contact-page", "1");
    }

    var homeHero = isHome ? (document.querySelector("section#home.hero") || document.querySelector("main > section:first-of-type")) : null;
    if (homeHero) homeHero.setAttribute("data-vm-home-hero", "1");

    var wsHero = isWorkshop ? (document.querySelector("#workshop-services") || document.querySelector("main > section:first-of-type")) : null;
    if (wsHero) wsHero.setAttribute("data-vm-workshop-hero", "1");
  }

  function enableFormAutocomplete() {
    document.querySelectorAll("input, textarea, select").forEach(function (el) {
      if (el.hasAttribute("autocomplete")) return;
      var k = ((el.name || "") + " " + (el.id || "") + " " + (el.placeholder || "") + " " + (el.type || "")).toLowerCase();
      if (k.indexOf("name") !== -1 || k.indexOf("नाम") !== -1) el.setAttribute("autocomplete", "name");
      else if (k.indexOf("tel") !== -1 || k.indexOf("phone") !== -1 || k.indexOf("mobile") !== -1 || k.indexOf("मोबाइल") !== -1) el.setAttribute("autocomplete", "tel");
      else if (k.indexOf("email") !== -1 || k.indexOf("ईमेल") !== -1) el.setAttribute("autocomplete", "email");
      else if (k.indexOf("pin") !== -1 || k.indexOf("zip") !== -1 || k.indexOf("पिन") !== -1) el.setAttribute("autocomplete", "postal-code");
      else if (k.indexOf("address") !== -1 || k.indexOf("पता") !== -1) el.setAttribute("autocomplete", "street-address");
      else el.setAttribute("autocomplete", "on");
    });
  }

  function setupMobileLeftDrawer() {
    if (document.getElementById("vm-side-drawer")) return;

    var backdrop = document.createElement("div");
    backdrop.id = "vm-drawer-backdrop";
    backdrop.className = "vm-drawer-backdrop";

    var drawer = document.createElement("aside");
    drawer.id = "vm-side-drawer";
    drawer.className = "vm-side-drawer";
    drawer.setAttribute("aria-label", "मुख्य नेविगेशन मेन्यू");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML =
      '<div class="vm-drawer-header">' +
        '<strong>विश्वकर्मा म्यूज़िकल्स</strong>' +
        '<button type="button" id="vm-drawer-close" aria-label="मेन्यू बंद करें">✕</button>' +
      '</div>' +
      '<a href="index.html">होम</a>' +
      '<a href="instruments.html">वाद्य यंत्र</a>' +
      '<a href="catalog.html">कैटलॉग</a>' +
      '<a href="workshop.html">कार्यशाला व मरम्मत</a>' +
      '<a href="downloads.html">डाउनलोड व ब्रोशर</a>' +
      '<a href="about.html">हमारे बारे में</a>' +
      '<a href="contact.html">संपर्क व दुकान</a>' +
      '<a href="privacy-policy.html">गोपनीयता नीति</a>' +
      '<a href="terms-and-conditions.html">नियम व शर्तें</a>' +
      '<a href="disclaimer.html">अस्वीकरण</a>' +
      '<hr class="vm-drawer-sep">' +
      '<div class="vm-drawer-contact">' +
        '<div>📞 कॉल: <a href="tel:+919755088022">+91 97550 88022</a></div>' +
        '<div>✉️ info@vishwakarmamusicals.in</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    var menuBtn = null;
    function openDrawer() {
      drawer.classList.add("open");
      backdrop.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
      if (closeBtn) closeBtn.focus();
    }
    function closeDrawer(restoreFocus) {
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
        if (restoreFocus) menuBtn.focus();
      }
    }

    backdrop.addEventListener("click", function () { closeDrawer(true); });
    var closeBtn = drawer.querySelector("#vm-drawer-close");
    if (closeBtn) closeBtn.addEventListener("click", function () { closeDrawer(true); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && drawer.classList.contains("open")) {
        closeDrawer(true);
      }
    });

    var headerInner = document.querySelector(".site-header .header-inner") || document.querySelector("header, .site-header, .navbar");
    if (headerInner && !document.querySelector(".vm-mobile-menu-btn")) {
      menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "vm-mobile-menu-btn";
      menuBtn.setAttribute("aria-label", "मेन्यू खोलें");
      menuBtn.setAttribute("aria-controls", "vm-side-drawer");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.textContent = "☰";
      menuBtn.addEventListener("click", openDrawer);
      headerInner.insertBefore(menuBtn, headerInner.firstChild);
    }
  }

  function rebuildTrustSectionOnce() {
    return;
  }

  function applySmartWrapping() {
    var phraseList = [
      "❖ स्था. 1990",
                  "GSTIN: 23BSDPV5529B1ZV",
      "+91 97550 88022",
      "info@vishwakarmamusicals.in",
      "अमानगंज, जिला पन्ना (म.प्र.) - 488441",
      "अमानगंज, जिला पन्ना (म.प्र.) 488441"
    ];

    document.querySelectorAll(".badge-tag, .pfn-copy, .meta-bar span, .sec-head p").forEach(function (el) {
      if (el.getAttribute("data-vm-wrapped") === "1") return;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
      var textNodes = [];
      var cur;
      while ((cur = walker.nextNode())) {
        if (cur.parentElement && cur.parentElement.closest("a, button, script, style, .vm-nowrap")) continue;
        if (cur.nodeValue && cur.nodeValue.trim()) textNodes.push(cur);
      }

      textNodes.forEach(function (tn) {
        var text = tn.nodeValue || "";
        var matchedPhrase = phraseList.find(function (p) { return text.indexOf(p) !== -1; });
        if (!matchedPhrase) return;

        var parts = text.split(matchedPhrase);
        var frag = document.createDocumentFragment();
        parts.forEach(function (part, idx) {
          if (part) frag.appendChild(document.createTextNode(part));
          if (idx < parts.length - 1) {
            var span = document.createElement("span");
            span.className = "vm-nowrap";
            span.textContent = matchedPhrase;
            frag.appendChild(span);
          }
        });
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      });

      el.setAttribute("data-vm-wrapped", "1");
    });
  }

  function setupContactSectionOnce() {
    document.querySelectorAll("section").forEach(function (sec) {
      var t = sec.textContent || "";
      if (t.indexOf("सीधा संपर्क व पता") !== -1 || t.indexOf("संपर्क व दुकान का पता") !== -1 || t.indexOf("दुकान का सटीक स्थान") !== -1) {
        sec.classList.add("vm-contact-no-shadow");
      }
    });

    var mapIframe = document.querySelector("iframe[src*='maps.google.com'], iframe[src*='google.com/maps']");
    if (!mapIframe || mapIframe.dataset.vmMapDone === "1") return;
    if (mapIframe.closest("#shop-google-map")) return;
    mapIframe.dataset.vmMapDone = "1";

    var mapWrap = mapIframe.closest(".vm-map-frame-wrap") || mapIframe.parentElement || mapIframe;
    mapWrap.classList.add("vm-map-frame-wrap");

    var target = Array.prototype.slice.call(document.querySelectorAll("h1, h2, h3, h4, section, div")).find(function (n) {
      return (n.textContent || "").indexOf("सीधा संपर्क व पता") !== -1;
    });
    if (!target) return;
    var host = target.closest("section") || target.parentElement;
    if (!host) return;

    if (!host.contains(mapWrap)) host.appendChild(mapWrap);
    if (!host.querySelector(".vm-map-below-actions")) {
      var infoBox = document.createElement("div");
      infoBox.className = "vm-map-below-actions";
      infoBox.innerHTML =
        "<p class='vm-map-address-note'>मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत | GSTIN: 23BSDPV5529B1ZV</p>" +
        "<div class='vm-map-top-row'>" +
          "<a href='tel:+919755088022' class='btn btn-gold vm-3d-btn'>📞 +91 97550 88022</a>" +
        "</div>" +
        "<div class='vm-map-bottom-row'>" +
          "<a href='mailto:info@vishwakarmamusicals.in' class='btn btn-outline vm-3d-btn'>✉️ info@vishwakarmamusicals.in</a>" +
        "</div>";
      host.appendChild(infoBox);
    }
  }

  function cleanStrayEmailTextOnce() {
    var strayRe = /"\s*>\s*info@vishwakarmamusicals\.in/gi;
    var root = document.body || document.documentElement;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var removeList = [];
    var n;
    while ((n = walker.nextNode())) {
      if (n.parentElement && n.parentElement.closest("script, style")) continue;
      var txt = n.nodeValue || "";
      if (strayRe.test(txt)) {
        strayRe.lastIndex = 0;
        var nextTxt = txt.replace(strayRe, "").trim();
        if (!nextTxt) removeList.push(n);
        else n.nodeValue = txt.replace(strayRe, "");
      }
    }
    removeList.forEach(function (item) {
      if (item.parentNode) item.parentNode.removeChild(item);
    });
  }

  function initBottomStickyBar() {
    var bars = Array.prototype.slice.call(document.querySelectorAll(".mobile-sticky-bar, .sticky-cta-bar"));
    if (!bars.length) return;
    var bar = bars[0];
    bars.slice(1).forEach(function (extra) {
      extra.classList.remove("vm-sticky-visible");
      extra.style.display = "none";
    });

    var lastScrollY = window.scrollY || window.pageYOffset || 0;
    function syncVisibility() {
      if (window.innerWidth > 768) {
        bar.classList.remove("vm-sticky-visible");
        return;
      }
      var y = window.scrollY || window.pageYOffset || 0;
      var docHeight = Math.max(document.body.scrollHeight || 0, document.documentElement.scrollHeight || 0);
      var winHeight = window.innerHeight || document.documentElement.clientHeight || 0;
      var distFromBottom = docHeight - (y + winHeight);
      var scrollingDown = y >= lastScrollY;

      if (y > 220 && scrollingDown && distFromBottom <= 320) {
        bar.classList.add("vm-sticky-visible");
      } else if (!scrollingDown || distFromBottom > 420) {
        bar.classList.remove("vm-sticky-visible");
      }
      lastScrollY = y;
    }

    window.addEventListener("scroll", syncVisibility, { passive: true });
    window.addEventListener("resize", syncVisibility, { passive: true });
    syncVisibility();
  }

  function init() {
    setPageAttributes();
    cleanStrayEmailTextOnce();
    enableFormAutocomplete();
    setupMobileLeftDrawer();
    rebuildTrustSectionOnce();
    applySmartWrapping();
    setupContactSectionOnce();
    initBottomStickyBar();
    splitAndFitTitles(document);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

/* Vishwakarma Musicals: Device Language (Default hi), Single Title in EN, & Easy Form Guides */
(function () {
  if (window.__VM_LANG_FORM_ADDON_LOADED__) return;
  window.__VM_LANG_FORM_ADDON_LOADED__ = true;

  var STORAGE_KEY = "vm_preferred_lang_v1";
  var PROFILE_KEY = "vm_customer_autofill_v1";
  var SUPPORTED_LANGS = ["hi", "en"];

  var FIELD_GUIDES = [
    { selector: 'input[name*="name" i], input[id*="name" i]', hint: "नाम में अक्षर (A-Z) और अंक (0-9) आवश्यकतानुसार लिखें — उदाहरण: Rahul Sharma", englishHint: "Use English letters (A-Z) and digits (0-9) where needed — for example, Rahul Sharma.", placeholder: "उदाहरण: Rahul Sharma", englishPlaceholder: "For example, Rahul Sharma" },
    { selector: 'input[type="tel"], input[name*="phone" i], input[name*="mobile" i]', hint: "केवल 10 अंग्रेज़ी अंक (0–9) लिखें — उदाहरण: 9876543210", englishHint: "Enter digits only (0-9), exactly 10 digits — for example, 9876543210.", placeholder: "उदाहरण: 9876543210", englishPlaceholder: "Example: 9876543210" },
    { selector: 'input[name*="pin" i], input[id*="pin" i], input[name*="postal" i]', hint: "केवल 6 अंग्रेज़ी अंक (0–9) लिखें — उदाहरण: 488441", englishHint: "Enter digits only (0-9), exactly 6 digits — for example, 488441.", placeholder: "उदाहरण: 488441", englishPlaceholder: "Example: 488441" },
    { selector: 'input[name*="city" i], input[id*="city" i]', hint: "शहर/कस्बे का नाम अंग्रेज़ी अक्षरों (A-Z) और आवश्यक अंकों (0-9) में लिखें — उदाहरण: Panna", englishHint: "Enter the city or town using English letters (A-Z) and digits (0-9) where needed — for example, Panna.", placeholder: "उदाहरण: Amanganj", englishPlaceholder: "Example: Amanganj" },
    { selector: 'textarea[name*="address" i], input[name*="address" i], textarea[id*="address" i]', hint: "पूरा पता अंग्रेज़ी अक्षरों (A-Z) और अंकों (0-9) में लिखें — उदाहरण: Ward No. 5, Main Road, Near Temple, PIN 488441", englishHint: "Enter the full address using English letters (A-Z) and digits (0-9) — for example, Ward No. 5, Main Road, PIN 488441.", placeholder: "उदाहरण: Main Market Road, Pin 488441", englishPlaceholder: "Example: Main Market Road, PIN 488441" }
  ];

  function detectDeviceLanguage() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.indexOf(saved.toLowerCase()) !== -1) return saved.toLowerCase();
    } catch (e) {}
    return "hi";
  }

  function stripParentheticalForEnglish(text) {
    if (!text) return "";
    return String(text).replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s{2,}/g, " ").trim();
  }

  function translateTextNodeValue(text, activeLang) {
    if (typeof text !== "string") return text;
    return activeLang === "en" ? translateValue(text) : text;
  }

  var VM_TRANSLATIONS_EN = {
    "विश्वकर्मा म्यूज़िकल्स": "Vishwakarma Musicals",
    "होम": "Home",
    "वाद्य यंत्र": "Instruments",
    "वर्कशॉप व मरम्मत": "Workshop & Repair",
    "डाउनलोड": "Downloads",
    "हमारे बारे में": "About Us",
    "संपर्क व दुकान": "Contact",
    "संपर्क व पता": "Contact",
    "कार्ट": "Cart",
    "कैटलॉग": "Catalog",
    "चेकआउट": "Checkout",
    "गोपनीयता नीति": "Privacy Policy",
    "नियम व शर्तें": "Terms & Conditions",
    "अस्वीकरण": "Disclaimer",
    "मुख्य नेविगेशन": "Main navigation",
    "मुख्य नेविगेशन मेन्यू": "Main navigation menu",
    "मेन्यू खोलें": "Open menu",
    "मेन्यू बंद करें": "Close menu",
    "भाषा चुनें": "Choose Language",
    "सभी वाद्य": "All instruments",
    "हारमोनियम": "Harmonium",
    "सफ़री हारमोनियम": "Safri Harmonium",
    "सफ़री": "Safri",
    "ढोलक": "Dholak",
    "तबला": "Tabla",
    "बांसुरी": "Bansuri",
    "झीका": "Jheeka",
    "झांझ": "Jhanjh",
    "मंजीरा": "Manjeera",
    "पारंपरिक लकड़ी का डमरू": "Traditional Wooden Damru",
    "लोक वाद्य": "Folk Instruments",
    "सहायक सामग्री": "Accessories",
    "धोंकनी": "Bellows",
    "मुख्य शिल्पकार": "Master Craftsman",
    "संस्थापक व मुख्य शिल्पकार": "Founder & Master Craftsman",
    "स्था. 1990": "Est. 1990",
    "स्थापित 1990": "Established 1990",
    "स्थापना 1990": "Est. 1990",
    "मुख्य शिल्पकार तुलसीदास विश्वकर्मा": "Master Craftsman Tulsidas Vishwakarma",
    "कार्यशाला सेवा": "Workshop service",
    "अमानगंज कार्यशाला में उपलब्ध": "Available at the Amanganj workshop",
    "संपर्क करें": "Contact us",
    "कार्ट देखें →": "View cart →",
    "कार्ट में जोड़ें": "Add to cart",
    "कार्ट देखें": "View cart",
    "वाद्य संग्रह देखें →": "View instruments →",
    "वाद्य संग्रह देखें": "View instruments",
    "सेवा विवरण देखें": "View service details",
    "सेवा विवरण देखें →": "View service details →",
    "विवरण": "Details",
    "कोड (SKU)": "Code (SKU)",
    "अनुमानित मूल्य": "Estimated price",
    "मूल्य": "Price",
    "श्रेणी व शिल्प विवरण": "Category & craft details",
    "सेवा कोड": "Service code",
    "कार्य विवरण": "Work details",
    "परामर्श": "Consultation",
    "कॉल करें": "Call",
    "कृपया पहले": "Please first",
    "कोई वाद्य नहीं मिला।": "No instruments were found.",
    "ऑर्डर या मरम्मत कार्य की स्थिति": "Order or repair status",
    "स्थिति देखें": "Check status",
    "स्थिति जाँची जा रही है...": "Checking status...",
    "मरम्मत कार्य की स्थिति": "Repair status",
    "ऑर्डर / बिल की स्थिति": "Order / invoice status",
    "जॉब ID": "Job ID",
    "रिकॉर्ड ID": "Record ID",
    "स्थिति": "Status",
    "वाद्य": "Instrument",
    "संभावित तिथि": "Estimated date",
    "भुगतान": "Payment",
    "डिलीवरी": "Delivery",
    "कूरियर ट्रैकिंग": "Courier tracking",
    "ऑर्डर / इनवॉइस / जॉब ID *": "Order / invoice / job ID *",
    "मोबाइल नंबर के अंतिम 4 अंक *": "Last 4 digits of mobile number *",
    "ऑर्डर / मरम्मत स्टेटस जाँचें": "Check order / repair status",
    "आपका कार्ट अभी खाली है।": "Your cart is empty.",
    "कार्ट खाली है।": "The cart is empty.",
    "मात्रा घटाएं": "Decrease quantity",
    "मात्रा बढ़ाएं": "Increase quantity",
    "हटाएं": "Remove",
    "कुल वाद्य": "Total items",
    "कुल वाद्य मूल्य": "Total item value",
    "+ और वाद्य जोड़ें": "+ Add more instruments",
    "चेकआउट पर आगे बढ़ें →": "Continue to checkout →",
    "चुने गए वाद्य यंत्र": "Selected instruments",
    "ऑर्डर पुष्टि व शिपिंग गणना के लिए आगे बढ़ने से पहले आइटम और मात्रा जांचें।": "Review items and quantities before continuing to order confirmation and shipping calculation.",
    "ऑर्डर चेकआउट": "Order checkout",
    "ग्राहक व डिलीवरी विवरण": "Customer and delivery details",
    "पूरा नाम": "Full name",
    "मोबाइल नंबर (10 अंक)": "Mobile number (10 digits)",
    "डिलीवरी पिनकोड (6 अंक)": "Delivery PIN code (6 digits)",
    "पूरा डिलीवरी पता (मकान/गली/शहर/राज्य)": "Complete delivery address (house/street/city/state)",
    "अपना नाम दर्ज करें": "Enter your name",
    "10 अंकों का मोबाइल नंबर": "10-digit mobile number",
    "जैसे 488441": "For example, 488441",
    "मकान नं., मोहल्ला/मार्ग, शहर, जिला, राज्य": "House no., locality/road, city, district, state",
    "ऑर्डर विवरण सबमिट करें →": "Submit order details →",
    "← कार्ट बदलें": "← Edit cart",
    "कार्ट व शिपिंग सारांश": "Cart and shipping summary",
    "कुल वाद्य मूल्य:": "Total item value:",
    "अनुमानित पार्सल शिपिंग:": "Estimated parcel shipping:",
    "अनुमानित कुल राशि:": "Estimated total:",
    "पिनकोड के अनुसार शिपिंग अनुमान देखें और वाद्य यंत्र ऑर्डर का विवरण सबमिट करें।": "View the shipping estimate by PIN code and submit your instrument order details.",
    "सेव किया गया पता / विवरण ऑटो-फ़िल करें": "Autofill saved address / details",
    "कृपया केवल अंग्रेज़ी अक्षरों (A, B, C, D...) और अंकों में लिखें।": "Please use English letters (A, B, C, D...) and numbers only.",
    "अभी वाद्य सूची उपलब्ध नहीं हो सकी": "The instrument list is currently unavailable",
    "वाद्य सूची लोड हो रही है...": "Loading the instrument list...",
    "वाद्य विवरण लोड हो रहा है...": "Loading instrument details...",
    "वाद्य की जानकारी तैयार की जा रही है।": "Preparing instrument details.",
    "वाद्य विवरण और उपलब्ध जानकारी तैयार की जा रही है।": "Preparing instrument details and availability information.",
    "वाद्य संग्रह पर जाएं": "Go to instrument collection",
    "वाद्य विवरण नहीं मिल सका": "Instrument details could not be found",
    "ऑर्डर विवरण दर्ज हो गया है।": "Order details have been recorded.",
    "ऑर्डर भेजने में समस्या आई।": "There was a problem submitting the order.",
    "दिए गए विवरण से कोई रिकॉर्ड नहीं मिला।": "No record was found for the details provided.",
    "ऑनलाइन स्थिति देखने में समस्या आ रही है।": "There is a problem checking status online.",
    "❖ सुरक्षित ऑनलाइन स्टेटस जाँच ❖": "❖ Secure online status lookup ❖",
    "❖ गूगल मैप्स लोकेशन ❖": "❖ Google Maps location ❖",
    "दुकान का सटीक स्थान": "Exact shop location",
    "हरदौल मंदिर के पास": "Near Hardaul Temple",
    "मकान नं. 109": "House No. 109",
    "शाला मोहल्ला, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत": "Shala Mohalla, Amanganj, District Panna, Madhya Pradesh - 488441, India",
    "फ़ोन": "Phone",
    "ईमेल": "Email",
    "आधिकारिक ईमेल": "Official email",
    "सीधा कॉल": "Direct call",
    "पता": "Address",
    "कार्यशाला पता": "Workshop address",
    "कार्यशाला व दुकान पता": "Workshop and shop address",
    "सीधा संपर्क व पता": "Direct contact and address",
    "संपर्क व दुकान का पता": "Contact and shop address",
    "दुकान व कार्यशाला का पता": "Shop and workshop address",
    "समय व पंजीकरण": "Hours and registration",
    "प्रतिदिन सुबह 9:00 बजे से रात 9:00 बजे तक": "Daily, 9:00 AM to 9:00 PM",
    "सोशल मीडिया व व्हाट्सएप लिंक": "Social media and WhatsApp links",
    "हर ऑनलाइन ऑर्डर भुगतान सत्यापन (PAYMENT_REVIEW → VERIFIED) के बाद ही प्रसंस्करण व डिस्पैच के लिए आगे बढ़ता है।": "Each online order proceeds to processing and dispatch only after payment verification (PAYMENT_REVIEW → VERIFIED).",
    "हमारे बारे में | विश्वकर्मा म्यूज़िकल्स अमानगंज (स्था. 1990)": "About Us | Vishwakarma Musicals Amanganj (Est. 1990)",
    "विश्वकर्मा म्यूज़िकल्स की विरासत": "The Legacy of Vishwakarma Musicals",
    "वर्ष 1990 में स्थापित विश्वकर्मा म्यूज़िकल्स, ": "Vishwakarma Musicals, established in 1990, ",
    "में स्थित एक पारंपरिक वाद्य निर्माण, ट्यूनिंग और मरम्मत केंद्र है।": "is a traditional instrument-making, tuning, and repair center.",
    "निर्माण, धोंकनी व पुड़ों का संतुलन तथा मरम्मत कार्य संभालते हैं।": "They personally handle instrument making, Bellows fitting, drumhead balancing, and repairs.",
    "संस्थापक व मुख्य शिल्पकार तुलसी दास विश्वकर्मा स्वयं हारमोनियम, ढोलक, तबला, बांसुरी, झीका, पारंपरिक लकड़ी का डमरू और अन्य पारंपरिक वाद्यों का": "Founder and Master Craftsman Tulsidas Vishwakarma personally makes harmoniums, dholaks, tablas, Bansuri, Jheeka, Traditional Wooden Damru, and other traditional instruments.",
    "सीजन्ड लकड़ी व शुद्ध सामग्री": "Seasoned wood and pure materials",
    "लकड़ी और सामग्री का सत्यापित विवरण हर वाद्य के व्यक्तिगत उत्पाद पृष्ठ पर देखें।": "See each instrument’s individual product page for verified wood and material details.",
    "स्वर व धोंकनी की परख": "Testing of tone and breath control",
    "हर वाद्य की हवा के प्रवाह, धोंकनी की कसावट और स्वर मिलान को कार्यशाला में परखने के बाद ही सौंपा जाता है।": "Each instrument is delivered only after testing the airflow, reed tension, and tone matching in the workshop.",
    "सीधा मार्गदर्शन व सहायता": "Direct guidance and support",
    "सही वाद्य चुनने या मरम्मत की जानकारी के लिए सीधे +91 97550 88022 या info@vishwakarmamusicals.in पर जुड़ें।": "For information on choosing the right instrument or repairs, contact us directly at +91 97550 88022 or info@vishwakarmamusicals.in.",
    "📞 विशेषज्ञ को कॉल करें": "📞 Call expert",
    "विश्वकर्मा म्यूज़िकल्स लोगो": "Vishwakarma Musicals Logo",
    "तुलसी दास विश्वकर्मा — संस्थापक व मुख्य शिल्पकार": "Tulsidas Vishwakarma — Founder and Master Craftsman",
    "तुलसी दास विश्वकर्मा": "Tulsidas Vishwakarma",
    "आपका कार्ट | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Your Cart | Vishwakarma Musicals Amanganj",
    "• दर: ₹": " • Rate: ₹",
    "❖ स्था. 1990 • आपका शॉपिंग कार्ट ❖": "❖ Est. 1990 • Your Shopping Cart ❖",
    "❖ स्था. 1990 • आधिकारिक मूल्य एवं सेवा सूची ❖": "❖ Est. 1990 • Official Price and Service List ❖",
    "आधिकारिक वाद्य यंत्र एवं कार्यशाला सेवा कैटलॉग | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Official Musical Instruments and Workshop Service Catalog | Vishwakarma Musicals Amanganj",
    "विश्वकर्मा म्यूज़िकल्स — संपूर्ण कैटलॉग": "Vishwakarma Musicals — Complete Catalog",
    "हस्तनिर्मित हारमोनियम, शीशम ढोलक, तबला, झीका, मंजीरा, बांसुरी तथा अमानगंज कार्यशाला की मरम्मत सेवाओं की लाइव सूची।": "Live list of repair services for handmade harmoniums, sheesham dholaks, tablas, Jheeka, Manjeeras, flutes, and the Amanganj Workshop.",
    "🖨️ कैटलॉग प्रिंट / PDF सेव करें": "🖨️ Print / Save PDF",
    "📞 +91 97550 88022 पर कॉल करें": "📞 Call +91 97550 88022",
    "हस्तनिर्मित शास्त्रीय व लोक वाद्य यंत्र निर्माण, ट्यूनिंग एवं मरम्मत कार्यशाला (स्था. 1990)": "Workshop for the Making, Tuning, and Repair of Handmade Classical and Folk Instruments (Est. 1990)",
    "मुख्य शिल्पकार: श्री तुलसी दास विश्वकर्मा | GSTIN:": "Master Craftsman: Mr. Tulsidas Vishwakarma | GSTIN:",
    "वेबसाइट:": "Website:",
    "मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत": "House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India",
    "⏳ आधिकारिक कैटलॉग तैयार किया जा रहा है...": "⏳ Preparing the official catalog...",
    "१. हस्तनिर्मित वाद्य यंत्र संग्रह (Musical Instruments)": "1. Collection of Handmade Musical Instruments",
    "वाद्य यंत्र का नाम": "Name of the instrument",
    "⏳ वाद्य यंत्रों की सूची तैयार की जा रही है...": "⏳ Preparing the instrument list...",
    "२. कार्यशाला मरम्मत एवं सुर मिलान सेवाएँ (केवल अमानगंज कार्यशाला में उपलब्ध)": "2. Workshop Repairs and Instrument Tuning Services (Available only at the Amanganj workshop)",
    "मरम्मत / ट्यूनिंग सेवा का नाम": "Name of Repair / Tuning Service",
    "सेवा शुल्क (GST सहित)": "Service Fee (including GST)",
    "महत्वपूर्ण व्यावसायिक एवं कार्यशाला नियम": "Important Business and Workshop Rules",
    "⏳ कार्यशाला सेवाओं की सूची तैयार की जा रही है...": "⏳ Preparing the workshop service list...",
    "सीधा संपर्क:": "Direct contact:",
    "किसी भी वाद्य यंत्र की उपलब्धता, कस्टम निर्माण या मरम्मत परामर्श के लिए सीधे": "For instrument availability, custom orders, or repair advice, call",
    "पर वॉयस कॉल करें।": ".",
    "कूरियर शिपिंग नीति:": "Courier Shipping Policy:",
    "Delhivery One कूरियर द्वारा देशव्यापी डिलीवरी": "Nationwide delivery by Delhivery One courier",
    "केवल नए वाद्य यंत्रों की खरीद": "the purchase of new musical instruments only",
    "पर लागू है (कूरियर शुल्क पिनकोड व वजन के अनुसार अलग से देय होगा)।": "Applies to (Courier charges will be payable separately based on PIN code and weight).",
    "कार्यशाला उपस्थिति नियम:": "Workshop Attendance Rules:",
    "सभी मरम्मत और ट्यूनिंग सेवाओं (तबला रिपेयरिंग VM-R20 सहित) के लिए ग्राहक का वाद्य यंत्र लेकर": "Picking up the customer's instrument for all repair and tuning services (including Tabla Repairing VM-R20)",
    "अमानगंज कार्यशाला आने से पहले +91 97550 88022 पर कॉल करके समय व व्यवस्था की पुष्टि करें": "please call +91 97550 88022 to confirm timing and availability before visiting the Amanganj Workshop",
    "अग्रिम भुगतान नीति:": "Advance Payment Policy:",
    "है।": ".",
    "नए वाद्य यंत्रों के ऑर्डर की कार्यशाला तैयारी या डिस्पैच से पहले": "Before workshop preparation or dispatch of orders for new instruments",
    "UPI अथवा HDFC Bank Transfer द्वारा अग्रिम/पूर्ण भुगतान": "Advance/Full Payment via UPI or HDFC Bank Transfer",
    "📞 अभी कॉल करें": "Call now",
    "(Zoho इनवॉइस के अनुसार) अनिवार्य है।": "(As per Zoho Invoice) is mandatory.",
    "🎵 वाद्य संग्रह": "🎵 Instrumental Collection",
    "हस्तनिर्मित वाद्य यंत्र संग्रह तालिका": "Handcrafted Musical Instruments Collection Table",
    "कार्यशाला मरम्मत एवं सुर मिलान सेवाएँ तालिका": "Workshop Repair and Instrument Tuning Services Table",
    "चेकआउट व ऑर्डर | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Checkout & Order | Vishwakarma Musicals Amanganj",
    "❖ स्था. 1990 • सुरक्षित ऑर्डर व शिपिंग ❖": "❖ Est. 1990 • Secure Ordering & Shipping ❖",
    "पार्सल शिपिंग वजन और पिनकोड दूरी के आधार पर अनुमानित है। विशेष सहायता के लिए +91 97550 88022 पर कॉल करें।": "Parcel shipping is estimated based on weight and PIN code distance. For special assistance, call +91 97550 88022.",
    "संपर्क, स्टेटस जाँच व दुकान का पता | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Contact, Status Check and Store Address | Vishwakarma Musicals Amanganj",
    "❖ स्था. 1990 • अमानगंज, जिला पन्ना (म.प्र.) ❖": "❖ Estd. 1990 • Amanganj, District Panna (M.P.) ❖",
    "वाद्य खरीद, डिलीवरी या कार्यशाला में मरम्मत की जानकारी के लिए सीधे संपर्क करें।": "Contact directly for information on instrument purchase, delivery or repair at the workshop.",
    "फ़ोन व आधिकारिक ईमेल": "Phone and official email",
    "📞 अभी कॉल करें (+91 97550 88022)": "📞 Call now",
    "अपना ऑर्डर / इनवॉइस / जॉब ID और पंजीकृत मोबाइल नंबर के अंतिम 4 अंक दर्ज करें।": "Enter your order / invoice / job ID and the last 4 digits of your registered mobile number.",
    "📞 सहायता: +91 97550 88022": "📞 Support: +91 97550 88022",
    "🗺️ Google Maps में रास्ता खोलें": "🗺️ Open in Google Maps",
    "जैसे: WR-2026-001 या ORD-2026-...": "For example: WR-2026-001 or ORD-2026-...",
    "जैसे: 8022": "For example: 8022",
    "विश्वकर्मा म्यूज़िकल्स अमानगंज Google Maps लोकेशन": "Vishwakarma Musicals Amanganj Google Maps Location",
    "अस्वीकरण | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Disclaimer | Vishwakarma Musicals, Amanganj",
    "❖ नीति व विधिक मानक ❖": "❖ Policy and Legal Standards ❖",
    "❖ आधिकारिक मानक: 1990 से स्थापित परंपरा (अद्यतन: 2026)": "❖ Official Standard: Tradition established since 1990 (Updated: 2026)",
    "पोर्टल पर उल्लिखित संदर्भ जैसे \"1990 से स्थापित\" और \"5.0★ Google रेटिंग\" हमारी कार्यशाला के वास्तविक ऐतिहासिक अनुभव और Google Business Profile पर संतुष्ट ग्राहकों द्वारा दी गई सार्वजनिक समीक्षाओं पर आधारित हैं।": "References on this portal, such as \"Established 1990\" and \"5.0★ Google Rating\", are based on our workshop's actual history and public reviews shared by satisfied customers on Google Business Profile.",
    "विश्वकर्मा म्यूज़िकल्स (अमानगंज, जिला पन्ना) — प्राकृतिक काष्ठ, चर्म, वाद्य ट्यूनिंग व वेबसाइट सूचनाओं संबंधी स्पष्टीकरण।": "Vishwakarma Musicals (Amanganj, Panna District) — Clarifications regarding natural wood, leather, instrument tuning and website information.",
    "विधिक स्पष्टीकरण एवं तकनीकी प्रकटीकरण": "Legal Clarifications and Technical Disclosures",
    "१. सामान्य सूचनात्मक उद्देश्य": "1. General Informational Purposes",
    "कार्यशाला सेवाओं के परिचय व ऑर्डर बुकिंग मार्गदर्शन हेतु प्रस्तुत किए गए हैं।": "Introductions to workshop services and guidance for order booking are provided.",
    "इस आधिकारिक वेब पोर्टल पर प्रकाशित समस्त पाठ्य सामग्री, छायाचित्र, ऑडियो-विजुअल संदर्भ और सेवा विवरण विश्वकर्मा म्यूज़िकल्स के पारंपरिक शिल्प, वाद्य संग्रह तथा": "All textual content, photographs, audio-visual references and service details published on this official web portal are the property of Vishwakarma Musicals and are protected by copyright.",
    "२. प्राकृतिक सामग्री एवं हस्तशिल्प की स्वाभाविक भिन्नता": "2. Natural Variation in Materials and Handcrafted Work",
    "सभी वाद्यों की लकड़ी और सामग्री का सत्यापित विवरण संबंधित उत्पाद पृष्ठ पर देखें।": "See the relevant product page for verified wood and material details for each instrument.",
    "पशु चर्म, प्राकृतिक बांस और पीतल/कांसा जैसी धातुओं से शुद्ध हस्तशिल्प द्वारा निर्मित किए जाते हैं:": "Made by pure handcrafting from animal hide, natural bamboo, and metals like brass/bronze:",
    "काष्ठ के प्राकृतिक रेशे (Wood Grain):": "Natural Wood Grain:",
    "हर वाद्य की लकड़ी और सामग्री का सत्यापित विवरण उसके व्यक्तिगत उत्पाद पृष्ठ पर देखें।": "See each instrument’s individual product page for verified wood and material details.",
    "यह किसी प्रकार का निर्माण दोष नहीं, बल्कि मौलिक काष्ठ का स्वाभाविक लक्षण है।": "This is not a manufacturing defect of any kind, but a natural characteristic of the original wood.",
    "चमड़े के पुड़े व स्याही:": "Leather Drumheads (Puda) and Syahi:",
    "ढोलक व तबले पर प्रयुक्त शोधित खाल (पुड़े) और हाथ से लगाई जाने वाली पारंपरिक काली स्याही मौसम (नमी व तापमान) के प्रति संवेदनशील होती है।": "The seasoned leather drumheads (Puda) and hand-applied traditional black Syahi used on dholaks and tablas are sensitive to weather conditions (humidity and temperature).",
    "प्राकृतिक बांसुरी:": "Natural Bamboo Flute:",
    "असमिया प्राकृतिक बांस की मोटाई, गांठों की दूरी और आंतरिक गोलाई में सूक्ष्म प्राकृतिक भिन्नता स्वाभाविक होती है।": "Subtle natural variations in the thickness of Assamese natural bamboo, the distance between the knots, and the internal curvature are inherent.",
    "३. मौसम का प्रभाव एवं सुर रख-रखाव संबंधी दायित्व": "3. Impact of weather and responsibility for maintenance",
    "भौतिक खिंचाव:": "Physical Expansion & Tension:",
    "ऋतु परिवर्तन (वर्षा ऋतु की सीलन, शीत ऋतु की शुष्कता अथवा ग्रीष्म ऋतु की तपन) के साथ हारमोनियम की रीड्स के सुरों में सूक्ष्म बदलाव आना अथवा ढोलक/तबले के पुड़ों का ढीला": "Subtle changes in the tones of the harmonium reeds or loosening of the heads of the dholak/tabla with changes in the season (dampness of the rainy season, dryness of the winter season or heat of the summer season)",
    "या कड़ा होना एक स्वाभाविक भौतिक प्रक्रिया है।": "Or hardening is a natural physical process.",
    "रख-रखाव दायित्व:": "Maintenance Responsibility:",
    "वाद्य यंत्र और हारमोनियम की धोंकनी को सीधे पानी, अत्यधिक नमी, सीलन अथवा बंद गाड़ी की तेज़ धूप से बचाकर रखना ग्राहक का प्राथमिक दायित्व है।": "It is the customer's primary responsibility to protect the musical instrument and the harmonium bellows from direct water, excessive moisture, dampness, or intense heat inside a closed vehicle.",
    "४. ध्वनि, स्वर एवं वादन अनुभव की निर्भरता": "4. Dependence on sound, tone, and playing experience",
    "निर्भर करता है।": "it all depends.",
    "किसी भी वाद्य यंत्र से उत्पन्न होने वाला अंतिम नाद और स्वर कलाकार की व्यक्तिगत वादन शैली, धोंकनी चलाने के संतुलन, थाप देने की तकनीक और कक्ष की ध्वनिकी (Room Acoustics) पर": "The final sound and tone produced by any musical instrument depend on the artist's individual playing style, the balance of bowing, the striking technique, and the acoustics of the room.",
    "परखकर चयन की परंपरा:": "Tradition of Selection by Testing:",
    "इन्हीं सूक्ष्म सांगीतिक कारणों से हम सभी संगीत साधकों और ग्राहकों को अमानगंज कार्यशाला में व्यक्तिगत रूप से बैठकर, स्वयं बजाकर और सुर की तसल्ली करके भी वाद्य चयन": "For these subtle musical reasons, we recommend that all music enthusiasts and customers personally visit the AmanGanj Workshop to select their instrument by sitting with it, playing it themselves, and verifying the tone.",
    "करने का पूर्ण अवसर प्रदान करते हैं।": "Provide a full opportunity to do so.",
    "५. मुद्रण त्रुटि एवं मूल्य स्पष्टीकरण": "5. Printing Error and Price Clarification",
    "व्यक्तिगत परीक्षण अथवा Zoho कोटेशन में दी गई आधिकारिक पुष्टि ही अंतिम व मान्य होगी।": "Only personal verification or official confirmation provided in the Zoho quotation will be final and valid.",
    "यदि किसी तकनीकी या मानवीय मुद्रण त्रुटि (Typographical Error) के कारण किसी वाद्य अथवा मरम्मत सेवा का मूल्य या विवरण त्रुटिपूर्ण प्रदर्शित होता है, तो कार्यशाला द्वारा": "If the price or description of an instrument or repair service is displayed incorrectly due to a technical or human typographical error, then the workshop will",
    "६. ऐतिहासिक आंकड़े एवं बाहरी लिंक्स": "6. Historical data and external links",
    "पोर्टल पर उल्लिखित संदर्भ जैसे \"1990 से स्थापित\" और \"5.0★ Google रेटिंग\" हमारी कार्यशाला के वास्तविक ऐतिहासिक अनुभव और Google Business Profile पर संतुष्ट ग्राहकों": "References mentioned on the portal, such as \"Established since 1990\", \"35+ years of craftsmanship tradition\" and \"5.0★ Google Rating\", reflect the genuine historical experience of our workshop and the satisfaction of customers on our Google Business Profile.",
    "७. विधिक स्पष्टीकरण एवं संपर्क सूत्र": "7. Legal Clarifications and Contact Information",
    "द्वारा दी गई सार्वजनिक समीक्षाओं पर आधारित हैं।": "Based on public reviews provided by .",
    "शिकायत निवारण अधिकारी": "Grievance Redressal Officer",
    "इस अस्वीकरण, वाद्य सामग्री अथवा किसी विधिक स्पष्टीकरण के संबंध में किसी भी जिज्ञासा के समाधान हेतु आप सीधे संपर्क कर सकते हैं:": "You can contact directly to resolve any query regarding this disclaimer, the instrumental material or any legal clarification:",
    "श्री तुलसी दास विश्वकर्मा": "Mr. Tulsidas Vishwakarma",
    "आधिकारिक विधिक ईमेल": "Official Legal Email",
    "फ़ोन संपर्क": "Phone contact",
    "कार्यशाला व पत्राचार पता": "Workshop and Correspondence Address",
    "विश्वकर्मा म्यूज़िकल्स, मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत": "Vishwakarma Musicals, House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India",
    "📞 +91 97550 88022 पर कॉल द्वारा संपर्क करें": "📞 Contact us by calling +91 97550 88022",
    "✉️ आधिकारिक ईमेल भेजें": "✉️ Send an official email",
    "आधिकारिक कैटलॉग, रख-रखाव गाइड व विज़िटिंग कार्ड डाउनलोड | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Download Official Catalog, Maintenance Guide and Visiting Card | Vishwakarma Musicals Amanganj",
    "❖ स्था. 1990 • आधिकारिक दस्तावेज़ व मार्गदर्शिका केंद्र ❖": "❖ Est. 1990 • Official Document & Guidance Center ❖",
    "डाउनलोड एवं प्रिंट संसाधन केंद्र": "Download and Print Resource Center",
    "A4 प्रिंट व PDF रेडी": "A4 Print and PDF Ready",
    "विश्वकर्मा म्यूज़िकल्स का आधिकारिक वाद्य कैटलॉग, हारमोनियम धोंकनी व ढोलक रख-रखाव निर्देशिका और डिजिटल विज़िटिंग कार्ड सीधे देखें व PDF में सहेजें।": "View the official instrument catalog of Vishwakarma Musicals, the maintenance guide for harmonium Bellows and dholak, and the digital visiting card directly and save them as PDFs.",
    "आधिकारिक वाद्य एवं सेवा कैटलॉग": "Official Instrument and Service Catalog",
    "स्केल चेंजर हारमोनियम, शीशम ढोलक, तबला, झीका, मंजीरा, बांसुरी तथा अमानगंज कार्यशाला की मरम्मत सेवाओं की लाइव सूची।": "Live list of repair services for Scale Changer Harmonium, Sheesham Dholak, Tabla, Jheeka, Manjeera, Flute and Amanganj Workshop.",
    "📜 कैटलॉग खोलें व PDF सेव करें →": "📜 Open the catalog and save as PDF →",
    "रख-रखाव निर्देशिका": "Maintenance Manual",
    "वाद्य यंत्र सुरक्षा एवं मौसम देखभाल गाइड": "Instrument Safety and Weather Care Guide",
    "हारमोनियम की धोंकनी और पीतल रीड्स को नमी से बचाने तथा ढोलक व तबले के प्राकृतिक चमड़े के पुड़ों की उम्र बढ़ाने के शिल्प नियम।": "Craft rules for protecting the Bellows and brass reeds of the harmonium from moisture and for increasing the lifespan of the natural leather heads of the dholak and tabla.",
    "📖 नीचे निर्देशिका पढ़ें ↓": "📖 Read the directory below ↓",
    "संपर्क कार्ड (.vcf)": "Contact Card (.vcf)",
    "डिजिटल विज़िटिंग कार्ड": "Digital Visiting Card",
    "मुख्य शिल्पकार श्री तुलसीदास विश्वकर्मा का सीधा फ़ोन नंबर, आधिकारिक ईमेल, कार्यशाला पता और GSTIN विवरण एक क्लिक में फ़ोन में सहेजें।": "Save Master Craftsman Tulsidas Vishwakarma’s direct phone number, official email, workshop address, and GSTIN details to your phone in one click.",
    "⬇️ संपर्क (.vcf) फ़ोन में सेव करें": "⬇️ Save contact (.vcf) to phone",
    "वाद्य रख-रखाव नियम एवं डिजिटल विज़िटिंग कार्ड": "Instrument Maintenance Rules and Digital Visiting Card",
    "✦ शिल्पकार के विशेष सुझाव ✦": "✦ Special tips from the craftsman ✦",
    "वाद्य यंत्र रख-रखाव एवं कार्यशाला नीति": "Instrument Maintenance and Workshop Policy",
    "आपके वाद्य यंत्रों का मधुर सुर और मज़बूती वर्षों तक बनाए रखने के लिए आवश्यक सावधानियाँ।": "Precautions necessary to maintain the melodious tone and durability of your instruments for years to come.",
    "हारमोनियम:": "Harmonium:",
    "ढोलक व तबला पुड़े:": "Dholak and Tabla Drumheads:",
    "बजाने के बाद स्टॉपर बंद रखें और धोंकनी को पूरी तरह अंदर दबाकर लॉक करें। वाद्य को कभी भी सीलन वाली दीवार या सीधी तेज़ धूप में न रखें।": "After playing, keep the stopper closed and lock the Bellows by pushing them fully inward. Never place the instrument against a damp wall or in direct, strong sunlight.",
    "वर्षा ऋतु में अत्यधिक नमी से बचाने के लिए वाद्य को सूखे कपड़े या कवर में रखें। तान कसने के बाद लंबे समय तक बिना बजाए अत्यधिक तनाव में न छोड़ें।": "Keep the instrument wrapped in a dry cloth or cover to protect it from excessive moisture during the rainy season. After tuning the strings, do not leave the instrument under excessive tension for a long time without playing it.",
    "झीका, मंजीरा व बांसुरी:": "Jheeka, Manjeera and Flute:",
    "कूरियर व मरम्मत नियम:": "Courier and Repair Policy:",
    "उपयोग के बाद सूखे सूती कपड़े से पोंछकर रखें ताकि पीतल/कांसा की चमक और बांसुरी की प्राकृतिक नमी संतुलित बनी रहे।": "After use, wipe with a dry cotton cloth to maintain the shine of the brass/bronze and the natural moisture balance of the flute.",
    "Delhivery One कूरियर शिपिंग केवल नए वाद्य यंत्रों के ऑर्डर पर उपलब्ध है।": "Delhivery One courier shipping is only available for orders of new musical instruments.",
    "मरम्मत या सुर मिलान के लिए अमानगंज कार्यशाला आने से पहले +91 97550 88022 पर कॉल करें।": "For repairs or tuning, please call +91 97550 88022 before visiting the Amanganj workshop.",
    "ऑर्डर एवं भुगतान नियम:": "Order and Payment Terms:",
    "नए वाद्य यंत्र की कार्यशाला तैयारी या डिस्पैच से पहले UPI अथवा HDFC Bank Transfer द्वारा अग्रिम/पूर्ण भुगतान अनिवार्य है।": "Advance/full payment via UPI or HDFC Bank Transfer is mandatory before the workshop preparation or dispatch of the new instrument.",
    "🖨️ इस गाइड को प्रिंट / PDF सेव करें": "🖨️ Print / Save this guide as a PDF",
    "विशेषज्ञता:": "Specialization:",
    "हारमोनियम, शीशम ढोलक, तबला, झीका, मंजीरा, बांसुरी व संपूर्ण वाद्य मरम्मत एवं कार्यशाला जाँच।": "Harmonium, Sheesham Dholak, Tabla, Jheeka, Manjeera, Flute and Complete Instrument Repair and 440Hz Tuning.",
    "🖨️ कार्ड प्रिंट / PDF": "🖨️ Print Card / PDF",
    "प्रतिदिन सुबह 9:00 से रात 9:00 बजे तक": "Every day from 9:00 a.m. to 9:00 p.m.",
    "⬇️ कार्ड डाउनलोड करें": "⬇️ Download Card",
    "विश्वकर्मा म्यूज़िकल्स अमानगंज | पारंपरिक भारतीय वाद्य यंत्र, बिक्री व मरम्मत (स्था. 1990)": "Vishwakarma Musicals Amanganj | Traditional Indian Musical Instruments, Sales & Repairs (Est. 1990)",
    "कारीगरी, ट्यूनिंग और मरम्मत की जानकारी के लिए संबंधित वाद्य का उत्पाद पृष्ठ देखें या कार्यशाला से संपर्क करें।": "For craftsmanship, tuning, and repair details, view the relevant instrument page or contact the workshop.",
    "हारमोनियम, ढोलक, तबला, बांसुरी, झीका व पारंपरिक लकड़ी का डमरू की बिक्री, ट्यूनिंग और मरम्मत।": "Sales, tuning, and repair of harmoniums, dholaks, tabla, Bansuri, Jheeka, and Traditional Wooden Damru.",
    "स्था. 1990 • 440Hz ट्यूनिंग": "Est. 1990 • 440Hz Tuning",
    "📞 विशेषज्ञ से सीधे संपर्क करें (+91 97550 88022)": "📞 Contact expert",
    "देशव्यापी सुरक्षित शिपिंग": "Nationwide secure shipping",
    "वर्ष 1990 से अमानगंज में वाद्य निर्माण, रीड व स्वर मिलान, धोंकनी फिटिंग, पुड़े बांधने और मरम्मत का कार्य स्वयं तन्मयता और अनुभव के साथ कर रहे हैं, ताकि हर कलाकार को": "Since 1990, Tulsidas Vishwakarma has personally crafted and repaired instruments in Amanganj, fitting Bellows, balancing reeds and tone, and lacing drumheads so every artist",
    "शुद्ध, टिकाऊ और संतुलित ध्वनि मिले।": "Get pure, durable and balanced sound.",
    "हमारी विरासत जानें →": "Discover our heritage →",
    "प्रमुख वाद्य यंत्र संग्रह": "Featured Instrument Collection",
    "वाद्य-विशिष्ट सामग्री विवरण के लिए संबंधित उत्पाद पृष्ठ देखें।": "For instrument-specific material details, see the relevant product page.",
    "वाद्य-विशिष्ट सामग्री विवरण": "Instrument-Specific Material Details",
    "लाइव वाद्य सूची लोड हो रही है...": "Loading the live instrument list...",
    "सभी वाद्य यंत्र देखें →": "View all instruments →",
    "वाद्य चयन और रखरखाव मार्गदर्शन": "Instrument selection and maintenance guidance",
    "भजन-कीर्तन, मंच, रियाज़ या सफ़र—अपनी ज़रूरत के अनुसार सही वाद्य चुनें और उसकी उम्र बढ़ाएं।": "Whether it's for devotional singing, performances, practice, or travel—choose the right instrument for your needs and extend its lifespan.",
    "धोंकनी की हवा के संतुलन, रीड रिस्पॉन्स और पोर्टेबल या कॉन्सर्ट ज़रूरत के आधार पर सही मॉडल चुनें।": "Choose the right model based on bellows airflow, reed response, and whether you need a portable or concert model.",
    "ढोलक, तबला व पुड़ों की देखभाल": "Care of Dholak, Tabla and Pakhawaj",
    "नमी व तेज धूप से बचाकर, सही तनाव और मसाले के संतुलन से पुड़ों की मधुर गूंज बनाए रखें।": "Protect drumheads from moisture and direct sunlight; maintain their resonant tone with proper tension and masala balance.",
    "बांसुरी, झीका व पारंपरिक लकड़ी का डमरू": "Bansuri, Jheeka, and Traditional Wooden Damru",
    "स्केल चयन, कांसा व लकड़ी की बनावट पर ध्यान देकर पारंपरिक संगत के लिए सही वाद्य पाएं।": "Find the right instrument for traditional accompaniment by paying attention to scale selection, brass and wood textures.",
    "मरम्मत, ट्यूनिंग और रखरखाव": "Repair, tuning and maintenance",
    "सभी प्रकार की मरम्मत व ट्यूनिंग सेवाएं मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत स्थित कार्यशाला में उपलब्ध हैं।": "All types of repair and tuning services are available at the workshop at House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India.",
    "हारमोनियम ट्यूनिंग व धोंकनी": "Harmonium Tuning and Bellows",
    "स्वर मिलान, रीड सफ़ाई/बदलाव, चाबी/बटन दुरुस्ती और एयरटाइट धोंकनी लीकेज की मरम्मत।": "Tuning, reed cleaning/replacement, key/button repair, and airtight Bellows leakage repair.",
    "ढोलक व तबला पुड़ी कार्य": "Dholak and Tabla Drumhead Work",
    "नए पुड़े चढ़ाना, रस्सी या नट-बोल्ट कसना, चाटी/मैदान संतुलन और तबले पर मसाला भराई।": "Fitting new drumheads, tightening the rope or nut-and-bolt hardware, balancing the dholak heads, and applying masala to the tabla.",
    "अन्य पारंपरिक वाद्य मरम्मत": "Other traditional instrument repairs",
    "लकड़ी के ढांचे, डोरी/सिंगल व पारंपरिक वाद्यों की संतुलित मरम्मत और नियमित जांच।": "Balanced repair and regular inspection of wooden structures, strings/single and traditional instruments.",
    "विश्वकर्मा म्यूज़िकल्स से जुड़ें": "Join Vishwakarma Musicals",
    "फ़ोन व ईमेल": "Phone and Email",
    "वाद्य खरीद, पार्सल शिपिंग या कार्यशाला में मरम्मत के समय की जानकारी के लिए सीधे संपर्क करें।": "Contact us directly for information on instrument purchases, parcel shipping, or workshop repair times.",
    "विश्वकर्मा म्यूज़िकल्स - ग्राहक भरोसा, गुणवत्ता व कार्यशाला प्रमाण": "Vishwakarma Musicals - Customer Trust, Quality and Workshop Certificate",
    "संचालन समय": "Business hours",
    "प्रोप्राइटर: तुलसी दास विश्वकर्मा | मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत | सीधा कॉल:": "Proprietor: Tulsidas Vishwakarma | House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India | Direct Call:",
    "1990 से हस्तनिर्मित परंपरा": "Handcrafted tradition since 1990",
    "प्रत्येक वाद्य की सामग्री का विवरण उसके व्यक्तिगत उत्पाद पृष्ठ पर देखें।": "See each instrument’s individual product page for its material specifications.",
    "सत्यापित GSTIN व MSME पंजीकरण": "Verified GSTIN & MSME Registration",
    "GSTIN: 23BSDPV5529B1ZV व Udyam MSME पंजीकृत प्रतिष्ठान; पारदर्शी Zoho बिलिंग व स्पष्ट कर विवरण।": "GSTIN: 23BSDPV5529B1ZV and Udyam MSME registered establishment; transparent Zoho billing and clear tax details.",
    "सुरक्षित HDFC बैंक / UPI सत्यापन": "Secure HDFC Bank / UPI Verification",
    "Delhivery One कूरियर": "Delhivery One Courier",
    "नए वाद्य यंत्रों के लिए देशव्यापी कूरियर शिपिंग।": "Nationwide courier shipping for new instruments.",
    "लाइव कैटलॉग देखें": "View Live Catalog",
    "Google रेटिंग: 5.0 ★ (12+ सत्यापित ग्राहक समीक्षाएं)": "Google Rating: 5.0 ★ (12+ verified customer reviews)",
    "कैटलॉग व ब्रोशर डाउनलोड करें": "Download Catalogs and Brochures",
    "हारमोनियम रीड व धोंकनी मरम्मत": "Harmonium Reed and Bellows Repair",
    "ढोलक व तबला पुड़ी फिटिंग": "Dholak and Tabla Drumhead Fitting",
    "पारंपरिक वाद्यों की देखभाल": "Care of traditional instruments",
    "विश्वकर्मा म्यूज़िकल्स अमानगंज लोकेशन मैप": "Vishwakarma Musicals Amanganj Location Map",
    "हमारे म्यूज़िकल इंस्ट्रूमेंट का कलेक्शन | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Our Collection of Musical Instruments | Vishwakarma Musicals Amanganj",
    "❖ स्था. 1990 • लाइव शीट कैटलॉग ❖": "❖ Est. 1990 • Live Sheet Catalog ❖",
    "सम्पूर्ण वाद्य यंत्र संग्रह": "Complete Musical Instrument Collection",
    "मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत से निर्मित व परखे गए वाद्य यंत्र।": "Musical instruments made and tested at House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India.",
    "वाद्य खोजें": "Search instruments",
    "वाद्य का नाम या कोड (SKU) खोजें...": "Search for the instrument name or code (SKU)...",
    "गोपनीयता नीति | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Privacy Policy | Vishwakarma Musicals, Amanganj",
    "❖ डेटा सुरक्षा व ग्राहक विश्वास ❖": "❖ Data Security and Customer Trust ❖",
    "विश्वकर्मा म्यूज़िकल्स (अमानगंज, जिला पन्ना) — आपकी व्यक्तिगत जानकारी की सुरक्षा, पारदर्शी उपयोग और विधिक अधिकारों का स्पष्ट विवरण।": "Vishwakarma Musicals (Amanganj, District Panna) — Clear description of the protection of your personal information, transparent use and legal rights.",
    "❖ प्रभावी तिथि: 01 अप्रैल 2025 (अद्यतन: 2026)": "❖ Effective Date: April 1, 2025 (Updated: 2026)",
    "DPDP Act, 2023 एवं IT Act अनुपालक": "DPDP Act, 2023 and IT Act Compliant",
    "१. परिचय एवं हमारी प्रतिबद्धता": "1. Introduction and Our Commitment",
    ") अपने सभी ग्राहकों, संगीत साधकों और वेबसाइट आगंतुकों की गोपनीयता का पूर्ण सम्मान करता है।": ") fully respects the privacy of all its customers, music seekers and website visitors.",
    "यह नीति स्पष्ट करती है कि जब आप हमारी वेबसाइट का उपयोग करते हैं, वाद्य यंत्र का ऑर्डर देते हैं या कार्यशाला सेवाओं के लिए संपर्क करते हैं, तो हम आपकी जानकारी का": "This policy clarifies that when you use our website, order instruments, or contact us for workshop services, we use your information",
    "संग्रह और सुरक्षा किस प्रकार करते हैं।": "How we collect and protect data.",
    "२. हम कौन-सी जानकारी एकत्र करते हैं": "2. What information we collect",
    "ग्राहक संपर्क एवं ऑर्डर विवरण:": "Customer Contact and Order Details:",
    "जब आप ऑनलाइन ऑर्डर फॉर्म भरते हैं या फ़ोन पर ऑर्डर बुक करते हैं, तो हम आपका नाम, मोबाइल नंबर, डिलीवरी पता, पिनकोड तथा चयनित वाद्य यंत्र (जैसे हारमोनियम,": "When you fill out the online order form or book an order over the phone, we collect your name, mobile number, delivery address, PIN code, and the selected musical instrument (such as harmonium, etc.).",
    "हारमोनियम, ढोलक, तबला, झीका आदि) से जुड़े निर्देश प्राप्त करते हैं।": "Receive instructions related to harmonium, dholak, tabla, Jheeka, etc.)",
    "बिलिंग एवं GST विवरण:": "Billing and GST Details:",
    "अधिकृत Zoho Invoice तैयार करने के लिए आवश्यक नाम, पता और (यदि लागू हो तो) व्यावसायिक GSTIN विवरण।": "Name, address and (if applicable) business GSTIN details required to prepare an authorized Zoho Invoice.",
    "तकनीकी ब्राउज़र स्टोरेज:": "Technical browser storage:",
    "आपके शॉपिंग कार्ट में चुने गए वाद्य यंत्रों को अस्थायी रूप से सुरक्षित रखने के लिए केवल आपके ब्राउज़र के": "To temporarily save the instruments selected in your shopping cart, only your browser's",
    "का उपयोग किया जाता है।": "is used.",
    "३. आपकी जानकारी का उपयोग": "3. Use of Your Information",
    "नए वाद्य यंत्रों के ऑर्डर की पुष्टि करने, कार्यशाला में ट्यूनिंग/तैयारी करने और": "To confirm orders for new instruments, complete workshop tuning/preparation, and arrange secure delivery via",
    "कूरियर के माध्यम से आपके पते पर सुरक्षित डिलीवरी भेजने के लिए।": "courier to your address.",
    "के माध्यम से वैध टैक्स इनवॉइस या कोटेशन जारी करने और UPI / HDFC Bank भुगतान का मिलान करने के लिए।": "is used to issue valid tax invoices or quotations and to reconcile UPI / HDFC Bank payments.",
    "हम किसी भी परिस्थिति में आपका व्यक्तिगत डेटा किसी तृतीय-पक्ष विज्ञापन एजेंसी को बेचते या किराए पर नहीं देते हैं।": "Under no circumstances do we sell or rent your personal data to any third-party advertising agency.",
    "४. भुगतान सुरक्षा एवं तृतीय-पक्ष सेवाएँ": "4. Payment Security and Third-Party Services",
    "UPI अथवा HDFC Bank Transfer": "UPI or HDFC Bank Transfer",
    "हम अपनी वेबसाइट पर आपके किसी भी बैंक खाते का पासवर्ड, डेबिट/क्रेडिट कार्ड नंबर या UPI पिन संग्रहीत नहीं करते हैं। सभी अग्रिम या पूर्ण भुगतान सीधे अधिकृत": "We do not store your bank account password, debit/credit card number, or UPI PIN on our website. All advance or full payments are made directly via authorized",
    "५. आपके अधिकार एवं शिकायत निवारण संपर्क": "5. Your Rights and Grievance Redressal Contact",
    "के माध्यम से किए जाते हैं। लॉजिस्टिक्स और बिलिंग के लिए केवल आवश्यक डिलीवरी विवरण विश्वसनीय सेवा प्रदाताओं (जैसे Delhivery One और Zoho) के साथ साझा किए जाते हैं।": ". For logistics and billing, only the necessary delivery details are shared with trusted service providers (such as Delhivery One and Zoho).",
    "भारतीय डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम (DPDP Act, 2023) के अंतर्गत आपको अपने व्यक्तिगत विवरण की जानकारी प्राप्त करने, उसमें सुधार करवाने या अनावश्यक डेटा हटवाने का": "Under the Indian Digital Personal Data Protection Act (DPDP Act, 2023), you have the right to access your personal details, have them corrected, or have unnecessary data deleted.",
    "पूर्ण अधिकार है।": "Has full authority.",
    "सीधा फ़ोन संपर्क": "Direct phone contact",
    "किसी भी प्रश्न या अनुरोध के लिए सीधे संपर्क करें:": "For any questions or requests, please contact directly:",
    "कार्यशाला एवं पंजीकृत पता": "Workshop and Registered Address",
    "📞 +91 97550 88022 पर सीधे कॉल करें": "📞 Call +91 97550 88022",
    "वाद्य विवरण | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Instrument Description | Vishwakarma Musicals Amanganj",
    "❖ स्था. 1990 • अमानगंज कार्यशाला ❖": "❖ Estd. 1990 • Amanganj Workshop ❖",
    "❖ आधिकारिक व्यापार एवं कार्यशाला नियम ❖": "❖ Official Business and Workshop Rules ❖",
    "नियम व शर्तें | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Terms & Conditions | Vishwakarma Musicals, Amanganj",
    "GSTIN: 23BSDPV5529B1ZV • अमानगंज कार्यशाला": "GSTIN: 23BSDPV5529B1ZV • Amanganj Workshop",
    "विश्वकर्मा म्यूज़िकल्स (अमानगंज, जिला पन्ना) — वाद्य यंत्र खरीद, अग्रिम भुगतान, Delhivery कूरियर शिपिंग, कार्यशाला मरम्मत एवं सीमित कारीगरी वारंटी संबंधी नियम।": "Vishwakarma Musicals (Amanganj, District Panna) — Terms and Conditions for Instrument Purchase, Advance Payment, Delhivery Courier Shipping, Workshop Repairs, and Limited Workmanship Warranty.",
    "१. सामान्य स्वीकृति एवं व्यावसायिक परिचय": "1. General Acceptance and Business Introduction",
    "की वेबसाइट": "— official website",
    "का उपयोग करने, नया वाद्य यंत्र ऑर्डर करने अथवा अमानगंज कार्यशाला में मरम्मत सेवा लेने पर आप निम्नलिखित नियम एवं शर्तों से सहमत माने जाएंगे।": ": by using this website, ordering a new musical instrument, or availing repair services at the Amanganj Workshop, you agree to the following terms and conditions.",
    "२. वाद्य यंत्र ऑर्डर एवं अग्रिम भुगतान नियम": "2. Instrument Order and Advance Payment Terms",
    "सीधा वॉयस कॉल परामर्श:": "Direct Voice Call Consultation:",
    "किसी भी वाद्य यंत्र (हारमोनियम, ढोलक, तबला, झीका, बांसुरी आदि) के ऑर्डर या कस्टम ट्यूनिंग की पुष्टि के लिए मुख्य शिल्पकार से": "To confirm orders or custom tuning for any instrument (Harmonium, Dholak, Tabla, Jheeka, Bansuri, etc.), please call the Master Craftsman directly at",
    "पर सीधी बात करके विवरण तय किया जाता है।": "to finalize all details.",
    "अग्रिम भुगतान अनिवार्य (Advance Payment Policy):": "Advance Payment Policy:",
    "किसी भी नए वाद्य यंत्र की कार्यशाला में तैयारी, 440Hz ट्यूनिंग या कूरियर डिस्पैच शुरू करने से पहले": "Before workshop preparation, 440 Hz tuning, or courier dispatch of any new instrument begins,",
    "UPI अथवा HDFC Bank Transfer द्वारा Advance या Full Upfront Payment": "Advance or Full Upfront Payment via UPI or HDFC Bank Transfer",
    "GST एवं बिलिंग:": "GST and Billing:",
    "(अधिकृत Zoho Invoice / कोटेशन के अनुसार) अनिवार्य है।": "(As per the authorized Zoho Invoice / Quotation) is mandatory.",
    "प्रत्येक बिक्री के साथ अधिकृत Zoho Invoice प्रदान किया जाता है।": "An authorized Zoho Invoice is provided with each sale.",
    "३. कूरियर शिपिंग एवं डिलीवरी नियम (केवल नए वाद्य यंत्र)": "3. Courier Shipping and Delivery Terms (New Instruments Only)",
    "Delhivery One कूरियर सेवा:": "Delhivery One Courier Service:",
    "देशव्यापी कूरियर शिपिंग": "Nationwide courier shipping applies to",
    "पर लागू है।": ".",
    "कूरियर शुल्क एवं पैकेजिंग:": "Courier Charges & Packaging:",
    "प्रत्येक वाद्य यंत्र को मजबूत फोम और सुरक्षात्मक बॉक्स में पैक किया जाता है।": "Each instrument is packed in sturdy foam and a protective box.",
    "पिनकोड और वाद्य के वजन के अनुसार वास्तविक कूरियर शुल्क ऑर्डर पुष्टि के समय स्पष्ट बताया जाता है।": "The actual courier charges are clearly indicated at the time of order confirmation, based on the pincode and the weight of the instrument.",
    "पार्सल प्राप्ति जाँच:": "Parcel Receipt Verification:",
    "कूरियर प्राप्त करते समय बाहरी पैकेजिंग की जाँच करें; किसी भी पारगमन क्षति की सूचना उसी दिन": "Inspect the outer packaging upon receiving the parcel; report any transit damage on the same day at",
    "४. कार्यशाला मरम्मत एवं ट्यूनिंग सेवा शर्तें": "4. Workshop Repair and Tuning Service Terms and Conditions",
    "पर दें।": ".",
    "कार्यशाला में स्वयं उपस्थिति अनिवार्य:": "In-person attendance at the workshop is mandatory:",
    "सभी मरम्मत एवं सुर मिलान सेवाओं (हारमोनियम ट्यूनिंग, धोंकनी लीकेज मरम्मत, ढोलक पुड़ी व मसाला, तथा तबला रिपेयरिंग": "For all repair and tuning services (including harmonium tuning, bellows leakage repair, dholak drumhead and masala work, and tabla repair",
    "पूर्व अनुमान व स्वीकृति:": "Upfront Estimate & Approval:",
    "कार्यशाला में वाद्य का भौतिक निरीक्षण करने के बाद ही मरम्मत शुल्क और समय की अंतिम पुष्टि दी जाती है।": "The final confirmation of repair charges and time is provided only after a physical inspection of the instrument at the workshop.",
    "सहित) के लिए ग्राहक का अपना वाद्य यंत्र लेकर": "), customers must bring their instrument in person —",
    "५. सीमित कारीगरी वारंटी एवं न्यायक्षेत्र": "5. Limited Workmanship Warranty and Jurisdiction",
    "सीमित वारंटी:": "LIMITED WARRANTY",
    "कारीगरी संबंधी शर्तें:": "Workmanship terms:",
    "लागू वारंटी की अवधि और दायरा खरीद के समय लिखित रूप में पुष्टि किए जाने पर लागू होंगे।": "Any applicable warranty period and scope will be confirmed in writing at the time of purchase.",
    "सीमित कारीगरी वारंटी": "Limited Workmanship Warranty",
    "अपवाद:": "Exceptions:",
    "लागू होती है।": "Applies.",
    "वारंटी में शामिल नहीं है।": "Not covered by the warranty.",
    "प्राकृतिक मौसम परिवर्तन के कारण सुर में आने वाला सामान्य उतार-चढ़ाव, सीलन/पानी से बचाव न करने, धोंकनी या पुड़े पर बाहरी दबाव अथवा असावधानी से होने वाली टूट-फूट": "Normal fluctuations in tuning due to natural weather changes, failure to protect from dampness/water, external pressure on the Bellows or the body, or accidental damage",
    "विधिक न्यायक्षेत्र:": "Legal Jurisdiction:",
    "सभी लेन-देन और विवादों का विधिक न्यायक्षेत्र": "All transactions and disputes shall be subject to the legal jurisdiction of",
    "जिला पन्ना, मध्य प्रदेश": "District Panna, Madhya Pradesh",
    "रहेगा।": ".",
    "संस्थापक एवं मुख्य शिल्पकार": "Founder and Master Craftsman",
    "🎵 वाद्य यंत्र संग्रह देखें": "🎵 View the collection of musical instruments",
    "वर्कशॉप, ट्यूनिंग व मरम्मत सेवाएं | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Workshop, Tuning and Repair Services | Vishwakarma Musicals AmanGanj",
    "❖ स्था. 1990 • मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत ❖": "❖ Est. 1990 • House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India ❖",
    "वर्कशॉप, ट्यूनिंग व मरम्मत सेवाएं": "Workshop, Tuning and Repair Services",
    "सभी मरम्मत व ट्यूनिंग कार्य अमानगंज कार्यशाला में स्वयं शिल्पकार तुलसीदास विश्वकर्मा द्वारा किए जाते हैं।": "All repair and tuning work is performed in person by master craftsman Tulsidas Vishwakarma at the Amanganj workshop.",
    "हारमोनियम सेवा": "Harmonium Service",
    "📞 समय व विवरण हेतु कॉल करें": "📞 Call for details",
    "रीड ट्यूनिंग व सफ़ाई, एयरटाइट धोंकनी लीकेज दुरुस्ती, स्टॉप बटन और की-बोर्ड संतुलन।": "Reed tuning and cleaning, airtight Bellows leakage repair, stop button and keyboard balancing.",
    "नए वाद्य यंत्र देखें →": "View New Instruments →",
    "लकड़ी के ढांचे, डोरी/सिंगल व अन्य पारंपरिक वाद्यों की संतुलित मरम्मत और जांच।": "Balanced repair and inspection of wooden structures, rope/single-string assemblies and other traditional instruments.",
    "हारमोनियम रीड, स्वर व धोंकनी मरम्मत": "Harmonium reed, tuning and Bellows repair",
    "अन्य पारंपरिक वाद्यों की मरम्मत": "Repair of other traditional instruments",
    "बेस-मेल कॉन्सर्ट हारमोनियम (Bass-Male Concert Harmonium)": "Bass-Male Concert Harmonium",
    "इस मॉडल की लकड़ी और सामग्री का सत्यापित विवरण उत्पाद पृष्ठ पर देखें।": "See the product page for this model’s verified wood and material details.",
    "39 चाबियां (3¼ सप्तक)": "39 keys (3¼ octaves)",
    "2-लाइन प्रीमियम ब्रास रीड्स (Bass/Male)": "2-Line Premium Brass Reeds (Bass/Male)",
    "डबल फोल्ड एयरटाइट धोंकनी": "Double-Fold Airtight Bellows",
    "सफ़री पोर्टेबल मिनी हारमोनियम (Safri Portable Harmonium)": "Safri Portable Mini Harmonium",
    "यात्रा करने वाले साधकों, कथावाचकों व प्रभात फेरी के लिए हल्का और सुगम कॉम्पैक्ट मॉडल।": "A lightweight and easy-to-use compact model for traveling seekers, storytellers, and morning walkers.",
    "वज़न: लगभग 6.5 किग्रा": "Weight: Approximately 6.5 kg",
    "मजबूत ब्रास कॉर्नर व लॉक फिटिंग्स": "Sturdy brass corner and lock fittings",
    "2-लाइन ब्रास रीड्स": "2-Line Brass Reeds",
    "सूटकेस फोल्डिंग हारमोनियम (Suitcase Folding Harmonium)": "Suitcase Folding Harmonium",
    "यात्रा के समय पूरा हारमोनियम लकड़ी के बक्से में सुरक्षित बैठ जाता है। स्टेज कलाकारों की पहली पसंद।": "During travel, the entire harmonium is securely placed in a wooden box. The first choice of stage performers.",
    "इंटीग्रेटेड सूटकेस फोल्डिंग सिस्टम": "Integrated suitcase folding system",
    "7-फोल्ड धोंकनी विथ ऑटो स्प्रिंग टेंशन": "7-Fold Bellows with automatic spring tension",
    "धूल-रोधी व शॉक-प्रूफ कवरिंग": "Dust-resistant and shock-proof covering",
    "पारंपरिक पैरदान हारमोनियम (Foot-Pedal Harmonium)": "Traditional Foot-Pedal Harmonium",
    "पैर के पैडल से धोंकनी पंपिंग जिससे दोनों हाथ कीबोर्ड पर स्वतंत्र रहते हैं। अखंड संकीर्तन विशेष।": "Foot-operated Bellows pumping, allowing both hands to remain free on the keyboard. Seamless accompaniment.",
    "फुट पैडल मैकेनिकल लिंकेज": "Foot Pedal Mechanical Linkage",
    "बड़ा एयर रिज़र्वायर - सतत नाद": "Large air reservoir - sustained tone",
    "सागौन/चीड़ का भारी व टिकाऊ फ्रेम": "Heavy and durable teak/pine frame",
    "स्केल-चेंजर कॉन्सर्ट हारमोनियम (Scale Changer Harmonium)": "Scale-Changer Concert Harmonium",
    "सुगम पैमानों में सरकने वाला मास्टरपीस स्लाइडर, 3-लाइन प्रीमियम रीड्स और ऑर्गन कपलर से युक्त कॉन्सर्ट मॉडल।": "Concert model featuring the Masterpiece Slider that glides in smooth increments, 3-line premium reeds, and an organ coupler.",
    "स्मूथ मल्टी-स्केल स्लाइडर": "Smooth Multi-Scale Slider",
    "3-लाइन रीड्स (Bass + Male + Female)": "3-Line Reeds (Bass + Male + Female)",
    "राइट-हैंड ऑटोमैटिक ऑर्गन कपलर": "Right-Hand Automatic Organ Coupler",
    "नट-बोल्ट पक्की शीशम ढोलक (Nut-Bolt Sheesham Dholak)": "Nut-Bolt Sheesham Dholak",
    "100% पक्की लाल शीशम की ढोलक। पाना लगाकर कभी भी आसानी से मनचाहा सुर कसें।": "Dholak made of 100% seasoned red Sheesham wood. Easily tune to the desired pitch anytime by using the tuning key.",
    "पक्की लाल शीशम की मजबूत खोल": "Sturdy shell made of seasoned red Sheesham",
    "हैवी स्टील नट-बोल्ट ट्यूनिंग": "Heavy Steel Nut-Bolt Tuning",
    "बकरे के चमड़े के जाँचे हुए पुड़े": "Inspected goatskin drumheads",
    "शुद्ध आम की लकड़ी की ढोलक (Pure Mango Wood Dholak)": "Pure Mango Wood Dholak",
    "पारंपरिक सूती डोरी व पीतल के छल्लों से बंधी हुई लोक ढोलक। महिला संगीत व घरेलू आयोजनों हेतु अत्यंत हल्की।": "Folk dholak tied with traditional cotton cords and brass rings. Extremely lightweight for women's music and domestic events.",
    "प्राकृतिक रूप से सूखी आम की लकड़ी": "Naturally dried mango wood",
    "डोरी व पीतल छल्ले ट्यूनिंग": "Tuning with strings and brass rings",
    "मीठा व खुला देहाती लोक स्वर": "Sweet and open rustic folk vocals",
    "धमाका मसाला डीप बेस ढोलक (Dhamaka Masala Dholak)": "Dhamaka Masala Deep Bass Dholak",
    "बेस साइड पर विशेष भारी मसाले की परत जिससे खुले मैदान व बड़े पंडालों में भी गूंजती हुई गहरी धमक मिलती है।": "A specially weighted masala layer on the bass head produces a deep, resonant bass for open-air performances and large pandals.",
    "विश्वकर्मा विशेष मसाला फॉर्मूला": "Vishwakarma Special Masala Formula",
    "अत्यधिक गहरा गूंजता हुआ धमक": "Extremely deep, resonant thud",
    "फाग, कीर्तन व पंडाल कार्यक्रम विशेष": "Special Programs: Phag, Kirtan and Pandal",
    "शास्त्रीय कॉन्सर्ट तबला जोड़ी (Classical Concert Tabla Pair)": "Classical Concert Tabla Pair",
    "भारी ब्रास बायाँ और सीजन्ड शीशम दायाँ। हाथ से घिसी काली पक्की स्याही और ऊंट चमड़े की बद्धी।": "Heavy brass on the left and seasoned sheesham on the right. Hand-rubbed black permanent ink and camel leather binding.",
    "भारी ढलवां ब्रास बायाँ": "Heavy Beveled Brass Left",
    "सीजन्ड शीशम दायाँ (सटीक पिच ट्यून्ड)": "Seasoned Sheesham Right (Precisely Pitch Tuned)",
    "गद्दी, बीड़ा, हथौड़ी व कवर सहित": "Including cushion, frame, hammer and cover",
    "एकल भारी पीतल बायाँ / डग्गा (Heavy Brass Bayan)": "Single Heavy Brass Bayan / Dugga (Heavy Brass Bayan)",
    "जिन वादकों को केवल उत्कृष्ट बायाँ अपग्रेड करना है। भारी ढलवां पीतल बॉडी, हाथ की स्याही और गंभीर मींड़।": "For players who only need to upgrade the excellent left. Heavy cast brass body, hand-applied lacquer, and a deep patina.",
    "ठोस व भारी ब्रास बॉडी": "Solid and heavy brass body",
    "कंपन रहित शुद्ध मींड़ और भारी बेस": "Vibration-free pure treble and heavy bass",
    "उन्नत स्याही संतुलन (ज़ीरो क्रैक)": "Advanced ink balance (Zero Crack)",
    "असम बांसुरी: मध्यम सी-स्केल (Assam Bamboo Flute Middle C)": "Assam Bamboo Flute: Middle C Scale",
    "असमिया जंगलों से परिपक्व बांस। सुगम फूँक और मधुर कोमल सुर। शिक्षार्थियों व गायन संगत हेतु सबसे लोकप्रिय।": "Mature bamboo from the forests of Assam. Easy to blow and produces a melodious, soft tone. Most popular among learners and for vocal accompaniment.",
    "Middle C (सटीक 440Hz ट्यून्ड)": "Middle C (precisely tuned to 440Hz)",
    "सीजन्ड प्राकृतिक असमिया बांस": "Seasoned natural Assamese bamboo",
    "सुरक्षित धागा बाइंडिंग": "Secure thread binding",
    "असम बांसुरी: बेस जी-स्केल (Assam Bamboo Flute Bass G)": "Assam Bamboo Flute: Bass G-Scale (Assam Bamboo Flute Bass G)",
    "गंभीर शास्त्रीय आलाप और ध्यानमग्न धुनों के लिए बड़ी बेस जी-स्केल बांसुरी। समृद्ध कंपन व गहरी वायु गूंज।": "Large bass G-scale flute for deep classical alap and meditative melodies. Rich vibrations and deep air resonance.",
    "Bass G स्केल": "Bass G Scale",
    "गंभीर व शांत बेस नाद": "Deep and mellow bass sound",
    "सटीक फिंगर-होल अलाइनमेंट": "Precise finger-hole alignment",
    "पीतल की बांसुरी (Brass Flute)": "Brass Flute",
    "पीतल धातु से बनी टिकाऊ बांसुरी, जिस पर नमी और मौसम का असर कम पड़ता है। लंबे समय तक चलने वाला साफ़ स्वर।": "A durable flute made of brass metal, which is less affected by moisture and weather. Long-lasting clear tone.",
    "मजबूत पीतल बॉडी": "Sturdy brass body",
    "मौसम व नमी से अप्रभावित": "Unaffected by weather and humidity",
    "साफ व सुरीला स्वर": "Clear and melodious voice",
    "स्टील की बांसुरी (Steel Flute)": "Steel Flute",
    "स्टील की बनी मज़बूत बांसुरी, जिसमें टूटने-फटने का भय नहीं रहता और रख-रखाव बेहद आसान है।": "A sturdy flute made of steel, which is not prone to breakage or cracking and is very easy to maintain.",
    "टिकाऊ स्टेनलेस स्टील बॉडी": "Durable stainless steel body",
    "आसान रख-रखाव व सफ़ाई": "Easy maintenance and cleaning",
    "शिक्षार्थी व यात्रा हेतु सुगम": "Convenient for learners and travel",
    "झीका: लकड़ी व पीतल झिल्ली (Wooden Frame Brass Jheeka)": "Jheeka: Wooden Frame Brass Jheeka",
    "बुंदेलखंड के फाग गीतों, होली उत्सवों और संकीर्तन का प्रमुख लोक वाद्य। ढोलक के साथ अद्भुत तालमेल।": "The main folk instrument of Bundelkhand's Phag songs, Holi festivals, and Kirtans. Perfect harmony with the dholak.",
    "प्रामाणिक बुंदेली काष्ठ कला": "Authentic Bundeli Wood Art",
    "पीतल की झिल्लियाँ – गूंजदार खनक": "Brass cymbals – Resonant clink",
    "फाग व होली उत्सव विशेष": "Phag and Holi Festival Special",
    "झीका: फाइबर व स्टील झिल्ली (Fibre Frame Steel Jheeka)": "Jheeka: Fiber Frame Steel Jheeka",
    "फाइबर फ्रेम व स्टील झिल्लियों से युक्त झीका। हल्का, मौसम से अप्रभावित और कहीं भी ले जाने में आसान।": "A Jheeka folk instrument with a fiber frame and steel jingles. Lightweight, weather-resistant, and easy to carry.",
    "मजबूत फाइबर फ्रेम": "Sturdy fiber frame",
    "स्टील की तीखी झिल्लियाँ": "Sharp steel blades",
    "हल्की व टिकाऊ बनावट": "Lightweight and durable construction",
    "पक्की लकड़ी से हाथ से तराशा गया सुडौल डमरू। प्राकृतिक खाल की पुड़ियां और अखंड डम-डम ध्वनि।": "A well-shaped damaru hand-carved from solid wood. Natural skin heads and an unbroken dum-dum sound.",
    "सीजन्ड हार्डwood की तराशी बॉडी": "Carved body made of seasoned hardwood",
    "शोधित प्राकृतिक खाल की पुड़ियां": "Treated natural-skin drumheads",
    "खड़ताल: लकड़ी व पीतल झिल्ली (Wooden Khartal)": "Wooden Khartal with brass jingles",
    "शिव मंदिर व संकीर्तन विशेष": "Shiva Temple and Special Kirtan",
    "हाथ से पॉलिश किया लकड़ी का फ्रेम": "Hand-polished wooden frame",
    "पॉलिश किया लकड़ी का फ्रेम और खनकती पीतल की झिल्लियाँ। दोनों हाथों से बजाने पर कीर्तन में उत्साह भर देती है।": "A polished wooden frame with bright brass jingles. Played with both hands, it brings lively rhythm to kirtan.",
    "पीतल की खनकती झिल्लियाँ": "Tinkling brass cymbals",
    "आरामदायक व सुगम ग्रिप": "Comfortable and easy grip",
    "फाइबर फ्रेम की खड़ताल जिसमें स्टील की झिल्लियाँ लगी हैं। हल्की, मजबूत और तीखी खनकदार आवाज़।": "A fiber frame khadtal with steel jingles. Lightweight, strong, and with a sharp, resonant sound.",
    "खड़ताल: फाइबर व स्टील झिल्ली (Fibre Khartal)": "Khartal: Fiber and Steel Membrane (Fiber Khartal)",
    "टिकाऊ फाइबर संरचना": "Durable fiber structure",
    "भजन-कीर्तन व फाग विशेष": "Bhajan-Kirtan and Phag Special",
    "शुद्ध ढलवां पीतल झांझ-मंजीरा (Brass Manjira Pair)": "Pure Cast Brass Manjeera Pair",
    "भारी गेज, दीर्घकालीन सुरीली गूंज। अखंड कीर्तन, मंदिर आरती व भजन मंडलियों के लिए अनिवार्य ताल वाद्य।": "Heavy gauge, long-lasting melodious resonance. An essential percussion instrument for continuous kirtans, temple aartis, and bhajan groups.",
    "विभिन्न वज़न वर्गों में उपलब्ध": "Available in different weight categories",
    "100% शुद्ध ढलवां पीतल (Brass)": "100% Pure Cast Brass",
    "मजबूत सूती रस्सी की सुरक्षित पकड़": "Secure grip of strong cotton rope",
    "शुद्ध ढलवां कांसा झांझ-मंजीरा (Bronze Manjira Pair)": "Pure Cast Bronze Manjeera Pair",
    "शुद्ध ढलवां कांसा (Bell Metal)": "Pure Cast Bronze (Bell Metal)",
    "शुद्ध ढलवां कांसा (Kansa) धातु से बने मंजीरे, जिनकी गूंज अत्यंत लंबी और मीठी होती है। आरती में विशेष पसंद।": "Manjeeras made of pure cast bronze (Kansa) metal, whose resonance is extremely long and melodious. Especially preferred for Aarti.",
    "दीर्घकालीन गूंज (Long Sustain)": "Long Sustain",
    "विभिन्न वज़न विकल्पों में उपलब्ध": "Available in various weight options",
    "शास्त्रीय घुंघरू पट्टी (Classical Ghungroo Belt)": "Classical Ghungroo Belt",
    "शुद्ध पीतल की घंटियाँ, गद्देदार वेलवेट पट्टी पर हाथ से पिरोई हुईं। कथक नर्तकों व संकीर्तन साधकों हेतु।": "Pure brass bells, hand-strung on a padded velvet band. For Kathak dancers and Kirtan practitioners.",
    "शुद्ध पीतल घुंघरू": "Pure Brass Anklets",
    "आरामदायक गद्देदार वेलवेट पट्टी": "Comfortable Padded Velvet Strap",
    "विभिन्न घुंघरू संख्या विकल्पों में उपलब्ध": "Available in various options for the number of bells",
    "पारंपरिक फाइबर डफली (Traditional Fibre Dafli)": "Traditional Fiber Duffli",
    "भजन मंडलियों, प्रभात फेरी व विद्यालयीन कार्यक्रमों के लिए कसी हुई खाल और झंकार वाली मजबूत फाइबर डफली।": "A sturdy fiber tambourine with a taut skin and jingles, perfect for devotional groups, morning processions, and school programs.",
    "मजबूत फाइबर घेरा (फाइबर बॉडी)": "Strong fiber enclosure (fiber body)",
    "हल्की व हाथ में पकड़ने में सुगम": "Lightweight and easy to hold",
    "पीतल झिल्लियों से युक्त तीखी खनक": "Sharp clink with brass cymbals",
    "माउथ ऑर्गन / हारमोनिका (Mouth Organ Harmonica)": "Mouth Organ / Harmonica",
    "नए सीखने वाले विद्यार्थियों व सोलो परफॉरमेंस के लिए सुरीला 24-होल क्रोमैटिक व डायटोनिक माउथ ऑर्गन।": "Melodious 24-hole chromatic and diatonic harmonica for new learners and solo performances.",
    "24-होल क्रोमैटिक / डायटोनिक ट्यूनिंग": "24-Hole Chromatic / Diatonic Tuning",
    "एयरटाइट कॉपर प्लेट रीड्स": "Airtight Copper Plate Reeds",
    "स्पष्ट स्वर व आसान ब्लोइंग": "Clear sound and easy blowing",
    "इलेक्ट्रॉनिक कीबोर्ड (Electronic Keyboard)": "Electronic Keyboard",
    "मल्टी-टंच सेंसिटिव कीबोर्ड्स": "Multi-touch Sensitive Keyboards",
    "संगीत अभ्यास, स्टेज शो और आधुनिक धुनों के रियाज़ हेतु मल्टी-टच और रिदम फीचर्स से युक्त कीबोर्ड।": "Keyboard with multi-touch and rhythm features for music practice, stage shows and practicing modern tunes.",
    "इनबिल्ट रिदम व टोन लाइब्रेरी": "Built-in Rhythm and Tone Library",
    "प्रैक्टिस व स्टेज उपयोग हेतु उपयुक्त": "Suitable for practice and stage use",
    "गद्देदार वाद्य कवर्स व स्पेयर पार्ट्स (Padded Bags & Accessories)": "Padded Instrument Covers & Spare Parts (Padded Bags & Accessories)",
    "हारमोनियम, ढोलक व तबला को धूल, नमी व सफ़र के झटकों से बचाने के लिए हैवी-ड्यूटी गद्देदार कवर्स।": "Heavy-duty padded covers to protect harmoniums, dholaks and tablas from dust, moisture and travel bumps.",
    "तबला गद्दी, बीड़ा, बद्धी व हथौड़ी": "Tabla cushion, Beeda, Badhi and Hammer",
    "वाटर-रेजिस्टेंट गद्देदार हारमोनियम/ढोलक बैग": "Water-Resistant Padded Harmonium/Dholak Bag",
    "हारमोनियम स्वर मिलावट सेवा (Harmonium Standard Tuning Service)": "Harmonium Standard Tuning Service",
    "ओरिजिनल ब्रास रीड्स व नट-बोल्ट सेट": "Original Brass Reeds & Nut-Bolt Set",
    "स्केल-चेंजर व कॉन्सर्ट हारमोनियम विशेष": "Scale-Changer and Concert Harmonium Special",
    "स्केल-चेंजर कॉन्सर्ट हारमोनियम व मानक हारमोनियम की संपूर्ण मरम्मत, स्वर मिलावट व ट्यूनिंग की सक्रिय कार्यशाला सेवा।": "Active workshop service for complete repair, intonation and tuning of scale-changer concert harmoniums and standard harmoniums.",
    "सटीक स्वर मिलावट व ट्यूनिंग": "Precise intonation and tuning",
    "मास्टर कारीगर द्वारा परखा गया": "Tested by a master craftsman",
    "पूर्ण रीड मैचिंग सेटअप (Harmonium Complete Reed Matching & Voicing)": "Complete Reed Matching Setup (Harmonium Complete Reed Matching & Voicing)",
    "स्केल-चेंजर कॉन्सर्ट हारमोनियम एवं मानक हारमोनियम पूर्ण रीड मैचिंग सेटअप - सक्रिय कार्यशाला सेवा।": "Scale-Changer Concert Harmonium and Standard Harmonium Complete Reed Matching Setup - Active Workshop Service.",
    "टूटी रीड बदलना व ट्यूनिंग (Harmonium Broken Reed Replacement - Per Reed)": "Broken reed replacement and tuning (Harmonium Broken Reed Replacement - Per Reed)",
    "1-पर्दी एयरटाइट धोंकनी निर्माण (1-Parda Airtight Bellows Manufacturing & Fitting)": "1-Parda Airtight Bellows Manufacturing & Fitting",
    "2-पर्दी एयरटाइट धोंकनी निर्माण (2-Parda Airtight Bellows Manufacturing & Fitting)": "2-Fold Airtight Bellows Manufacturing & Fitting",
    "5-पर्दी एयरटाइट धोंकनी निर्माण (5-Parda Airtight Bellows Manufacturing & Fitting)": "5-Fold Airtight Bellows Manufacturing & Fitting",
    "7-पर्दी एयरटाइट धोंकनी निर्माण (7-Parda Airtight Bellows Manufacturing & Fitting)": "7-Fold Airtight Bellows Manufacturing & Fitting",
    "स्केल-चेंजर कॉन्सर्ट और पैरदान हारमोनियम के लिए 7-पर्दी भारी एयरटाइट धोंकनी निर्माण और फिटिंग - सक्रिय कार्यशाला सेवा।": "Active workshop service for making and fitting a heavy-duty, 7-fold airtight Bellows for scale-changer concert and foot-pedal harmoniums.",
    "धोंकनी लीकेज व एयर-सीलिंग मरम्मत (Bellows Leakage & Complete Air-Sealing Repair)": "Bellows Leakage & Complete Air-Sealing Repair",
    "कीबोर्ड चाबी व स्प्रिंग सुधार (Harmonium Keyboard Action, Spring & Key Repair)": "Keyboard Key and Spring Repair (Harmonium Keyboard Action, Spring & Key Repair)",
    "स्टॉपर वाल्व सुधार (Main Air Stopper (5) & Been Sur Stopper (2) Repair)": "Stopper Valve Repair (Main Air Stopper (5) & Been Sur Stopper (2) Repair)",
    "बॉडी पॉलिश व नवीनीकरण (Harmonium Wooden Body Polish & Hardware Restoration)": "Body Polish & Restoration (Harmonium Wooden Body Polish & Hardware Restoration)",
    "ढोलक छोटी/मादी साइड पुड़ा चढ़ाना (Dholak Chanti / Madi Side Puda Fitting)": "Dholak Small / Madi-Side Drumhead Fitting",
    "ढोलक दोनों साइड नया पुड़ा चढ़ाना (Dholak Both Sides Complete Puda Replacement)": "Dholak Drumhead Replacement on Both Sides",
    "ढोलक बड़ी/धमक साइड पुड़ा व मसाला (Dholak Bayan / Dhamak Side Puda & Masala Fitting)": "Dholak Bayan / Bass-Side Drumhead and Masala Fitting",
    "ढोलक डोरी व छल्ला खिंचाई/ट्यूनिंग (Dholak Rope / Dori, Chhalla & Kundal Pulling & Tuning)": "Dholak Rope / Dori, Chhalla & Kundal Pulling & Tuning",
    "ढोलक नट-बोल्ट फिटिंग व पॉलिश (Dholak Nut-Bolt Hardware Fitting & Body Polish)": "Dholak Nut-Bolt Hardware Fitting & Body Polish",
    "डमरू पुड़ा बदलना व डोरी बंधाई (Damru Puda Replacement & Cord Knotting)": "Damru Drumhead Replacement and Cord Knotting",
    "झीका झांझ पिन व फ्रेम मरम्मत (Jheeka Brass/Steel Jingle Pin & Frame Repair)": "Jheeka Brass/Steel Jingle Pin & Frame Repair",
    "मजीरा गद्दी डोरी बंधाई व सफाई (Manjira / Jhanjh Cotton Cord Fitting & Edge Cleaning)": "Manjeera / Jhanjh Cotton Cord Fitting & Edge Cleaning",
    "तबला रिपेयरिंग, बद्धी खिंचाई व पुड़ी सेटिंग (Tabla Repair & Tuning)": "Tabla Repair, Strap Tensioning, and Drumhead Setting",
    "ऊंट चमड़े की बद्धी खिंचाई": "Stretching of camel leather straps",
    "तबला जोड़ी की संपूर्ण रिपेयरिंग, बद्धी खिंचाई, पुड़ी फिटिंग व मास्टर ट्यूनिंग की सक्रिय कार्यशाला सेवा।": "Comprehensive repair of tabla sets, tightening of straps, fitting of heads and professional tuning – all through our active workshop service.",
    "सटीक पुड़ी फिटिंग व बैलेंसिंग": "Precise drumhead fitting and balance",
    "काली पक्की स्याही ट्यूनिंग": "Black permanent ink tuning",
    "भाषा:": "Language:",
    "हिंदी": "Hindi",
    "लाइव कैटलॉग": "Catalog",
    "वर्ष 1990 में स्थापित विश्वकर्मा म्यूज़िकल्स, मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत में स्थित एक पारंपरिक वाद्य निर्माण, ट्यूनिंग और मरम्मत कार्यशाला है। मुख्य शिल्पकार तुलसीदास विश्वकर्मा स्वयं अपने हाथों से वाद्य तैयार करते हैं, उनका संतुलन बनाते हैं और मरम्मत करते हैं।": "Established in 1990, Vishwakarma Musicals is a traditional instrument-making, tuning, and repair workshop at House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India. Master craftsman Tulsidas Vishwakarma personally builds, balances, and repairs the instruments.",
    "लकड़ी और अन्य सामग्री के सत्यापित विवरण के लिए संबंधित वाद्य के व्यक्तिगत उत्पाद पृष्ठ पर दी गई जानकारी देखें।": "For verified details about wood and other materials, see the relevant instrument’s individual product page.",
    "दूर से आने वाले ग्राहक, मरम्मत या सुर मिलान के लिए अमानगंज कार्यशाला आने से पहले +91 97550 88022 पर कॉल करके समय व व्यवस्था की पुष्टि करें।": "Customers traveling from outside are welcome to call +91 97550 88022 before visiting the Amanganj workshop for repairs or tuning.",
    "कूरियर शिपिंग लेबल और डिलीवरी में सही पहचान के लिए नाम व पूरा पता अंग्रेज़ी अक्षरों (A–Z) और अंकों (0–9) में भरें।": "For accurate courier shipping labels and delivery, enter your name and full address using English letters (A–Z) and digits (0–9).",
    "UPI या बैंक ट्रांसफर का भुगतान प्राप्ति और पुष्टि के बाद ही ऑर्डर की तैयारी / डिस्पैच आगे बढ़ेगा। कृपया भुगतान स्थिति के अपडेट की प्रतीक्षा करें।": "Order preparation or dispatch proceeds only after UPI or bank-transfer payment is received and confirmed. Please wait for the payment-status update.",
    "स्केल चेंजर हारमोनियम, सफ़री हारमोनियम, ढोलक, तबला, झीका, मंजीरा, बांसुरी तथा अमानगंज कार्यशाला की मरम्मत सेवाओं की लाइव सूची।": "A live list of scale-changer harmoniums, dholaks, tabla, Jheeka, Manjeera, bansuri, and repair services at the Amanganj workshop.",
    "हारमोनियम, ढोलक, तबला, झीका, मंजीरा, बांसुरी व संपूर्ण वाद्य मरम्मत एवं कार्यशाला जाँच।": "Harmonium, dholak, tabla, Jheeka, Manjeera, bansuri, instrument repairs, and 440 Hz tuning.",
    "हारमोनियम, ढोलक, तबला, झीका, मंजीरा, बांसुरी व संपूर्ण वाद्य मरम्मत एवं 440Hz सुर मिलान।": "Harmonium, Dholak, Tabla, Jheeka, Manjeera, Flute, and Complete Instrument Repair & 440 Hz Tuning.",
    "कार्यशाला में मरम्मत सेवा के लिए आने से पहले +91 97550 88022 पर कॉल करें।": "Please call +91 97550 88022 before visiting the workshop for repair service.",
    "कार्यशाला व मरम्मत": "Workshop & Repairs",
    "डाउनलोड व ब्रोशर": "Downloads & Brochures",
    "📞 कॉल:": "📞 Call:",
    "अक्षर (A-Z / हिंदी) का प्रयोग करें — उदाहरण: राहुल शर्मा या Rahul Sharma": "Use Latin (A–Z) or Hindi letters — e.g., Rahul Sharma.",
    "उदाहरण: Rahul Sharma": "e.g., Rahul Sharma",
    "10 अंकों का मोबाइल नंबर लिखें — उदाहरण: 9876543210": "Enter a 10-digit mobile number — e.g., 9876543210.",
    "उदाहरण: 9876543210": "e.g., 9876543210",
    "6 अंकों का पिनकोड लिखें — उदाहरण: 488441": "Enter a 6-digit PIN code — e.g., 488441.",
    "उदाहरण: 488441": "e.g., 488441",
    "अक्षरों (A, B, C...) में शहर/कस्बे का नाम लिखें — उदाहरण: Panna या Amanganj": "Enter your city or town using letters — e.g., Panna or Amanganj.",
    "उदाहरण: Amanganj": "e.g., Amanganj",
    "मकान/गली/स्थान के साथ पूरा पता लिखें — उदाहरण: Ward No. 5, Main Road, Near Temple, Pin 488441": "Enter your full address with house, street or landmark — e.g., Ward No. 5, Main Road, Near Temple, PIN 488441.",
    "उदाहरण: Main Market Road, Pin 488441": "e.g., Main Market Road, PIN 488441",
    "मकान नं.": "House No.",
    "सभी प्रकार की मरम्मत व ट्यूनिंग सेवाएं": "All repair and tuning services",
    "सामान्य सूचनात्मक उद्देश्य": "General information only",
    "प्राकृतिक सामग्री एवं हस्तशिल्प की स्वाभाविक भिन्नता": "Natural variation in materials and handmade work",
    "मौसम का प्रभाव एवं सुर रख-रखाव संबंधी दायित्व": "Weather effects and your responsibility for care and tuning",
    "ध्वनि, स्वर एवं वादन अनुभव की निर्भरता": "Sound, tuning, and playing experience may vary",
    "ऐतिहासिक आंकड़े एवं बाहरी लिंक्स": "Historical information and external links",
    "विधिक स्पष्टीकरण एवं संपर्क सूत्र": "Legal notice and contact details",
    "तान कसने के बाद लंबे समय तक बिना बजाए अत्यधिक तनाव में न छोड़ें।": "After tightening the strings, do not leave them under excessive tension for long periods when the instrument is not being played.",
    "परिचय एवं हमारी प्रतिबद्धता": "Introduction and our commitment",
    "हम कौन-सी जानकारी एकत्र करते हैं": "Information we collect",
    "आपकी जानकारी का उपयोग": "How we use your information",
    "हम अपनी वेबसाइट पर आपके किसी भी बैंक खाते का पासवर्ड, डेबिट/क्रेडिट कार्ड नंबर या UPI पिन संग्रहीत नहीं करते हैं।": "We do not store your bank account password, debit or credit card number, or UPI PIN on our website.",
    "के माध्यम से किए जाते हैं।": "are made through these channels.",
    "आपके अधिकार एवं शिकायत निवारण संपर्क": "Your rights and grievance contact",
    "सामान्य स्वीकृति एवं व्यावसायिक परिचय": "General acceptance and business overview",
    "कार्यशाला मरम्मत एवं ट्यूनिंग सेवा शर्तें": "Terms for workshop repair and tuning services",
    "६ माह की सीमित कारीगरी वारंटी एवं न्यायक्षेत्र": "Six-month limited workmanship warranty and jurisdiction",
    "मकान नं. 109, हरदौल मंदिर के पास": "House No. 109, Near Hardaul Temple",
    "वर्ष 1990 में स्थापित": "Established in 1990",
    "पोर्टल पर उल्लिखित संदर्भ जैसे \"1990 से स्थापित\" और \"5.0★ Google रेटिंग\"": "References on this site, including its establishment in 1990",
    "Google Business Profile पर संतुष्ट ग्राहकों द्वारा दी गई सार्वजनिक समीक्षाओं पर आधारित हैं।": "reflect the reviews shared by satisfied customers on its Google Business Profile.",
    "अमानगंज में संगीत वाद्यों का निर्माण, बिक्री, सुर-मिलान और मरम्मत।": "Instrument making, sales, tuning, and repairs in Amanganj.",
    "हारमोनियम, ढोलक, तबला, बांसुरी, झीका, मंजीरा इत्यादि वाद्ययंत्रों के लिए कार्यशाला से संपर्क करें या ऑनलाइन ऑर्डर करें।": "Contact the workshop or order online for Harmonium, Dholak, Tabla, Flute, Jheeka, Manjeera, and other musical instruments.",
    "कार्ट में जोड़ा गया।": "added to your cart.",
    "अमानगंज": "Amanganj",
    "मरम्मत / ट्यूनिंग सेवा": "Repair / tuning service",
    "आधुनिक सुरीला वाद्य": "Modern melodic instrument",
    "अमानगंज कार्यशाला में कुशल कारीगरी से निर्मित प्रामाणिक वाद्य यंत्र।": "An authentic instrument crafted with skill at the Amanganj workshop.",
    "440Hz स्टैंडर्ड स्वर ट्यूनिंग": "Tuned to the 440 Hz standard.",
    "अमानगंज कार्यशाला में परखा गया": "Checked at the Amanganj workshop.",
    "सुरक्षित पैकेजिंग व डिलीवरी": "Securely packed for delivery.",
    "नाम और पते में अंग्रेज़ी अक्षरों (A–Z, जैसे A, B, C) और अंकों (0–9) का उपयोग करें।": "For names and addresses, use English letters (A–Z, such as A, B, C) and digits (0–9).",
    "केवल 10 अंग्रेज़ी अंक (0–9) दर्ज करें।": "Enter exactly 10 digits (0–9).",
    "केवल 6 अंग्रेज़ी अंक (0–9) दर्ज करें।": "Enter exactly 6 digits (0–9).",
    "केवल 4 अंग्रेज़ी अंक (0–9) दर्ज करें।": "Enter exactly 4 digits (0–9).",
    "ID में अंग्रेज़ी अक्षरों (A–Z, जैसे A, B, C) और अंकों (0–9) का उपयोग करें।": "For the ID, use English letters (A–Z, such as A, B, C) and digits (0–9).",
    "तुलसीदास विश्वकर्मा": "Tulsidas Vishwakarma",
    "तुलसीदास विश्वकर्मा — संस्थापक व मुख्य शिल्पकार": "Tulsidas Vishwakarma — Founder & Master Craftsman",
    "वर्ष 1990 से अमानगंज में वाद्य निर्माण, रीड व स्वर मिलान, धोंकनी फिटिंग, पुड़े बांधने और मरम्मत का कार्य स्वयं तन्मयता और अनुभव के साथ कर रहे हैं, ताकि हर कलाकार को शुद्ध, टिकाऊ और संतुलित ध्वनि मिले।": "Since 1990, he has personally made and repaired instruments in Amanganj, matched reeds and tuning, fitted Bellows, and fitted drumheads, with the aim of giving every artist clear, durable, balanced sound.",
    "शीशम, सागौन, आम व चीड़ की सूखी लकड़ी और प्राकृतिक पुड़ों से तैयार वाद्य यंत्रों का लाइव संग्रह।": "A live collection of instruments made with seasoned sheesham, teak, mango, and pine wood and natural drumheads.",
    "डायरेक्शन देखें": "Get directions",
    "विश्वकर्मा म्यूज़िकल्स — गुणवत्ता व कार्यशाला प्रमाण": "Vishwakarma Musicals — Quality & Workshop Assurance",
    "प्रोप्राइटर: तुलसीदास विश्वकर्मा | मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत | कॉल: +91 97550 88022 | ईमेल: info@vishwakarmamusicals.in": "Proprietor: Tulsidas Vishwakarma | House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India | Phone: +91 97550 88022 | Email: info@vishwakarmamusicals.in",
    "प्रत्येक वाद्य की सामग्री का सत्यापित विवरण उसके व्यक्तिगत उत्पाद पृष्ठ पर देखें।": "See each instrument’s product page for verified material details.",
    "GSTIN: 23BSDPV5529B1ZV व Udyam MSME पंजीकृत प्रतिष्ठान; स्पष्ट कर विवरण व पारदर्शी बिलिंग व्यवस्था।": "GSTIN: 23BSDPV5529B1ZV. Udyam MSME-registered business with clear tax details and transparent billing.",
    "भुगतान सत्यापन, Delhivery One व वारंटी": "Payment Verification, Delhivery One & Warranty",
    "भुगतान सत्यापन (PAYMENT_REVIEW → VERIFIED) के बाद Delhivery One से सुरक्षित डिस्पैच। वारंटी की लागू शर्तें ऑर्डर के समय लिखित रूप में बताई जाएँगी।": "Secure dispatch via Delhivery One follows payment verification (PAYMENT_REVIEW → VERIFIED). Applicable warranty terms will be provided in writing when you order.",
    "मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना, मध्य प्रदेश - 488441, भारत में शिल्पित, कार्यशाला जाँच व परखे गए वाद्य यंत्र।": "Instruments crafted, workshop-checked, and tested at House No. 109, Ground Floor, Shala Mohalla, Ward No. 10, Near Hardaul Temple, Opposite Mangal Bhawan, Amanganj, District Panna, Madhya Pradesh - 488441, India.",
    "वाद्य नाम, धोंकनी, झीका, मंजीरा, डमरू या SKU कोड खोजें...": "Search by instrument name, Bellows, Jheeka, Manjeera, Damru, or SKU...",
    "क्रम चुनें": "Sort by",
    "क्रम: अनुशंसित": "Sort: Recommended",
    "मूल्य: कम से अधिक": "Price: Low to high",
    "मूल्य: अधिक से कम": "Price: High to low",
    "फ़िल्टर रीसेट": "Reset filters",
    "सीधी कार्यशाला सहायता: +91 97550 88022": "Direct workshop assistance: +91 97550 88022",
    "प्रोप्राइटर:": "Proprietor:",
    "शाला मोहल्ला": "Shala Mohalla",
    "जिला पन्ना": "District Panna",
    "म.प्र.": "Madhya Pradesh",
    "कॉल:": "Phone:",
    "ईमेल:": "Email:",
    "🛒 कार्ट": "🛒 Cart",
    "🛒 कार्ट देखें": "🛒 View Cart",
    "🎵 वाद्य संग्रह देखें →": "🎵 View Instrument Collection →",
    "🎵 वाद्य संग्रह देखें": "🎵 View Instrument Collection",
    "दुकान व कार्यशाला का पता →": "Shop & Workshop Address →",
    "© 2026 विश्वकर्मा म्यूज़िकल्स | फ़ोन:": "© 2026 Vishwakarma Musicals | Phone:",
    "सीधा कॉल:": "Direct Call:",
    "आधिकारिक ईमेल:": "Official Email:",
    "कार्यशाला पता:": "Workshop Address:",
    "विश्वकर्मा म्यूज़िकल्स — विज़िटिंग कार्ड": "Vishwakarma Musicals — Visiting Card",
    "पिनकोड के अनुसार शिपिंग अनुमान देखें और अमानगंज कार्यशाला के लिए वाद्य यंत्र ऑर्डर का विवरण सबमिट करें।": "Check estimated shipping by pincode and submit your musical instrument order details for the Amanganj workshop.",
    "संपर्क व ऑर्डर अपडेट के लिए 10 अंकों का मोबाइल नंबर (0–9) दर्ज करें।": "Enter a 10-digit mobile number (0–9) for contact and order updates.",
    "शिपिंग अनुमान के लिए 6 अंकों का पिनकोड (0–9) दर्ज करें (अमानगंज/पन्ना क्षेत्र 488441)।": "Enter a 6-digit pincode (0–9) for shipping estimate (Amanganj/Panna area: 488441).",
    "ऑर्डर या मरम्मत स्थिति देखें →": "Check Order or Repair Status →",
    "ऑर्डर स्थिति देखें →": "Check Order Status →",
    "कार्ट खाली है। कृपया पहले": "Your cart is empty. Please first",
    "PAYMENT_REVIEW (भुगतान जाँच में)": "PAYMENT_REVIEW (Payment Under Review)",
    "सम्पूर्ण वाद्य यंत्र संग्रह | विश्वकर्मा म्यूज़िकल्स अमानगंज": "Complete Instrument Collection | Vishwakarma Musicals Amanganj",
    "वाद्य सूची तैयार की जा रही है...": "Preparing the instrument list...",
    "वाद्य यंत्र विवरण": "Instrument Details",
    "अन्य संबंधित वाद्य यंत्र": "Other Related Instruments",
    "सुरक्षित कार्यशाला पैकिंग": "Secure Workshop Packing",
    "कार्यशाला जाँच": "Workshop Checked",
    "अमानगंज कार्यशाला निर्मित": "Crafted at Amanganj Workshop",
    "पिनकोड डिलीवरी व शिपिंग अनुमान": "Pincode Delivery & Shipping Estimate",
    "जाँचें": "Check",
    "6 अंकों का पिनकोड डालकर अनुमानित Delhivery One पार्सल शिपिंग देखें।": "Enter a 6-digit pincode to check estimated Delhivery One parcel shipping.",
    "अभी खरीदें →": "Buy Now →",
    "श्री तुलसीदास विश्वकर्मा": "Mr. Tulsidas Vishwakarma",
    ") अपने सभी ग्राहकों, संगीत साधकों और वेबसाइट आगंतुकों की गोपनीयता का पूर्ण सम्मान करता है। यह नीति स्पष्ट करती है कि जब आप हमारी वेबसाइट का उपयोग करते हैं, वाद्य यंत्र का ऑर्डर देते हैं या कार्यशाला सेवाओं के लिए संपर्क करते हैं, तो हम आपकी जानकारी का संग्रह और सुरक्षा किस प्रकार करते हैं।": ") fully respects the privacy of all customers, musicians, and website visitors. This policy explains how we collect and protect your information when you use our website, place an instrument order, or contact us for workshop services.",
    "जब आप ऑनलाइन ऑर्डर फॉर्म भरते हैं या फ़ोन पर ऑर्डर बुक करते हैं, तो हम आपका नाम, मोबाइल नंबर, डिलीवरी पता, पिनकोड तथा चयनित वाद्य यंत्र (जैसे हारमोनियम, ढोलक, तबला, झीका आदि) से जुड़े निर्देश प्राप्त करते हैं।": "When you submit an online order form or book an order by phone, we collect your name, mobile number, delivery address, PIN code, and instructions related to your selected instrument (such as Harmonium, Dholak, Tabla, Jheeka, etc.).",
    "भारतीय डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम (DPDP Act, 2023) के अंतर्गत आपको अपने व्यक्तिगत विवरण की जानकारी प्राप्त करने, उसमें सुधार करवाने या अनावश्यक डेटा हटवाने का पूर्ण अधिकार है। किसी भी प्रश्न या अनुरोध के लिए सीधे संपर्क करें:": "Under India's Digital Personal Data Protection Act (DPDP Act, 2023), you have the full right to access, correct, or request deletion of unnecessary personal data. For any questions or requests, please contact us directly:",
    "विश्वकर्मा म्यूज़िकल्स (Vishwakarma Musicals)": "Vishwakarma Musicals",
    "मरम्मत के लिए कार्यशाला भेंट:": "Workshop Visit for Repairs:",
    "इस आधिकारिक वेब पोर्टल पर प्रकाशित समस्त पाठ्य सामग्री, छायाचित्र, ऑडियो-विजुअल संदर्भ और सेवा विवरण विश्वकर्मा म्यूज़िकल्स के पारंपरिक शिल्प, वाद्य संग्रह तथा कार्यशाला सेवाओं के परिचय व ऑर्डर बुकिंग मार्गदर्शन हेतु प्रस्तुत किए गए हैं।": "All text, photographs, audio-visual references, and service descriptions published on this official portal are provided to introduce Vishwakarma Musicals' traditional craftsmanship, instrument collection, and workshop services, and to guide order booking.",
    "हमारे समस्त भारतीय शास्त्रीय एवं लोक वाद्य यंत्र (हारमोनियम, ढोलक, तबला, झीका, बांसुरी, मंजीरा, पारंपरिक लकड़ी का डमरू आदि) प्राकृतिक काष्ठ, शोधित पशु चर्म, प्राकृतिक बांस और पीतल/कांसा जैसी धातुओं से शुद्ध हस्तशिल्प द्वारा निर्मित किए जाते हैं:": "All our Indian classical and folk musical instruments (Harmonium, Dholak, Tabla, Jheeka, Bansuri, Manjeera, Traditional Wooden Damru, etc.) are handcrafted using natural wood, seasoned animal hide, natural bamboo, and metals such as brass and bronze:",
    "असली शीशम, सागौन, आम अथवा चीड़ की लकड़ी के प्राकृतिक रेशे, रंगत और सूक्ष्म बनावट हर एक वृक्ष की प्रकृति के अनुसार स्वाभाविक रूप से भिन्न होती है। यह किसी प्रकार का निर्माण दोष नहीं, बल्कि मौलिक काष्ठ का स्वाभाविक लक्षण है।": "The natural grain, color shade, and subtle texture of genuine sheesham, teak, mango, or pine wood vary naturally from tree to tree. This is not a manufacturing defect, but a natural characteristic of authentic wood.",
    "ऋतु परिवर्तन (वर्षा ऋतु की सीलन, शीत ऋतु की शुष्कता अथवा ग्रीष्म ऋतु की तपन) के साथ हारमोनियम की रीड्स के सुरों में सूक्ष्म बदलाव आना अथवा ढोलक/तबले के पुड़ों का ढीला या कड़ा होना एक स्वाभाविक भौतिक प्रक्रिया है।": "With seasonal changes (monsoon humidity, winter dryness, or summer heat), minor pitch shifts in harmonium reeds or loosening/tightening of dholak and tabla drumheads are natural physical processes.",
    "किसी भी वाद्य यंत्र से उत्पन्न होने वाला अंतिम नाद और स्वर कलाकार की व्यक्तिगत वादन शैली, धोंकनी चलाने के संतुलन, थाप देने की तकनीक और कक्ष की ध्वनिकी (Room Acoustics) पर निर्भर करता है।": "The final sound and tonal quality produced by any musical instrument depend on the artist's playing style, bellows pumping balance, striking technique, and room acoustics.",
    "इन्हीं सूक्ष्म सांगीतिक कारणों से हम सभी संगीत साधकों और ग्राहकों को अमानगंज कार्यशाला में व्यक्तिगत रूप से बैठकर, स्वयं बजाकर और सुर की तसल्ली करके भी वाद्य चयन करने का पूर्ण अवसर प्रदान करते हैं।": "For these subtle musical reasons, we offer all musicians and customers the full opportunity to visit the Amanganj Workshop in person, play the instrument themselves, and satisfy themselves with its tone before choosing.",
    "यदि किसी तकनीकी या मानवीय मुद्रण त्रुटि (Typographical Error) के कारण किसी वाद्य अथवा मरम्मत सेवा का मूल्य या विवरण त्रुटिपूर्ण प्रदर्शित होता है, तो कार्यशाला द्वारा व्यक्तिगत परीक्षण अथवा Zoho कोटेशन में दी गई आधिकारिक पुष्टि ही अंतिम व मान्य होगी।": "If the price or description of any instrument or repair service is displayed inaccurately due to a technical or typographical error, the official confirmation given after in-person workshop inspection or in the authorized Zoho Quotation shall be final and valid.",
    "सफ़री पोर्टेबल मिनी हारमोनियम": "Safri Portable Mini Harmonium",
    "पारंपरिक पैरदान हारमोनियम": "Traditional Foot-Pedal Harmonium",
    "कोड:": "Code:",
    "अनुमानित पार्सल शिपिंग": "Estimated parcel shipping",
    "kg भार": "kg weight",
    "ऑर्डर दर्ज होने के बाद भुगतान": "After an order is placed, payment",
    "में रहता है। Zoho Invoice के माध्यम से UPI या HDFC Bank Transfer सत्यापन के बाद ही कार्यशाला तैयारी और Delhivery One डिस्पैच आगे बढ़ता है।": " remains under review. Workshop preparation and dispatch through Delhivery One proceed only after UPI or HDFC Bank Transfer is verified via Zoho Invoice.",
    "पार्सल शिपिंग पिनकोड और उपलब्ध वज़न डेटा के आधार पर अनुमानित है। विशेष सहायता के लिए +91 97550 88022 पर कॉल करें।": "Parcel shipping is estimated from the PIN code and available weight data. For special assistance, call +91 97550 88022.",
    "संपर्क व दुकान का पता →": "Contact & Shop Address →",
    "सही Instrument चुनने या मरम्मत की जानकारी के लिए सीधे +91 97550 88022 या info@vishwakarmamusicals.in पर जुड़ें।": "For guidance on choosing the right instrument or repairs, contact +91 97550 88022 or info@vishwakarmamusicals.in directly.",
    "🔎 ऑर्डर / मरम्मत स्टेटस जाँचें": "🔎 Check Order / Repair Status",
    "अपनी ID अंग्रेज़ी अक्षरों (A–Z) और अंकों (0–9) में दर्ज करें।": "Enter your ID using English letters (A–Z) and digits (0–9).",
    "सत्यापन के लिए मोबाइल नंबर के अंतिम 4 अंक (0–9) दर्ज करें।": "Enter the last 4 digits (0–9) of your mobile number for verification.",
    "🔎 स्थिति देखें": "🔎 Check Status",
    "🛠️ मरम्मत कार्य की स्थिति": "🛠️ Repair Job Status",
    "जॉब ID:": "Job ID:",
    "स्थिति:": "Status:",
    "वाद्य:": "Instrument:",
    "संभावित तिथि:": "Estimated Date:",
    "📦 ऑर्डर / बिल की स्थिति": "📦 Order / Invoice Status",
    "रिकॉर्ड ID:": "Record ID:",
    "भुगतान:": "Payment:",
    "डिलीवरी:": "Delivery:",
    "कूरियर ट्रैकिंग:": "Courier Tracking:",
    "⏳ स्थिति जाँची जा रही है...": "⏳ Checking status...",
    "अभी ऑनलाइन स्थिति देखने में समस्या आ रही है। कृपया +91 97550 88022 पर सीधे कॉल करें।": "Unable to check status online right now. Please call +91 97550 88022 directly.",
    "ब्रेडक्रम्ब": "Breadcrumb",
    "अमानगंज कार्यशाला": "Amanganj Workshop"
  };
  var vmTextOriginals = new WeakMap();
  var vmAttributeOriginals = new WeakMap();
  var vmPageTitleOriginal = document.title;
  var vmNormalizedTranslations = Object.create(null);
  var vmTranslationKeys = Object.keys(VM_TRANSLATIONS_EN).sort(function (a, b) { return b.length - a.length; });
  var vmMissingTranslationNodes = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  var vmMissingTranslationCount = 0;

  function vmHasHindi(value) { return /[\u0900-\u097F]/.test(String(value || "")); }
  function vmHasLatin(value) { return /[A-Za-z]/.test(String(value || "")); }
  function vmNormalizeI18nKey(value) {
    var normalized = String(value == null ? "" : value)
      .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
      .replace(/&amp;/gi, "&").replace(/&quot;|&#34;|&#x22;/gi, '\"')
      .replace(/&#39;|&apos;|&#x27;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
      .replace(/[\u00A0\u2007\u202F]/g, " ")
      .replace(/[“”„‟]/g, '\"').replace(/[‘’‚‛]/g, "'")
      .replace(/[‐‑‒–—―]/g, "-").replace(/…/g, "...")
      .replace(/[：]/g, ":").replace(/[，]/g, ",").replace(/[。]/g, ".")
    try { return normalized.normalize("NFC"); } catch (e) { return normalized; }
  }
  function vmCanonicalKey(value) {
    var normalized = vmNormalizeI18nKey(value);
    return normalized.replace(/\s+/g, " ").trim();
  }
  Object.keys(VM_TRANSLATIONS_EN).forEach(function (key) {
    var normalized = vmCanonicalKey(key);
    if (!Object.prototype.hasOwnProperty.call(vmNormalizedTranslations, normalized)) vmNormalizedTranslations[normalized] = VM_TRANSLATIONS_EN[key];
    else if (vmNormalizedTranslations[normalized] !== VM_TRANSLATIONS_EN[key]) vmNormalizedTranslations[normalized] = null;
  });

  function vmFlagMissingTranslation(node) {
    var target = node && node.nodeType === 3 ? node.parentElement : node;
    if (target && target.nodeType === 1) {
      var catalogRoot = target.closest && target.closest(".pcard-dark-in-light, .product-detail-card, .catalog-table, .catalog-sheet");
      (catalogRoot || target).setAttribute("data-vm-translation-missing", "en");
    }
    if (node && vmMissingTranslationNodes && vmMissingTranslationNodes.has(node)) return;
    if (node && vmMissingTranslationNodes) vmMissingTranslationNodes.add(node);
    vmMissingTranslationCount++;
    if (typeof window.CustomEvent === "function") window.dispatchEvent(new CustomEvent("vm:translationmissing", { detail: { language: "en", count: vmMissingTranslationCount } }));
  }
  function vmClearMissingTranslation(node) {
    var target = node && node.nodeType === 3 ? node.parentElement : node;
    if (target && target.nodeType === 1 && target.getAttribute("data-vm-translation-missing") === "en") target.removeAttribute("data-vm-translation-missing");
  }
  function vmTranslateKnown(value, node) {
    var text = String(value == null ? "" : value), trimmed = text.trim();
    if (!trimmed) return value;
    var normalized = vmCanonicalKey(trimmed);
    var exact = Object.prototype.hasOwnProperty.call(VM_TRANSLATIONS_EN, trimmed) ? VM_TRANSLATIONS_EN[trimmed] : vmNormalizedTranslations[normalized];
    if (exact != null && exact !== undefined) { vmClearMissingTranslation(node); return text.replace(trimmed, String(exact)); }
    var translated = trimmed;
    for (var i = 0; i < vmTranslationKeys.length; i++) {
      var key = vmTranslationKeys[i];
      if (key.length < 3 || translated.indexOf(key) === -1) continue;
      translated = translated.split(key).join(String(VM_TRANSLATIONS_EN[key]));
    }
    if (translated !== trimmed && !vmHasHindi(translated)) { vmClearMissingTranslation(node); return text.replace(trimmed, translated); }
    if (vmHasHindi(translated)) vmFlagMissingTranslation(node);
    return value;
  }
  function vmTranslateKnownToHindi(value, node) {
    var text = String(value == null ? "" : value), normalized = vmCanonicalKey(text);
    if (!normalized) return value;
    for (var i = 0; i < vmTranslationKeys.length; i++) {
      var key = vmTranslationKeys[i];
      var english = String(VM_TRANSLATIONS_EN[key] || "");
      if (vmCanonicalKey(english) === normalized && vmHasHindi(key)) { vmClearMissingTranslation(node); return key; }
    }
    var translated = text;
    for (var j = 0; j < vmTranslationKeys.length; j++) {
      var source = String(VM_TRANSLATIONS_EN[vmTranslationKeys[j]] || "");
      if (source.length < 3 || translated.indexOf(source) === -1 || !vmHasHindi(vmTranslationKeys[j])) continue;
      translated = translated.split(source).join(vmTranslationKeys[j]);
    }
    if (translated !== text && !/[A-Za-z]/.test(translated)) return translated;
    return value;
  }
  function vmSourceTextState(value, activeLang) {
    var text = String(value == null ? "" : value);
    var sourceLang = vmHasHindi(text) ? "hi" : activeLang;
    return { source: text, sourceLang: sourceLang, lastApplied: text };
  }
  function vmTranslateState(state, activeLang, node) {
    if (state.sourceLang === activeLang) return state.source;
    return activeLang === "en" ? vmTranslateKnown(state.source, node) : vmTranslateKnownToHindi(state.source, node);
  }
  function vmExcludedElement(el) {
    return !!(el && el.closest && el.closest("script, style, noscript, template, code, pre, #vm-lang-switch-btn"));
  }
  function vmExplicitValue(el, lang) {
    var hi = el.getAttribute("data-i18n-hi");
    var en = el.getAttribute("data-i18n-en");
    if (lang === "hi") return hi != null ? hi : null;
    if (en != null && en !== "") return en;
    if (hi != null && hi !== "") return vmTranslateKnown(hi, el);
    return null;
  }
  function vmApplyExplicitI18n(root, lang) {
    var selector = "[data-i18n-hi], [data-i18n-en]";
    var nodes = [];
    if (root.nodeType === 1 && root.matches && root.matches(selector)) nodes.push(root);
    if (root.querySelectorAll) nodes = nodes.concat(Array.prototype.slice.call(root.querySelectorAll(selector)));
    nodes.forEach(function (el) {
      if (vmExcludedElement(el)) return;
      var value = vmExplicitValue(el, lang);
      if (value == null) return;
      var targetAttr = el.getAttribute("data-i18n-attr");
      if (targetAttr) {
        if (el.getAttribute(targetAttr) !== value) el.setAttribute(targetAttr, value);
      } else if (!el.children.length) {
        if (el.textContent !== value) el.textContent = value;
      } else {
        el.setAttribute("data-vm-i18n-structure-warning", "Use a leaf element or data-i18n-attr for localized text.");
      }
    });
  }
  function vmIsExplicitDescendant(el) { return !!(el && el.closest && el.closest("[data-i18n-hi], [data-i18n-en]")); }
  function vmAttributeList(el) {
    var attrs = ["placeholder", "aria-label", "title", "alt", "data-label"];
    if (el.tagName === "META" && /^(description|og:description|twitter:description)$/i.test(el.getAttribute("name") || el.getAttribute("property") || "")) attrs.push("content");
    if (el.tagName === "INPUT" && /^(button|submit|reset)$/i.test(el.type || "")) attrs.push("value");
    return attrs;
  }
  function vmApplyAttribute(el, attr, lang) {
    if (!el.hasAttribute(attr)) return;
    var all = vmAttributeOriginals.get(el);
    if (!all) { all = Object.create(null); vmAttributeOriginals.set(el, all); }
    if (!all[attr]) all[attr] = vmSourceTextState(el.getAttribute(attr), lang);
    var value = vmTranslateState(all[attr], lang, el);
    if (el.getAttribute(attr) !== value) el.setAttribute(attr, value);
  }
  function applyUnifiedTranslations(activeLang, changedRoots) {
    var fullScan = !Array.isArray(changedRoots);
    var roots = fullScan ? [document.body] : changedRoots;
    roots.forEach(function (root) {
      if (!root) return;
      var walkRoot = root.nodeType === 9 ? root.body : root;
      if (walkRoot && walkRoot.nodeType === 3) walkRoot = walkRoot.parentElement;
      if (!walkRoot) return;
      vmApplyExplicitI18n(walkRoot, activeLang);
      if (typeof NodeFilter !== "undefined") {
        var walker = document.createTreeWalker(walkRoot, NodeFilter.SHOW_TEXT, {
          acceptNode: function (node) {
            var parent = node.parentElement;
            if (!parent || vmExcludedElement(parent) || vmIsExplicitDescendant(parent)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        var textNodes = [], current;
        while ((current = walker.nextNode())) textNodes.push(current);
        textNodes.forEach(function (node) {
          if (!vmTextOriginals.has(node)) vmTextOriginals.set(node, vmSourceTextState(node.nodeValue, activeLang));
          var state = vmTextOriginals.get(node);
          var translated = vmTranslateState(state, activeLang, node);
          state.lastApplied = translated;
          if (node.nodeValue !== translated) node.nodeValue = translated;
        });
      }
      var elements = [];
      if (walkRoot.nodeType === 1) elements.push(walkRoot);
      if (walkRoot.querySelectorAll) elements = elements.concat(Array.prototype.slice.call(walkRoot.querySelectorAll("*")));
      elements.forEach(function (el) {
        if (vmExcludedElement(el) || vmIsExplicitDescendant(el)) return;
        vmAttributeList(el).forEach(function (attr) { vmApplyAttribute(el, attr, activeLang); });
      });
    });
    if (fullScan) {
      var title = vmTranslateState(vmSourceTextState(vmPageTitleOriginal, "hi"), activeLang, document.querySelector("title"));
      if (document.title !== title) document.title = title;
    }
  }
  function applyLanguageState(lang) {
    var activeLang = SUPPORTED_LANGS.indexOf(lang) !== -1 ? lang : "hi";
    var previousLang = document.documentElement.getAttribute("data-vm-lang") || activeLang;
    document.documentElement.setAttribute("lang", activeLang);
    document.documentElement.setAttribute("data-vm-lang", activeLang);
    try { window.localStorage.setItem(STORAGE_KEY, activeLang); } catch (e) {}
    if (window.vmTranslationObserver) window.vmTranslationObserver.disconnect();
    applyUnifiedTranslations(activeLang);
    var enLines = document.querySelectorAll(".vm-card-en-line, .vm-name-en");
    for (var j = 0; j < enLines.length; j++) {
      enLines[j].style.display = activeLang === "en" ? "" : "none";
      var hiLine = enLines[j].parentElement && enLines[j].parentElement.querySelector(".vm-card-hi-line, .vm-name-hi");
      if (hiLine) hiLine.style.display = activeLang === "en" ? "none" : "";
    }
    if (typeof window.vmFitCardTitles === "function") window.vmFitCardTitles(document);
    document.documentElement.setAttribute("data-vm-lang-pending", "0");
    if (window.vmTranslationObserver) window.vmTranslationObserver.observe(document.documentElement, window.vmTranslationObserverOptions);
    if (typeof window.CustomEvent === "function") document.dispatchEvent(new CustomEvent("vm:languagechange", { bubbles: true, detail: { language: activeLang, previousLanguage: previousLang } }));
  }

  function loadSavedProfile() {
    try { var raw = window.localStorage.getItem(PROFILE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function saveProfileFromForm(form) {
    if (!form) return;
    var data = {};
    var inputs = form.querySelectorAll("input, textarea, select");
    for (var i = 0; i < inputs.length; i++) {
      var inp = inputs[i];
      var key = (inp.name || inp.id || "").toLowerCase();
      var val = (inp.value || "").trim();
      if (!val || inp.type === "password") continue;
      if (key.indexOf("name") !== -1 && !data.name) data.name = val;
      else if ((key.indexOf("phone") !== -1 || key.indexOf("mobile") !== -1 || inp.type === "tel") && !data.phone) data.phone = val;
      else if (key.indexOf("email") !== -1 && !data.email) data.email = val;
      else if (key.indexOf("pin") !== -1 && !data.pin) data.pin = val;
      else if (key.indexOf("city") !== -1 && !data.city) data.city = val;
      else if (key.indexOf("address") !== -1 && !data.address) data.address = val;
    }
    if (Object.keys(data).length > 0) {
      try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(data)); } catch (e) {}
    }
  }

  function fillFormFromSavedProfile(form) {
    var saved = loadSavedProfile();
    if (!form || !saved) return false;
    var filled = false;
    var inputs = form.querySelectorAll("input, textarea, select");
    for (var i = 0; i < inputs.length; i++) {
      var inp = inputs[i];
      var key = (inp.name || inp.id || "").toLowerCase();
      if (key.indexOf("name") !== -1 && saved.name) { inp.value = saved.name; filled = true; }
      else if ((key.indexOf("phone") !== -1 || key.indexOf("mobile") !== -1 || inp.type === "tel") && saved.phone) { inp.value = saved.phone; filled = true; }
      else if (key.indexOf("email") !== -1 && saved.email) { inp.value = saved.email; filled = true; }
      else if (key.indexOf("pin") !== -1 && saved.pin) { inp.value = saved.pin; filled = true; }
      else if (key.indexOf("city") !== -1 && saved.city) { inp.value = saved.city; filled = true; }
      else if (key.indexOf("address") !== -1 && saved.address) { inp.value = saved.address; filled = true; }
      if (filled) {
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    return filled;
  }

  function enhanceFormsWithEasyExamples() {
    var forms = document.querySelectorAll("form");
    for (var f = 0; f < forms.length; f++) {
      var form = forms[f];
      if (!form.getAttribute("data-vm-form-ready")) {
        form.setAttribute("data-vm-form-ready", "1");
        var saved = loadSavedProfile();
        if (saved && !form.querySelector(".vm-autofill-row")) {
          var row = document.createElement("div");
          row.className = "vm-autofill-row";
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "vm-autofill-btn";
          btn.textContent = "सेव किया गया पता / विवरण ऑटो-फ़िल करें";
          btn.addEventListener("click", function () { fillFormFromSavedProfile(form); });
          row.appendChild(btn);
          form.insertBefore(row, form.firstChild);
        }
        form.addEventListener("submit", function () { saveProfileFromForm(form); });
      }
      for (var g = 0; g < FIELD_GUIDES.length; g++) {
        var rule = FIELD_GUIDES[g];
        var fields = form.querySelectorAll(rule.selector);
        for (var j = 0; j < fields.length; j++) {
          var field = fields[j];
          var activeLanguage = document.documentElement.getAttribute("data-vm-lang") === "en" ? "en" : "hi";
          field.setAttribute("data-vm-placeholder-hi", rule.placeholder || "");
          field.setAttribute("data-vm-placeholder-en", rule.englishPlaceholder || rule.placeholder || "");
          if (rule.placeholder) field.setAttribute("placeholder", activeLanguage === "en" ? (rule.englishPlaceholder || rule.placeholder) : rule.placeholder);
          if (!field.getAttribute("autocomplete")) field.setAttribute("autocomplete", "on");
          var nextEl = field.nextElementSibling;
          if (!nextEl || !nextEl.classList || !nextEl.classList.contains("vm-field-guide")) {
            var guide = document.createElement("small");
            guide.className = "vm-field-guide";
            guide.setAttribute("data-vm-guide-hi", rule.hint);
            guide.setAttribute("data-vm-guide-en", rule.englishHint || rule.hint);
            guide.textContent = activeLanguage === "en" ? (rule.englishHint || rule.hint) : rule.hint;
            field.insertAdjacentElement("afterend", guide);
          }
        }
      }
      var allGuides = form.querySelectorAll(".vm-field-guide");
      for (var h = 0; h < allGuides.length; h++) allGuides[h].textContent = document.documentElement.getAttribute("data-vm-lang") === "en" ? allGuides[h].getAttribute("data-vm-guide-en") : allGuides[h].getAttribute("data-vm-guide-hi");
    }
  }

  if (typeof MutationObserver !== "undefined" && document.documentElement) {
    var vmObserverTimer = null;
    var vmPendingTranslationRoots = new Set();
    var vmObserverOptions = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title", "alt", "data-label", "content", "value", "data-i18n-hi", "data-i18n-en", "data-i18n-attr"] };
    var vmTranslationObserver = new MutationObserver(function (records) {
      records.forEach(function (record) {
        var target = record.target;
        var el = target.nodeType === 1 ? target : target.parentElement;
        if (!el || vmExcludedElement(el)) return;
        if (record.type === "characterData") {
          vmTextOriginals.delete(target);
          if (vmMissingTranslationNodes) vmMissingTranslationNodes.delete(target);
          vmPendingTranslationRoots.add(el);
        } else if (record.type === "attributes") {
          if (record.attributeName && vmAttributeOriginals.has(el)) delete vmAttributeOriginals.get(el)[record.attributeName];
          vmPendingTranslationRoots.add(el);
        } else {
          for (var i = 0; i < record.addedNodes.length; i++) {
            var added = record.addedNodes[i];
            var root = added.nodeType === 1 ? added : (added.parentElement || null);
            if (root && !vmExcludedElement(root)) vmPendingTranslationRoots.add(root);
          }
        }
      });
      if (vmObserverTimer) clearTimeout(vmObserverTimer);
      vmObserverTimer = setTimeout(function () {
        var roots = Array.from(vmPendingTranslationRoots);
        vmPendingTranslationRoots.clear();
        roots = roots.filter(function (root, index) {
          if (!root || !root.isConnected || vmExcludedElement(root)) return false;
          for (var i = 0; i < roots.length; i++) if (i !== index && roots[i] && roots[i].contains && roots[i].contains(root)) return false;
          return true;
        });
        if (!roots.length) return;
        vmTranslationObserver.disconnect();
        try {
          var currentLang = document.documentElement.getAttribute("data-vm-lang") || "hi";
          applyUnifiedTranslations(currentLang === "en" ? "en" : "hi", roots);
        } finally { vmTranslationObserver.observe(document.documentElement, vmObserverOptions); }
      }, 80);
    });
    window.vmTranslationObserver = vmTranslationObserver;
    window.vmTranslationObserverOptions = vmObserverOptions;
    vmTranslationObserver.observe(document.documentElement, vmObserverOptions);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyLanguageState(detectDeviceLanguage());
      enhanceFormsWithEasyExamples();
    });
  } else {
    applyLanguageState(detectDeviceLanguage());
    enhanceFormsWithEasyExamples();
  }
  document.addEventListener("vm:languagechange", enhanceFormsWithEasyExamples);

  var VM_STATUS_LABELS = {
    PAYMENT_REVIEW: { hi: "भुगतान जाँच में", en: "Payment under review" },
    VERIFIED: { hi: "सत्यापित", en: "Verified" },
    READY_FOR_PROCESSING: { hi: "तैयारी के लिए तैयार", en: "Ready for processing" },
    PACKED: { hi: "पैक किया गया", en: "Packed" },
    DISPATCHED: { hi: "भेज दिया गया", en: "Dispatched" },
    DELIVERED: { hi: "डिलीवर किया गया", en: "Delivered" },
    PENDING: { hi: "लंबित", en: "Pending" },
    IN_PROGRESS: { hi: "कार्य प्रगति पर है", en: "In progress" },
    READY_FOR_PICKUP: { hi: "ले जाने के लिए तैयार", en: "Ready for pickup" },
    CANCELLED: { hi: "रद्द", en: "Cancelled" }
  };
  window.VM_LangController = {
    detectDeviceLanguage: detectDeviceLanguage,
    applyLanguageState: applyLanguageState,
    stripParentheticalForEnglish: stripParentheticalForEnglish,
    getTranslatedText: function (value, targetLanguage) {
      return targetLanguage === "en" ? vmTranslateKnown(value) : vmTranslateKnownToHindi(value);
    },
    localizeStatus: function (value, targetLanguage) {
      var raw = String(value == null ? "" : value).trim();
      var lang = targetLanguage === "en" ? "en" : "hi";
      var key = raw.toUpperCase().replace(/[ -]+/g, "_");
      if (VM_STATUS_LABELS[key]) return VM_STATUS_LABELS[key][lang];
      return lang === "en" ? vmTranslateKnown(raw) : vmTranslateKnownToHindi(raw);
    }
  };
  window.addEventListener("storage", function (event) {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    var next = SUPPORTED_LANGS.indexOf(String(event.newValue).toLowerCase()) !== -1 ? String(event.newValue).toLowerCase() : "hi";
    if (document.documentElement.getAttribute("data-vm-lang") !== next) applyLanguageState(next);
  });
})();

/* One shared switch handler and visual-state synchronizer. */
(function () {
  function syncSwitch(language) {
    var btn = document.getElementById("vm-lang-switch-btn");
    if (!btn) return;
    var isEn = language === "en";
    btn.setAttribute("aria-checked", isEn ? "true" : "false");
    btn.setAttribute("aria-label", isEn ? "Switch language to Hindi" : "Switch language to English");
    btn.setAttribute("title", isEn ? "Switch language to Hindi" : "Switch language to English");
    btn.setAttribute("data-lang", isEn ? "en" : "hi");
  }
  document.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("#vm-lang-switch-btn") : null;
    if (!btn) return;
    ev.preventDefault();
    var current = document.documentElement.getAttribute("data-vm-lang") || "hi";
    var next = current === "en" ? "hi" : "en";
    if (window.VM_LangController && typeof window.VM_LangController.applyLanguageState === "function") {
      window.VM_LangController.applyLanguageState(next);
    }
  });
  document.addEventListener("vm:languagechange", function (ev) {
    syncSwitch(ev.detail && ev.detail.language ? ev.detail.language : (document.documentElement.getAttribute("data-vm-lang") || "hi"));
  });
  function syncInitial() { syncSwitch(document.documentElement.getAttribute("data-vm-lang") || window.VM_INITIAL_LANG || "hi"); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncInitial, { once: true });
  else syncInitial();
})();



