(function () {
  "use strict";

  var form = document.getElementById("vm-status-form");
  var idInput = document.getElementById("vm-lookup-id");
  var last4Input = document.getElementById("vm-mobile-last4");
  var submitButton = document.getElementById("vm-status-submit");
  var resultBox = document.getElementById("vm-status-result");
  if (!form || !idInput || !last4Input || !submitButton || !resultBox) return;

  var lastResult = null;
  var isSubmitting = false;
  var API_STATUS_TEXT = {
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

  function lang() {
    return document.documentElement.getAttribute("data-vm-lang") === "en" ? "en" : "hi";
  }

  function pair(hi, en) {
    return lang() === "en" ? en : hi;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function translated(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) return "—";
    var key = raw.toUpperCase().replace(/[ -]+/g, "_");
    if (API_STATUS_TEXT[key]) return API_STATUS_TEXT[key][lang()];
    var controller = window.VM_LangController;
    return controller && typeof controller.getTranslatedText === "function"
      ? controller.getTranslatedText(raw, lang()) : raw;
  }

  function label(hi, en, value) {
    return "<div><strong>" + pair(hi, en) + "</strong> " + esc(value) + "</div>";
  }

  function showBox(markup, isError) {
    resultBox.style.display = "block";
    resultBox.style.background = isError ? "#2b0d0d" : "#0e2618";
    resultBox.style.border = isError ? "1.5px solid #ef4444" : "1.5px solid #22c55e";
    resultBox.style.color = isError ? "#fecaca" : "#dcfce7";
    resultBox.innerHTML = markup;
  }

  function renderResult() {
    if (!lastResult) return;
    if (lastResult.kind === "error") {
      var errorText = lastResult.messageHi && lastResult.messageEn
        ? pair(lastResult.messageHi, lastResult.messageEn)
        : translated(lastResult.message);
      showBox(esc(errorText), true);
      return;
    }
    var data = lastResult.data || {};
    var html;
    if (lastResult.recordType === "repair") {
      html = "<strong style=\"color:#fcd777;\">" + pair("🛠️ मरम्मत कार्य की स्थिति", "🛠️ Repair Job Status") + "</strong>" +
        "<div class=\"status-result-grid\">" +
        label("जॉब ID:", "Job ID:", data.id) +
        label("स्थिति:", "Status:", translated(data.workStatus)) +
        label("वाद्य:", "Instrument:", translated(data.instrument)) +
        label("संभावित तिथि:", "Estimated Date:", data.promisedDate || "—") +
        "</div>";
    } else {
      html = "<strong style=\"color:#fcd777;\">" + pair("📦 ऑर्डर / बिल की स्थिति", "📦 Order / Invoice Status") + "</strong>" +
        "<div class=\"status-result-grid\">" +
        label("रिकॉर्ड ID:", "Record ID:", data.id) +
        label("भुगतान:", "Payment:", translated(data.paymentStatus || "—")) +
        label("डिलीवरी:", "Delivery:", translated(data.fulfillmentStatus || "—")) +
        label("कूरियर ट्रैकिंग:", "Courier tracking:", data.courierTrackingNo || "—") +
        "</div>";
    }
    showBox(html, false);
  }

  function setButtonLabel() {
    if (!isSubmitting) return;
    submitButton.textContent = pair("⏳ स्थिति जाँची जा रही है...", "⏳ Checking status...");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var lookupId = idInput.value.trim().toUpperCase();
    var mobileLast4 = last4Input.value.replace(/\D/g, "").slice(-4);
    if (!lookupId || mobileLast4.length !== 4) {
      lastResult = { kind: "error", messageHi: "कृपया मान्य ऑर्डर / इनवॉइस / जॉब ID और मोबाइल नंबर के सही 4 अंक दर्ज करें।", messageEn: "Enter a valid order, invoice, or job ID and the correct last four digits of the mobile number." };
      renderResult();
      return;
    }
    var apiUrl = (typeof VM_CONFIG !== "undefined" && VM_CONFIG.orderApiUrl) ? VM_CONFIG.orderApiUrl : "";
    isSubmitting = true;
    submitButton.disabled = true;
    setButtonLabel();
    try {
      var endpoint = apiUrl + "?action=statusLookup&lookupId=" + encodeURIComponent(lookupId) + "&mobileLast4=" + encodeURIComponent(mobileLast4);
      var response = await fetch(endpoint, { method: "GET", cache: "no-store" });
      if (!response.ok) throw new Error("Network error");
      var result = await response.json();
      if (result && result.found && result.data) {
        lastResult = { kind: "record", recordType: result.recordType, data: result.data };
      } else {
        lastResult = result && result.message
          ? { kind: "error", message: result.message }
          : { kind: "error", messageHi: "दिए गए विवरण से कोई रिकॉर्ड नहीं मिला। सहायता के लिए +91 97550 88022 पर कॉल करें।", messageEn: "No record matched those details. Call +91 97550 88022 for help." };
      }
      renderResult();
    } catch (error) {
      lastResult = { kind: "error", messageHi: "अभी ऑनलाइन स्थिति देखने में समस्या आ रही है। कृपया +91 97550 88022 पर सीधे कॉल करें।", messageEn: "Status is unavailable online right now. Please call +91 97550 88022 directly." };
      renderResult();
    } finally {
      isSubmitting = false;
      submitButton.disabled = false;
      submitButton.textContent = pair("🔎 स्थिति देखें", "🔎 Check Status");
    }
  });

  document.addEventListener("vm:languagechange", function () {
    setButtonLabel();
    renderResult();
  });
})();
