/**
 * VISHWAKARMA MUSICALS - MASTER BUSINESS SYSTEM (2026-27)
 * MASTER EXECUTION EDITION v9.16 (V3 Structure Aligned + 12-Panel Sidebar + Search + Stock/Serial + Strict 01_Workbook_Backups)
 * Proprietor: Tulsidas Vishwakarma | GSTIN: 23BSDPV5529B1ZV
 * Official Email: info@vishwakarmamusicals.in | Phone: +91 97550 88022
 * Address: मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास,
 * मंगल भवन के सामने, अमानगंज, जिला पन्ना (म.प्र.) - 488441
 */

const CONFIG = {
  BUSINESS_NAME: "Vishwakarma Musicals",
  PROPRIETOR_NAME: "Tulsidas Vishwakarma",
  OWNER_NAME: "Tulsidas Vishwakarma",
  ESTABLISHED_YEAR: 1990,
  GSTIN: "23BSDPV5529B1ZV",
  UDYAM_REG: "UDYAM-MP-34-0013663",
  OWNER_EMAIL: "info@vishwakarmamusicals.in",
  LEGACY_EMAIL: "vishwakarmamusicals@gmail.com",
  PHONE_DISPLAY: "+91 97550 88022",
  ADDRESS_FULL: "मकान नं. 109, ग्राउंड फ्लोर, शाला मोहल्ला, वार्ड नं. 10, हरदौल मंदिर के पास, मंगल भवन के सामने, अमानगंज, जिला पन्ना (म.प्र.) - 488441",
  PICKUP_PINCODE: "488441",
  HOME_STATE: "Madhya Pradesh",
  KNOWN_SELLERS: ["TDV", "HCV", "AV"],
  DEFAULT_SELLER: "TDV",
  DEFAULT_SUPPLIER_TAG: "INH",
  BACKUP_FOLDER_NAME: "01_Workbook_Backups",
  MAX_ORDER_QTY_PER_SKU: 25,
  COURIER_SLABS: {
    LOCAL_PICKUP: 0,
    HEAVY_8KG_PLUS: 850,
    MEDIUM_4KG_TO_8KG: 550,
    LIGHT_UNDER_4KG: 180
  }
};

function resolveHeaderColIndex_(sheet, headerCandidates, fallbackCol) {
  if (!sheet || sheet.getLastRow() < 1) return fallbackCol;
  var lastCol = Math.max(sheet.getLastColumn(), fallbackCol || 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(function(h) {
    return String(h || "").trim().toLowerCase();
  });
  for (var i = 0; i < headerCandidates.length; i++) {
    var cand = String(headerCandidates[i] || "").trim().toLowerCase();
    if (!cand) continue;
    for (var c = 0; c < headers.length; c++) {
      if (headers[c] === cand || headers[c].indexOf(cand) === 0) return c + 1;
    }
  }
  return fallbackCol;
}

function getRuntimeSecrets_() {
  var props = PropertiesService.getScriptProperties();
  return {
    ZOHO_ORG_ID: String(props.getProperty("ZOHO_ORG_ID") || "").trim(),
    ZOHO_CLIENT_ID: String(props.getProperty("ZOHO_CLIENT_ID") || "").trim(),
    ZOHO_CLIENT_SECRET: String(props.getProperty("ZOHO_CLIENT_SECRET") || "").trim(),
    ZOHO_REFRESH_TOKEN: String(props.getProperty("ZOHO_REFRESH_TOKEN") || "").trim(),
    DELHIVERY_API_TOKEN: String(props.getProperty("DELHIVERY_API_TOKEN") || "").trim()
  };
}

function sanitizeBrandText_(val) {
  var s = String(val == null ? "" : val);
  s = s.replace(/\u0927\u092e\u094d\u092e\u0928|\u092c\u0947\u0932\u094b\u091c\u093c|\u092c\u0947\u0932\u094b|\u092d\u093e\u0925\u0940/g, "धोंकनी");
  s = s.replace(/\u0938\u092b\u093c\u093e\u0930\u0940/g, "सफ़री");
  s = s.replace(new RegExp("\\bsaf" + "ari\\b", "gi"), "Safri");
  s = s.replace(/\u091d\u0915\u094b\u0930\u093e/g, "झीका");
  s = s.replace(new RegExp("\\bjhak" + "ora\\b", "gi"), "Jheeka");
  s = s.replace(/\u0915\u093e\u0937\u094d\u0920\s*\u0921\u092e\u0930\u0942/g, "पारंपरिक लकड़ी का डमरू");
  return s;
}

function preventFormulaInjection_(val) {
  var s = sanitizeBrandText_(val);
  if (/^\s*[=+\-@]/.test(s)) {
    s = "'" + s;
  }
  return s;
}

function resolvePaymentVerificationState_(rawPaymentStatus, hdfcUpiVerified) {
  var statusClean = String(rawPaymentStatus || "").trim().toUpperCase();
  var isVerified = (hdfcUpiVerified === true) || (statusClean === "VERIFIED");
  if (isVerified) {
    return {
      isVerified: true,
      orderPaymentStatus: "VERIFIED",
      fulfillmentStatus: "READY_FOR_PROCESSING"
    };
  }
  return {
    isVerified: false,
    orderPaymentStatus: "PAYMENT_REVIEW",
    fulfillmentStatus: "PAYMENT_REVIEW"
  };
}

function getDelhiveryRate(pickupPin, deliveryPin, weightGrams) {
  var cleanPickup = String(pickupPin || CONFIG.PICKUP_PINCODE || "488441").replace(/\D/g, "").slice(0, 6);
  var cleanDelivery = String(deliveryPin || "").replace(/\D/g, "").slice(0, 6);
  var wt = Math.max(500, Number(weightGrams) || 5000);
  var slabs = CONFIG.COURIER_SLABS || {
    LOCAL_PICKUP: 0,
    HEAVY_8KG_PLUS: 850,
    MEDIUM_4KG_TO_8KG: 550,
    LIGHT_UNDER_4KG: 180
  };
  var fallbackRate = wt >= 8000 ? slabs.HEAVY_8KG_PLUS : (wt >= 4000 ? slabs.MEDIUM_4KG_TO_8KG : slabs.LIGHT_UNDER_4KG);
  if (cleanDelivery && cleanDelivery === cleanPickup) {
    fallbackRate = slabs.LOCAL_PICKUP;
  }
  var secrets = getRuntimeSecrets_();
  if (!secrets.DELHIVERY_API_TOKEN || cleanDelivery.length !== 6) {
    return fallbackRate;
  }
  try {
    var url = "https://track.delhivery.com/api/kinko/v1/invoice/charges/.json" +
      "?md=S&ss=Delivered&d_pin=" + encodeURIComponent(cleanDelivery) +
      "&o_pin=" + encodeURIComponent(cleanPickup) +
      "&cgm=" + encodeURIComponent(String(wt)) +
      "&pt=Pre-paid";
    var resp = UrlFetchApp.fetch(url, {
      method: "get",
      headers: {
        "Authorization": "Token " + secrets.DELHIVERY_API_TOKEN,
        "Content-Type": "application/json"
      },
      muteHttpExceptions: true
    });
    if (resp.getResponseCode() === 200) {
      var parsed = JSON.parse(resp.getContentText());
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].total_amount) {
        var apiCharge = Math.round(Number(parsed[0].total_amount) || 0);
        if (apiCharge > 0) return apiCharge;
      }
    }
  } catch (err) {
    Logger.log("Delhivery rate fallback used: " + err.toString());
  }
  return fallbackRate;
}

function configureZohoOAuthCredentials(clientId, clientSecret, refreshToken) {
  var props = PropertiesService.getScriptProperties();
  var updates = {};
  if (clientId) updates.ZOHO_CLIENT_ID = String(clientId).trim();
  if (clientSecret) updates.ZOHO_CLIENT_SECRET = String(clientSecret).trim();
  if (refreshToken) updates.ZOHO_REFRESH_TOKEN = String(refreshToken).trim();
  if (Object.keys(updates).length > 0) {
    props.setProperties(updates, false);
  }
}

function refreshZohoAccessToken_() {
  var secrets = getRuntimeSecrets_();
  if (!secrets.ZOHO_CLIENT_ID || !secrets.ZOHO_CLIENT_SECRET || !secrets.ZOHO_REFRESH_TOKEN) {
    return "";
  }
  try {
    var resp = UrlFetchApp.fetch("https://accounts.zoho.in/oauth/v2/token", {
      method: "post",
      payload: {
        refresh_token: secrets.ZOHO_REFRESH_TOKEN,
        client_id: secrets.ZOHO_CLIENT_ID,
        client_secret: secrets.ZOHO_CLIENT_SECRET,
        grant_type: "refresh_token"
      },
      muteHttpExceptions: true
    });
    if (resp.getResponseCode() !== 200) {
      Logger.log("Zoho token refresh failed: " + resp.getContentText());
      return "";
    }
    var data = JSON.parse(resp.getContentText());
    if (!data || !data.access_token) return "";
    var expiresInSec = Number(data.expires_in || 3600) || 3600;
    var expiryEpochMs = new Date().getTime() + Math.max(60, expiresInSec - 120) * 1000;
    PropertiesService.getScriptProperties().setProperties({
      ZOHO_ACCESS_TOKEN: String(data.access_token),
      ZOHO_ACCESS_TOKEN_EXPIRY: String(expiryEpochMs)
    }, false);
    return String(data.access_token);
  } catch (err) {
    Logger.log("Zoho token refresh error: " + err.toString());
    return "";
  }
}

function getValidZohoAccessToken_(forceRefresh) {
  var props = PropertiesService.getScriptProperties();
  var nowMs = new Date().getTime();
  var cachedToken = String(props.getProperty("ZOHO_ACCESS_TOKEN") || "").trim();
  var expiryMs = Number(props.getProperty("ZOHO_ACCESS_TOKEN_EXPIRY") || "0") || 0;
  if (!forceRefresh && cachedToken && expiryMs > nowMs) {
    return cachedToken;
  }
  var refreshed = refreshZohoAccessToken_();
  return refreshed || cachedToken || "";
}

function createZohoEstimate(customerName, selectedText, itemInfo, shippingCharge, referenceNo, paymentVerified) {
  var secrets = getRuntimeSecrets_();
  if (!secrets.ZOHO_ORG_ID) return "ZOHO_ORG_ID ScriptProperties में सेट करें";
  if (paymentVerified !== true) return "PAYMENT_REVIEW में रोका गया (भुगतान सत्यापन बाकी)";
  var activeToken = getValidZohoAccessToken_(false);
  if (!activeToken) return "Zoho OAuth टोकन प्राप्त नहीं हो सका";
  try {
    var url = "https://www.zohoapis.in/invoice/v3/estimates?organization_id=" + encodeURIComponent(secrets.ZOHO_ORG_ID);
    var itemsPayload = (itemInfo && itemInfo.lineItems && itemInfo.lineItems.length > 0)
      ? itemInfo.lineItems.map(function(li) {
          return { name: sanitizeBrandText_(li.sku + " - " + li.name), hsn_or_sac: li.hsn_or_sac, rate: li.rate, quantity: li.quantity };
        })
      : [{ name: sanitizeBrandText_(selectedText), rate: (itemInfo ? itemInfo.finalPrice : 0), quantity: 1 }];
    var payload = {
      reference_number: referenceNo,
      line_items: itemsPayload,
      shipping_charge: shippingCharge,
      notes: "HDFC बैंक/UPI भुगतान सत्यापन के बाद कोटेशन तैयार किया गया है।"
    };
    var res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      headers: { "Authorization": "Zoho-oauthtoken " + activeToken },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    if (res.getResponseCode() === 401) {
      var freshToken = getValidZohoAccessToken_(true);
      if (freshToken) {
        res = UrlFetchApp.fetch(url, {
          method: "post",
          contentType: "application/json",
          headers: { "Authorization": "Zoho-oauthtoken " + freshToken },
          payload: JSON.stringify(payload),
          muteHttpExceptions: true
        });
      }
    }
    return (res.getResponseCode() === 200 || res.getResponseCode() === 201)
      ? "Zoho में कोटेशन बन गया"
      : ("Zoho API स्थिति: " + res.getResponseCode());
  } catch (e) {
    return "Zoho कनेक्शन त्रुटि";
  }
}

function resolveSellerCode_(sellerVal) {
  var raw = String(sellerVal == null ? "" : sellerVal).trim();
  if (!raw) return CONFIG.DEFAULT_SELLER;
  var upper = raw.toUpperCase();
  if (CONFIG.KNOWN_SELLERS.indexOf(upper) !== -1) return upper;
  var asciiOnly = upper.replace(/[^A-Z0-9\s]/g, " ").trim().replace(/\s+/g, " ");
  if (asciiOnly) {
    var parts = asciiOnly.split(" ");
    if (parts.length >= 2) {
      var initials = parts.map(function(p) { return p.charAt(0); }).join("");
      if (initials.length >= 2) return initials.slice(0, 4);
    }
    var compact = asciiOnly.replace(/\s+/g, "");
    if (compact.length >= 2 && compact.length <= 4) return compact;
    if (compact.length > 4) return compact.slice(0, 3);
  }
  var nonSpace = upper.replace(/\s+/g, "");
  return nonSpace.length >= 2 ? ("NEW" + nonSpace.slice(0, 2)) : CONFIG.DEFAULT_SELLER;
}

function normalizeSupplierTag_(supVal, sourceVal) {
  var raw = String(supVal == null ? "" : supVal).trim().toUpperCase();
  if (raw) {
    var cleaned = raw.replace(/[^A-Z0-9]/g, "");
    if (cleaned) return cleaned.slice(0, 8);
  }
  return CONFIG.DEFAULT_SUPPLIER_TAG;
}

function getLatestSupplierRefForSku_(ss, sku) {
  var targetSku = String(sku || "").trim().toUpperCase();
  if (!targetSku) return CONFIG.DEFAULT_SUPPLIER_TAG;
  var pSheet = ss.getSheetByName("Purchase_Register");
  if (!pSheet || pSheet.getLastRow() < 2) return CONFIG.DEFAULT_SUPPLIER_TAG;
  var pData = pSheet.getRange(2, 1, pSheet.getLastRow() - 1, 5).getDisplayValues();
  for (var i = pData.length - 1; i >= 0; i--) {
    var rowSku = String(pData[i][3] || "").trim().toUpperCase();
    var supId = String(pData[i][2] || "").trim();
    var supName = String(pData[i][4] || "").trim();
    if (rowSku === targetSku && (supId || supName)) {
      return normalizeSupplierTag_(supId || supName, "");
    }
  }
  return CONFIG.DEFAULT_SUPPLIER_TAG;
}

function buildItemSerialNumber_(sku, sellerOrOwner, supplierRef, dateObj, seqNum) {
  var cleanSku = String(sku || "ITEM").trim().toUpperCase().replace(/\s+/g, "");
  var seller = resolveSellerCode_(sellerOrOwner);
  var sup = normalizeSupplierTag_(supplierRef, "");
  var dt = dateObj || new Date();
  var yymm = Utilities.formatDate(dt, "Asia/Kolkata", "yyMM");
  var seq = Number(seqNum) || 1;
  var seqStr = seq < 1000 ? ("000" + seq).slice(-3) : String(seq);
  return cleanSku + "-" + seller + "-" + sup + "-" + yymm + "-" + seqStr;
}

function ensureSerialNoMasterSheet_(ss) {
  var sh = ss.getSheetByName("Serial_No_Master");
  if (!sh) {
    sh = ss.insertSheet("Serial_No_Master");
    sh.appendRow([
      "Serial_No", "SKU_Code", "Item_Name", "Source_Type", "Wood_Or_Batch_Notes",
      "Owner_Tag", "Build_Or_Inward_Date", "Current_Status", "Customer_Or_Order_Ref",
      "Dispatch_Or_Delivery_Date", "Warranty_Valid_Till", "QC_Status", "Remarks"
    ]);
  }
  return sh;
}

function ensureStockMovementSheet_(ss) {
  var sh = ss.getSheetByName("Stock_Movement");
  if (!sh) {
    sh = ss.insertSheet("Stock_Movement");
    sh.appendRow([
      "Movement_ID", "Date", "SKU_Code", "Item_Name", "Source_Type",
      "Movement_Type", "Qty", "Unit_Cost_₹", "Total_Value_₹", "Serial_Or_Ref_No", "Handled_By"
    ]);
  }
  return sh;
}

function appendStockMovementLog_(ss, sku, itemName, sourceType, movementType, qty, unitCost, serialOrRef, handledBy) {
  var qtyNum = Number(qty) || 0;
  if (!sku || qtyNum === 0) return;
  var mvSheet = ensureStockMovementSheet_(ss);
  var row = findFirstEmptyRow_(mvSheet, 1, 3);
  if (mvSheet.getMaxRows() < row + 5) mvSheet.insertRowsAfter(mvSheet.getMaxRows(), 20);
  var now = new Date();
  var dateStr = Utilities.formatDate(now, "Asia/Kolkata", "yyyy-MM-dd");
  var mvId = "MOV-" + Utilities.formatDate(now, "Asia/Kolkata", "yyMMdd-HHmmss") + "-" + row;
  var costNum = Number(unitCost) || 0;
  var totVal = Math.round(qtyNum * costNum * 100) / 100;
  var actor = resolveSellerCode_(handledBy || CONFIG.DEFAULT_SELLER);
  mvSheet.getRange(row, 1, 1, 11).setValues([[
    mvId, dateStr, String(sku).trim().toUpperCase(), sanitizeBrandText_(itemName || sku),
    sanitizeBrandText_(sourceType || "In-House"), sanitizeBrandText_(movementType || "Stock_Reconciliation"),
    qtyNum, costNum, totVal, String(serialOrRef || "").trim(), actor
  ]]);
}

function onOpen() {
  var ui = SpreadsheetApp.getUi();
  var securityMenu = ui.createMenu("🛡️ सुरक्षा एवं फॉर्मूला लॉक")
    .addItem("🔒 सभी फॉर्मूले रिपेयर और लॉक करें (Self-Heal & Protect)", "protectAllFormulaColumns")
    .addItem("🔓 सभी फॉर्मूला कॉलम अनलॉक करें (Unprotect All)", "unprotectAllFormulaColumns")
    .addSeparator()
    .addItem("🔍 प्रोटेक्शन, ट्रिगर्स और सिस्टम स्टेटस जाँचें", "checkProtectionStatus");

  var toolsMenu = ui.createMenu("⚙️ सिस्टम टूल्स एवं बैकअप")
    .addItem("✅ PAYMENT_REVIEW ऑर्डर भुगतान सत्यापित करें (Verify Payment)", "verifyPendingOrderPayment")
    .addItem("🚀 Website_Catalog में ई-कॉमर्स कॉलम जोड़ें (W-Z)", "upgradeWebsiteCatalogForEcommerce")
    .addItem("🔢 स्टॉक मिलान से सीरियल नंबर जनरेट करें", "generateSerialsFromStockReconciliation")
    .addItem("💰 प्रारंभिक नकद एवं HDFC बैंक बैलेंस सेट करें", "setOpeningCashAndBankBalance")
    .addItem("🔄 HDFC स्टेटमेंट व कैश-फ़्लो सिंक चलाएं", "syncHdfcBankReconciliation")
    .addItem("⚡ ऑनलाइन ऑर्डर ऑटो-ट्रिगर ठीक करें (onFormSubmit)", "enableOrderFormTrigger")
    .addItem("🚧 वर्कफ़्लो लॉक ट्रिगर सक्रिय करें (enforceWorkflowGates)", "enableWorkflowGateTrigger")
    .addItem("🕚 डेली रात 11 बजे ऑटो-बैकअप ट्रिगर सेट करें", "setupDailyBackupTrigger")
    .addItem("📦 क्लीन बैकअप / माइग्रेशन कॉपी बनाएं (01_Workbook_Backups)", "exportCleanMigrationSnapshot")
    .addSeparator()
    .addItem("🧹 संपूर्ण सैंपल डेटा साफ करें (Full Go-Live Reset)", "resetSampleTransactionsWithConfirmation");

  ui.createMenu("🎵 विश्वकर्मा डेटा एंट्री")
    .addItem("📋 स्मार्ट डेटा एंट्री एवं मास्टर सर्च खोलें (Sidebar)", "openDataEntrySidebar")
    .addItem("🚫 शीट से सभी ड्रॉपडाउन हटाएं (Remove All Dropdowns)", "removeAllSheetDropdowns")
    .addItem("📊 लाइव GST, ITC एवं वित्तीय सारांश देखें", "showGstAndAccountingSummary")
    .addSeparator()
    .addSubMenu(securityMenu)
    .addSubMenu(toolsMenu)
    .addToUi();
}

function getOrderItemsFromSheetRow_(orderSheet, row, fallbackQty) {
  var skuText = String(orderSheet.getRange(row, 6).getDisplayValue() || "").trim();
  var detailText = String(orderSheet.getRange(row, 9).getDisplayValue() || "").trim();
  var skus = skuText.split(/\s*,\s*/).filter(function(sku) { return sku; });
  var details = detailText.split(/\s*\|\s*/).filter(function(detail) { return detail; });
  var items = skus.map(function(sku, index) {
    var match = details[index] ? details[index].match(/\s+x\s+(\d+)\s*$/i) : null;
    return { sku: String(sku).trim().toUpperCase(), qty: match ? Number(match[1]) : (skus.length === 1 ? Math.max(1, Number(fallbackQty) || 1) : 1) };
  });
  if (items.length === 0 && skuText) items.push({ sku: skuText.toUpperCase(), qty: Math.max(1, Number(fallbackQty) || 1) });
  return items;
}

function verifyPendingOrderPayment() {
  var ui = SpreadsheetApp.getUi();
  var oidResp = ui.prompt("✅ PAYMENT_REVIEW भुगतान सत्यापन (HDFC Bank / UPI)", "कृपया सत्यापित करने के लिए Order ID दर्ज करें (उदाहरण: ORD-2026-1234):", ui.ButtonSet.OK_CANCEL);
  if (oidResp.getSelectedButton() !== ui.Button.OK) return;
  var targetOid = String(oidResp.getResponseText() || "").trim().toUpperCase();
  if (!targetOid) return;

  var refResp = ui.prompt("🏦 HDFC बैंक / UPI प्राप्ति संदर्भ (UTR / Ref No.)", "क्या HDFC बैंक खाते या UPI में राशि प्राप्त हो गई है? UTR / रसीद संदर्भ लिखें (या 'HDFC-UPI-VERIFIED'):", ui.ButtonSet.OK_CANCEL);
  if (refResp.getSelectedButton() !== ui.Button.OK) return;
  var bankRef = String(refResp.getResponseText() || "").trim();
  if (!bankRef) {
    ui.alert("⚠️ बिना HDFC बैंक/UPI भुगतान संदर्भ के ऑर्डर को VERIFIED नहीं किया जा सकता। ऑर्डर PAYMENT_REVIEW में ही रहेगा।");
    return;
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var orderSheet = ss.getSheetByName("Orders_Payments");
  var itemSheet = ss.getSheetByName("Item_Master");
  if (!orderSheet || orderSheet.getLastRow() < 2) {
    ui.alert("⚠️ Orders_Payments शीट में कोई ऑर्डर नहीं मिला।");
    return;
  }

  var colOrderId = resolveHeaderColIndex_(orderSheet, ["Order ID"], 14);
  var colTotal = resolveHeaderColIndex_(orderSheet, ["Total Amount"], 15);
  var colAdvance = resolveHeaderColIndex_(orderSheet, ["Advance Paid"], 16);
  var colPayStat = resolveHeaderColIndex_(orderSheet, ["Payment Status"], 18);
  var colFulfill = resolveHeaderColIndex_(orderSheet, ["Fulfillment Status"], 19);
  var colRemarks = resolveHeaderColIndex_(orderSheet, ["Delivery Date & Remarks", "Remarks"], 26);

  var maxR = orderSheet.getLastRow();
  var orderIds = orderSheet.getRange(2, colOrderId, maxR - 1, 1).getDisplayValues();
  var targetRow = -1;
  for (var i = 0; i < orderIds.length; i++) {
    if (String(orderIds[i][0] || "").trim().toUpperCase() === targetOid) {
      targetRow = i + 2;
      break;
    }
  }
  if (targetRow === -1) {
    ui.alert("⚠️ Order ID '" + targetOid + "' नहीं मिली।");
    return;
  }

  var verifiedState = resolvePaymentVerificationState_("VERIFIED", true);
  var totalAmt = Number(orderSheet.getRange(targetRow, colTotal).getValue()) || 0;
  var custName = String(orderSheet.getRange(targetRow, 2).getDisplayValue() || "");
  var selectedItem = String(orderSheet.getRange(targetRow, 7).getDisplayValue() || "");
  var qtyVal = Number(orderSheet.getRange(targetRow, 8).getValue() || 1) || 1;
  var courierCharge = getDelhiveryRate(CONFIG.PICKUP_PINCODE, String(orderSheet.getRange(targetRow, 5).getDisplayValue() || ""), 5000);

  orderSheet.getRange(targetRow, colAdvance).setValue(totalAmt);
  orderSheet.getRange(targetRow, colPayStat).setValue(verifiedState.orderPaymentStatus);
  orderSheet.getRange(targetRow, colFulfill).setValue(verifiedState.fulfillmentStatus);
  orderSheet.getRange(targetRow, colRemarks).setValue(sanitizeBrandText_("HDFC/UPI Verified: " + bankRef));

  var zohoMsg = "Item_Master नहीं मिला";
  if (itemSheet) {
    var rowItems = getOrderItemsFromSheetRow_(orderSheet, targetRow, qtyVal);
    var itemInfo = getProductPriceAndWeight(itemSheet, rowItems.map(function(item) { return item.sku; }).join(","), 1, rowItems);
    zohoMsg = createZohoEstimate(custName, selectedItem, itemInfo, courierCharge, targetOid, true);
  }

  SpreadsheetApp.flush();
  logAuditEvent_("PAYMENT_VERIFIED", "Orders_Payments", targetOid, "Ref: " + bankRef + " | Zoho: " + zohoMsg);
  ui.alert("✅ ऑर्डर " + targetOid + " सत्यापित हो गया!\n\n• स्थिति: VERIFIED (READY_FOR_PROCESSING)\n• संदर्भ: " + bankRef + "\n• Zoho कोटेशन: " + zohoMsg);
}

function logAuditEvent_(actionType, sheetName, recordId, details) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var logSheet = ss.getSheetByName("Audit_Logs");
    if (!logSheet) {
      logSheet = ss.insertSheet("Audit_Logs");
      logSheet.appendRow(["Audit_ID", "Timestamp_ISO", "User_Email", "Action_Type", "Sheet_Name", "Record_ID", "Change_Details"]);
      logSheet.hideSheet();
    }
    var ts = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd'T'HH:mm:ss'+05:30'");
    var auditId = "AUD-" + new Date().getTime();
    var userEmail = CONFIG.OWNER_EMAIL || Session.getActiveUser().getEmail();
    logSheet.appendRow([auditId, ts, userEmail, actionType, sheetName, recordId, sanitizeBrandText_(details)]);
  } catch (e) {
    Logger.log("Audit log warning: " + e.toString());
  }
}

function removeAllSheetDropdowns() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  removeExistingProtectionsInternal_(ss);
  var clearedTabs = clearAllDataValidationsInternal_(ss);
  var lockCount = applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("DROPDOWNS_REMOVED", "ALL_TABS", "CLEARED_" + clearedTabs, "Cleared validations across " + clearedTabs + " tabs");
  SpreadsheetApp.getUi().alert("🚫 शीट के सभी ड्रॉपडाउन हटा दिए गए हैं!\n\n• साफ किए गए कुल टैब्स: " + clearedTabs + "\n• लॉक की गई फॉर्मूला रेंज: " + lockCount);
}

function clearAllDataValidationsInternal_(ss) {
  var sheets = ss.getSheets();
  var count = 0;
  sheets.forEach(function(sheet) {
    var maxRows = sheet.getMaxRows();
    var maxCols = sheet.getMaxColumns();
    if (maxRows > 0 && maxCols > 0) {
      sheet.getRange(1, 1, maxRows, maxCols).clearDataValidations();
      count++;
    }
  });
  return count;
}

function applyRow2Formulas_(sheet, targetRow) {
  if (!sheet || targetRow < 2) return;
  var r = targetRow;
  var name = sheet.getName();
  if (sheet.getMaxRows() < r) sheet.insertRowsAfter(sheet.getMaxRows(), (r - sheet.getMaxRows()) + 20);

  if (name === "Sales_Register") {
    sheet.getRange("H" + r).setFormula('=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,2,FALSE),""))');
    sheet.getRange("I" + r).setFormula('=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,3,FALSE),""))');
    sheet.getRange("M" + r).setFormula('=IF(G' + r + '="","",MAX(0,(N(J' + r + ')*N(K' + r + '))-N(L' + r + ')))');
    sheet.getRange("N" + r).setFormula('=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:E200,5,FALSE),""))');
    sheet.getRange("O" + r).setFormula('=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:L200,12,FALSE),0))');
    sheet.getRange("P" + r).setFormula('=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))');
    sheet.getRange("Q" + r).setFormula('=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))');
    sheet.getRange("R" + r).setFormula('=IF(G' + r + '="","",IF(F' + r + '<>"Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100),0),0))');
    sheet.getRange("S" + r).setFormula('=IF(G' + r + '="","",P' + r + '+Q' + r + '+R' + r + ')');
    sheet.getRange("T" + r).setFormula('=IF(G' + r + '="","",M' + r + '+S' + r + ')');
    sheet.getRange("V" + r).setFormula('=IF(G' + r + '="","",T' + r + '-N(U' + r + '))');
    sheet.getRange("W" + r).setFormula('=IF(G' + r + '="","",IF(V' + r + '<=0,"Paid",IF(N(U' + r + ')>0,"Partial","Pending")))');
    sheet.getRange("Z" + r).setFormula('=IF(E' + r + '="","",IFERROR(INDEX(Customer_CRM!A2:A5000,MATCH(E' + r + ',Customer_CRM!D2:D5000,0)),"WALK-IN"))');
    sheet.getRange("AB" + r).setFormula('=IF(A' + r + '="","",EDATE(A' + r + ',6))');
  } else if (name === "Purchase_Register") {
    sheet.getRange("M" + r).setFormula('=IF(D' + r + '="","",N(J' + r + ')+N(K' + r + ')+N(L' + r + '))');
    sheet.getRange("O" + r).setFormula('=IF(D' + r + '="","",M' + r + '-N(N' + r + '))');
    sheet.getRange("P" + r).setFormula('=IF(D' + r + '="","",IF(O' + r + '<=0,"Paid",IF(N(N' + r + ')>0,"Partial","Pending")))');
  } else if (name === "Expenses_Register") {
    sheet.getRange("H" + r).setFormula('=IF(F' + r + '="","",N(F' + r + ')+N(G' + r + '))');
  } else if (name === "Production_Register") {
    sheet.getRange("D" + r).setFormula('=IF(C' + r + '="","",IFERROR(VLOOKUP(C' + r + ',Item_Master!A2:B200,2,FALSE),""))');
    sheet.getRange("H" + r).setFormula('=IF(OR(B' + r + '="",G' + r + '=""),"",MAX(1,G' + r + '-B' + r + '))');
    sheet.getRange("L" + r).setFormula('=IF(OR(B' + r + '="",C' + r + '=""),"",IF(LEFT(C' + r + ',4)="VM-R","JOB-"&TEXT(B' + r + ',"YYMM")&"-"&TEXT(COUNTIF(C2:C' + r + ',C' + r + '),"000"),C' + r + '-"&IF(F' + r + '="","TDV",UPPER(LEFT(SUBSTITUTE(TRIM(F' + r + ')," ",""),4)))&"-INH-"&TEXT(B' + r + ',"YYMM")&"-"&TEXT(COUNTIF(C2:C' + r + ',C' + r + '),"000")))');
  } else if (name === "Customer_CRM") {
    sheet.getRange("L" + r).setFormula('=IF(D' + r + '="","",SUMIFS(Sales_Register!V2:V10000,Sales_Register!E2:E10000,D' + r + '))');
  } else if (name === "Supplier_Register") {
    sheet.getRange("J" + r).setFormula('=IF(A' + r + '="","",SUMIFS(Purchase_Register!O2:O10000,Purchase_Register!C2:C10000,A' + r + '))');
  } else if (name === "Orders_Payments") {
    sheet.getRange("Q" + r).setFormula('=IF(N' + r + '="","",N(O' + r + ')-N(P' + r + '))');
    sheet.getRange("R" + r).setFormula('=IF(N' + r + '="","",IF(Q' + r + '<=0,"Paid",IF(N(P' + r + ')>0,"Partial","Pending")))');
  } else if (name === "Item_Master") {
    sheet.getRange("H" + r).setFormula('=N(F' + r + ')+N(G' + r + ')');
    sheet.getRange("K" + r).setFormula('=CEILING(H' + r + '*(1+(VALUE(SUBSTITUTE(TO_TEXT(I' + r + '),"%",""))/100)),IF(N(J' + r + ')>0,J' + r + ',10))');
    sheet.getRange("M" + r).setFormula('=ROUND(K' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(L' + r + '),"%",""))/100),0)');
    sheet.getRange("N" + r).setFormula('=K' + r + '+M' + r);
    sheet.getRange("O" + r).setFormula('=K' + r + '-H' + r);
    sheet.getRange("R" + r).setFormula('=IF(Q' + r + '="Service","N/A",IFERROR(VLOOKUP(A' + r + ',Inventory!A2:L200,12,FALSE),0))');
    sheet.getRange("S" + r).setFormula('=IF(Q' + r + '="Service","कार्यशाला में सेवा उपलब्ध",IF(N(R' + r + ')>0,"स्टॉक में उपलब्ध: "&R' + r + '&" पीस","ऑर्डर पर निर्माण (बुकिंग चालू)"))');
    sheet.getRange("AG" + r).setFormula('=IF(ISBLANK(T' + r + '), "", T' + r + ')');
    sheet.getRange("AH" + r).setFormula('=IF(ISBLANK(AF' + r + '), 1000, AF' + r + ')');
  } else if (name === "Inventory") {
    sheet.getRange("F" + r).setFormula('=SUMIFS(Purchase_Register!G2:G10000,Purchase_Register!D2:D10000,A' + r + ')');
    sheet.getRange("G" + r).setFormula('=SUMIFS(Production_Register!E2:E10000,Production_Register!C2:C10000,A' + r + ',Production_Register!I2:I10000,"Completed")');
    sheet.getRange("I" + r).setFormula('=SUMIFS(Sales_Register!J2:J10000,Sales_Register!G2:G10000,A' + r + ')');
    sheet.getRange("L" + r).setFormula('=N(E' + r + ')+N(F' + r + ')+N(G' + r + ')+N(H' + r + ')-N(I' + r + ')-N(J' + r + ')');
    sheet.getRange("M" + r).setFormula('=IFERROR(VLOOKUP(A' + r + ',Item_Master!A2:H200,8,FALSE),0)');
    sheet.getRange("N" + r).setFormula('=L' + r + '*M' + r);
    sheet.getRange("O" + r).setFormula('=IF(L' + r + '<=0,"OUT OF STOCK",IF(L' + r + '<=K' + r + ',"LOW STOCK - REORDER","OK"))');
    sheet.getRange("P" + r).setFormula('=IF(A' + r + '="","",IF(OR(LEFT(A' + r + ',4)="VM-H",LEFT(A' + r + ',4)="VM-D",LEFT(A' + r + ',4)="VM-T"),"Individual Serial (एकल पीस सीरियल)","Batch ID (बैच ट्रैकिंग)"))');
    sheet.getRange("Q" + r).setFormula(
      '=IF(A' + r + '="","",IF(L' + r + '<=0,"स्टॉक शून्य (0)",' +
      'A' + r + '&"-"&IF(TRIM(S' + r + ')="","TDV",UPPER(SUBSTITUTE(TRIM(S' + r + ')," ","")))&"-"&IFERROR(INDEX(Purchase_Register!C2:C1000,MATCH(A' + r + ',Purchase_Register!D2:D1000,0)),"INH")&"-"&TEXT(TODAY(),"YYMM")&"-"&IF(OR(LEFT(A' + r + ',4)="VM-H",LEFT(A' + r + ',4)="VM-D",LEFT(A' + r + ',4)="VM-T"),IF(L' + r + '=1,"001","001 से "&TEXT(L' + r + ',"000")),"B01 (मात्रा: "&L' + r + '&")")))'
    );
    sheet.getRange("R" + r).setFormula(
      '=IF(A' + r + '="","",IF(LEFT(A' + r + ',4)="VM-H","रीड-बोर्ड के नीचे या धोंकनी फ्रेम पर गुप्त "&IF(TRIM(S' + r + ')="","TDV",UPPER(TRIM(S' + r + ')))&" मार्क",' +
      'IF(OR(LEFT(A' + r + ',4)="VM-D",LEFT(A' + r + ',4)="VM-T"),"पुड़े के अंदरूनी लकड़ी/धातु घेरे पर गुप्त "&IF(TRIM(S' + r + ')="","TDV",UPPER(TRIM(S' + r + ')))&" मार्क","पैकेजिंग व बैच टैग लेबल ("&IF(TRIM(S' + r + ')="","TDV",UPPER(TRIM(S' + r + ')))&")")))'
    );
  }
}

function ensureStatementSyncFormulas_(ss) {
  var bankSheet = ss.getSheetByName("HDFC_Bank_Statement");
  var summarySheet = ss.getSheetByName("HDFC_Statement_Summary");
  var plSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
  if (bankSheet && bankSheet.getMaxRows() >= 159) {
    bankSheet.getRange("D5").setFormula("=ROUND(A5+C5-B5,2)");
    bankSheet.getRange("E5").setFormula("=G159");
    bankSheet.getRange("F5").setFormula("=ROUND(E5-D5,2)");
    bankSheet.getRange("F6").setFormula('="Variance: ₹"&TEXT(F5,"#,##0.00")&IF(F5=0," (Fully reconciled & balanced)"," (Check difference)")');
  }
  if (summarySheet && bankSheet) {
    summarySheet.getRange("B17").setFormula('=IF(ROUND(B16-HDFC_Bank_Statement!E5,2)=0,"VERIFIED & BALANCED","CHECK VARIANCE")');
  }
  if (plSheet && bankSheet) {
    plSheet.getRange("J2").setFormula("=HDFC_Bank_Statement!E5");
    plSheet.getRange("J9").setFormula("=HDFC_Bank_Statement!E5");
  }
}

function ensureMinimumRowsAndFormulas_(ss) {
  var registerSpecs = [
    { name: "Sales_Register", minRows: 100 },
    { name: "Purchase_Register", minRows: 100 },
    { name: "Expenses_Register", minRows: 100 },
    { name: "Production_Register", minRows: 100 },
    { name: "Customer_CRM", minRows: 100 },
    { name: "Supplier_Register", minRows: 50 },
    { name: "Orders_Payments", minRows: 100 }
  ];
  registerSpecs.forEach(function(spec) {
    var sh = ss.getSheetByName(spec.name);
    if (!sh) return;
    if (sh.getMaxRows() < spec.minRows) {
      sh.insertRowsAfter(sh.getMaxRows(), spec.minRows - sh.getMaxRows());
    }
    applyRow2Formulas_(sh, 2);
  });
  ensureStatementSyncFormulas_(ss);
  var dSheet = ss.getSheetByName("Dashboard");
  if (dSheet && dSheet.getLastRow() >= 15) {
    var srcRange = dSheet.getRange(2, 5, 14, 1);
    var tabNameMap = {
      "Sales Register": "Sales_Register",
      "Purchase Register": "Purchase_Register",
      "Expenses Register": "Expenses_Register",
      "Production Register": "Production_Register",
      "Customer CRM": "Customer_CRM",
      "Supplier Register": "Supplier_Register",
      "Orders & Payments": "Orders_Payments",
      "Profit & Loss / Cash Flow": "Profit_Loss_Cash_Flow",
      "Item Master": "Item_Master"
    };
    srcRange.setValues(srcRange.getValues().map(function(r) {
      var val = String(r[0] || "").trim();
      return [tabNameMap[val] || val.replace(/\s*\/\s*/g, "_").replace(/\s*&\s*/g, "_").replace(/\s+/g, "_")];
    }));
  }
  var imSheet = ss.getSheetByName("Item_Master");
  if (imSheet && imSheet.getLastRow() >= 25) {
    var skus = imSheet.getRange(2, 1, imSheet.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < skus.length; i++) {
      if (String(skus[i][0]).trim().toUpperCase() === "VM-O03") {
        imSheet.getRange(i + 2, 12).setValue("18%");
        break;
      }
    }
  }
}

function setOpeningCashAndBankBalance() {
  var ui = SpreadsheetApp.getUi();
  var cashResp = ui.prompt("💰 प्रारंभिक तिजोरी नकद (Opening Cash in Hand)", "कृपया अपनी तिजोरी का प्रारंभिक नकद शेष (₹) केवल अंकों में दर्ज करें:", ui.ButtonSet.OK_CANCEL);
  if (cashResp.getSelectedButton() !== ui.Button.OK) return;
  var bankResp = ui.prompt("🏦 वर्तमान / प्रारंभिक HDFC बैंक बैलेंस (HDFC Bank Balance)", "कृपया अपने HDFC बैंक खाते का शेष (₹) केवल अंकों में दर्ज करें:", ui.ButtonSet.OK_CANCEL);
  if (bankResp.getSelectedButton() !== ui.Button.OK) return;
  var openCash = Number(String(cashResp.getResponseText() || "0").replace(/[^\d.]/g, "")) || 0;
  var openBank = Number(String(bankResp.getResponseText() || "0").replace(/[^\d.]/g, "")) || 0;
  var totalOpen = openCash + openBank;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var cfSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
  if (!cfSheet) return;
  removeExistingProtectionsInternal_(ss);
  cfSheet.getRange("B2").setValue(totalOpen);
  cfSheet.getRange("I9").setFormula("=" + openCash + ' + SUMIFS(Sales_Register!U2:U10000, Sales_Register!X2:X10000, "Cash") - SUMIFS(Purchase_Register!N2:N10000, Purchase_Register!R2:R10000, "Cash") - SUMIFS(Expenses_Register!H2:H10000, Expenses_Register!I2:I10000, "Cash")');
  cfSheet.getRange("J9").setFormula("=" + openBank + ' + SUMIFS(Sales_Register!U2:U10000, Sales_Register!X2:X10000, "UPI") + SUMIFS(Sales_Register!U2:U10000, Sales_Register!X2:X10000, "Bank") - SUMIFS(Purchase_Register!N2:N10000, Purchase_Register!R2:R10000, "UPI") - SUMIFS(Purchase_Register!N2:N10000, Purchase_Register!R2:R10000, "Bank") - SUMIFS(Expenses_Register!H2:H10000, Expenses_Register!I2:I10000, "UPI") - SUMIFS(Expenses_Register!H2:H10000, Expenses_Register!I2:I10000, "Bank") - N(G9)');
  cfSheet.getRange("H9").setFormula("=I9+J9");
  cfSheet.getRange("I14").setFormula("=I9");
  cfSheet.getRange("J14").setFormula("=J9");
  cfSheet.getRange("H14").setFormula("=I14+J14");
  applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("OPENING_BALANCE_SET", "Profit_Loss_Cash_Flow", "OPEN-" + totalOpen, "Cash: ₹" + openCash + " | HDFC: ₹" + openBank);
  ui.alert("✅ प्रारंभिक शेष सफलतापूर्वक अपडेट हो गया!\n\n• प्रारंभिक तिजोरी नकद: ₹" + openCash.toLocaleString("en-IN") + "\n• प्रारंभिक HDFC बैंक: ₹" + openBank.toLocaleString("en-IN"));
}

function getProtectedFormulaConfig_(ss) {
  var imMax = ss && ss.getSheetByName("Item_Master") ? Math.max(ss.getSheetByName("Item_Master").getLastRow(), 51) : 51;
  var invMax = ss && ss.getSheetByName("Inventory") ? Math.max(ss.getSheetByName("Inventory").getLastRow(), 32) : 32;
  return {
    fullTabs: ["Dashboard", "Website_Catalog", "Zoho_Import", "Cash_Bank_Liquidity", "Owner_Settlement_Summary"],
    rangesMap: {
      "Item_Master": ["H2:H" + imMax, "K2:K" + imMax, "M2:O" + imMax, "R2:S" + imMax, "AG2:AH" + imMax],
      "Inventory": ["F2:J" + invMax, "L2:R" + invMax],
      "Sales_Register": ["H2:I100", "M2:T100", "V2:W100", "Z2:Z100", "AB2:AB100"],
      "Purchase_Register": ["M2:M100", "O2:P100"],
      "Expenses_Register": ["H2:H100"],
      "Production_Register": ["D2:D100", "H2:H100", "L2:L100"],
      "Customer_CRM": ["L2:L100"],
      "Supplier_Register": ["J2:J50"],
      "Profit_Loss_Cash_Flow": ["B2:F14", "H2:J14"],
      "Orders_Payments": ["G2:G100", "O2:O100", "Q2:R100"],
      "HDFC_Bank_Statement": ["D5:F6"],
      "HDFC_Statement_Summary": ["B17:B17"]
    }
  };
}

function protectAllFormulaColumns() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var count = applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("SELF_HEAL_AND_LOCK", "ALL_TABS", "LOCK-" + count, "Locked " + count + " formula tabs/ranges");
  SpreadsheetApp.getUi().alert("🔒 Self-Healing एवं सुरक्षा सक्रिय (v9.16):\n\n• कुल " + count + " ऑटोमैटिक टैब्स और फॉर्मूला रेंज लॉक कर दिए गए हैं।");
}

function applyProtectionsInternal_(ss) {
  var cfg = getProtectedFormulaConfig_(ss);
  var count = 0;
  removeExistingProtectionsInternal_(ss);
  ensureMinimumRowsAndFormulas_(ss);
  clearAllDataValidationsInternal_(ss);
  cfg.fullTabs.forEach(function(tabName) {
    var sheet = ss.getSheetByName(tabName);
    if (sheet) {
      sheet.protect().setDescription("VM_LOCK_TAB_" + tabName).setWarningOnly(true);
      count++;
    }
  });
  for (var sheetName in cfg.rangesMap) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) continue;
    cfg.rangesMap[sheetName].forEach(function(a1Notation) {
      sheet.getRange(a1Notation).protect().setDescription("VM_LOCK_RANGE_" + sheetName + "_" + a1Notation).setWarningOnly(true);
      count++;
    });
  }
  return count;
}

function unprotectAllFormulaColumns() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var removedCount = removeExistingProtectionsInternal_(ss);
  logAuditEvent_("FORMULA_UNLOCK", "ALL_TABS", "UNLOCK-" + removedCount, "Removed " + removedCount + " protections");
  SpreadsheetApp.getUi().alert("🔓 अनलॉक पूर्ण: कुल " + removedCount + " प्रोटेक्शन हटा दिए गए हैं।");
}

function removeExistingProtectionsInternal_(ss) {
  var removed = 0;
  ss.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function(p) {
    if (p.canEdit()) { p.remove(); removed++; }
  });
  ss.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function(p) {
    if (p.canEdit()) { p.remove(); removed++; }
  });
  return removed;
}

function upgradeWebsiteCatalogForEcommerce() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var webSheet = ss.getSheetByName("Website_Catalog");
  var imSheet = ss.getSheetByName("Item_Master");
  if (!webSheet || !imSheet) {
    SpreadsheetApp.getUi().alert("⚠️ Website_Catalog या Item_Master टैब नहीं मिला।");
    return;
  }
  removeExistingProtectionsInternal_(ss);
  if (webSheet.getMaxColumns() < 26) {
    webSheet.insertColumnsAfter(webSheet.getMaxColumns(), 26 - webSheet.getMaxColumns());
  }
  webSheet.getRange(1, 23, 1, 4).setValues([["Weight_Grams", "Shipping_Weight_Grams", "Warranty_Trust_Badge", "Dispatch_Estimate"]]);
  var maxWebRow = Math.max(webSheet.getLastRow(), 2);
  var maxImRow = Math.max(imSheet.getLastRow(), 2);
  var skuToImRow = {};
  var imSkus = imSheet.getRange(2, 1, maxImRow - 1, 1).getDisplayValues();
  for (var i = 0; i < imSkus.length; i++) {
    var k = String(imSkus[i][0] || "").trim().toUpperCase();
    if (k) skuToImRow[k] = i + 2;
  }
  var webSkus = webSheet.getRange(2, 1, maxWebRow - 1, 1).getDisplayValues();
  for (var r = 0; r < webSkus.length; r++) {
    var wSku = String(webSkus[r][0] || "").trim().toUpperCase();
    var targetWebRow = r + 2;
    var imRow = skuToImRow[wSku] || targetWebRow;
    if (!wSku) continue;
    webSheet.getRange(targetWebRow, 23, 1, 4).setFormulas([[
      "=Item_Master!AF" + imRow,
      "=Item_Master!AH" + imRow,
      '=IF(Item_Master!Q' + imRow + '="Service","अमानगंज कार्यशाला में 440Hz सुर जाँच","6 माह कारीगरी व सुर वारंटी • हस्तनिर्मित")',
      '=IF(Item_Master!Q' + imRow + '="Service","कार्यशाला में समय लेकर आएं",IF(Item_Master!R' + imRow + '>0,"24–48 घंटे में डिस्पैच (स्टॉक उपलब्ध)","5–7 कार्यदिवस (ऑर्डर पर ताज़ा निर्माण)"))'
    ]]);
  }
  applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("WEBSITE_CATALOG_UPGRADED", "Website_Catalog", "COLS_W_TO_Z", "Added Weight, Shipping_Weight, Warranty_Trust_Badge & Dispatch_Estimate");
  SpreadsheetApp.getUi().alert("✅ Website_Catalog में ई-कॉमर्स के 4 नए कॉलम (W:Z) जुड़ गए हैं!");
}

function syncHdfcBankReconciliation() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var bankSheet = ss.getSheetByName("HDFC_Bank_Statement");
  var summarySheet = ss.getSheetByName("HDFC_Statement_Summary");
  var plSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
  if (!bankSheet || !summarySheet || !plSheet) {
    SpreadsheetApp.getUi().alert("⚠️ आवश्यक टैब्स (HDFC_Bank_Statement / HDFC_Statement_Summary / Profit_Loss_Cash_Flow) नहीं मिले।");
    return;
  }
  ensureStatementSyncFormulas_(ss);
  SpreadsheetApp.flush();
  var liveBal = Number(bankSheet.getRange("E5").getValue()) || 0;
  var calcBal = Number(bankSheet.getRange("D5").getValue()) || 0;
  var variance = Math.round((liveBal - calcBal) * 100) / 100;
  var summaryStatus = summarySheet ? String(summarySheet.getRange("B17").getValue() || "") : "";
  var plNovBal = Number(plSheet.getRange("J9").getValue()) || 0;
  logAuditEvent_("HDFC_STATEMENT_SYNC", "HDFC_Statement_Summary", "SYNC-HDFC", "Live: ₹" + liveBal + " | Calc: ₹" + calcBal + " | Var: ₹" + variance + " | PL_Nov: ₹" + plNovBal);
  SpreadsheetApp.getUi().alert("🔄 HDFC स्टेटमेंट व कैश-फ़्लो सिंक पूर्ण!\n\n• लाइव बैंक बैलेंस (HDFC_Bank_Statement E5): ₹" + liveBal.toLocaleString("en-IN") + "\n• गणना किया गया बैलेंस (D5): ₹" + calcBal.toLocaleString("en-IN") + "\n• मिलान अंतर (Variance): ₹" + variance.toLocaleString("en-IN") + "\n• सारांश स्थिति (HDFC_Statement_Summary B17): " + (summaryStatus || "VERIFIED & BALANCED") + "\n• P&L कैश फ़्लो नवंबर बैंक (J9): ₹" + plNovBal.toLocaleString("en-IN"));
}

function checkProtectionStatus() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sProt = ss.getProtections(SpreadsheetApp.ProtectionType.SHEET).length;
  var rProt = ss.getProtections(SpreadsheetApp.ProtectionType.RANGE).length;
  var requiredTabs = [
    "Dashboard", "Item_Master", "Website_Catalog", "Sales_Register", "Audit_Logs",
    "Purchase_Register", "Expenses_Register", "Inventory", "Production_Register",
    "Customer_CRM", "Supplier_Register", "Orders_Payments",
    "Profit_Loss_Cash_Flow", "Zoho_Import", "HDFC_Bank_Statement", "HDFC_Statement_Summary",
    "Cash_Bank_Liquidity", "Owner_Settlement_Summary", "Workshop_Repair_Register"
  ];
  var missing = [];
  requiredTabs.forEach(function(t) { if (!ss.getSheetByName(t)) missing.push(t); });
  var hasFormTrigger = false, hasBackupTrigger = false, hasGateTrigger = false;
  try {
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === "onFormSubmit") hasFormTrigger = true;
      if (triggers[i].getHandlerFunction() === "createDailyBackup") hasBackupTrigger = true;
      if (triggers[i].getHandlerFunction() === "enforceWorkflowGates") hasGateTrigger = true;
    }
  } catch (e) {}
  var secrets = getRuntimeSecrets_();
  var secretSummary = [
    secrets.ZOHO_ORG_ID ? "ZOHO_ORG_ID: OK" : "ZOHO_ORG_ID: MISSING",
    secrets.ZOHO_CLIENT_ID ? "CLIENT_ID: OK" : "CLIENT_ID: MISSING",
    secrets.ZOHO_CLIENT_SECRET ? "CLIENT_SECRET: OK" : "CLIENT_SECRET: MISSING",
    secrets.ZOHO_REFRESH_TOKEN ? "REFRESH_TOKEN: OK" : "REFRESH_TOKEN: MISSING",
    secrets.DELHIVERY_API_TOKEN ? "DELHIVERY_TOKEN: OK" : "DELHIVERY_TOKEN: MISSING"
  ].join(" | ");
  SpreadsheetApp.getUi().alert(
    "🛡️ विश्वकर्मा म्यूज़िकल्स - सिस्टम एवं सुरक्षा स्टेटस (v9.16 V3):\n\n" +
    "• मुख्य V3 टैब्स जांच: " + (missing.length === 0 ? "✅ सभी 19 मुख्य/V3 टैब्स उपलब्ध हैं" : "⚠️ अनुपस्थित: " + missing.join(", ")) + "\n" +
    "• भुगतान सुरक्षा नियम: ✅ PAYMENT_REVIEW सक्रिय (HDFC/UPI VERIFIED होने तक होल्ड)\n" +
    "• ScriptProperties जाँच: " + secretSummary + "\n" +
    "• लॉक किए गए पूर्ण टैब्स (Sheet Locks): " + sProt + "\n" +
    "• लॉक की गई फॉर्मूला रेंज (Range Locks): " + rProt + "\n" +
    "• ऑनलाइन ऑर्डर ट्रिगर (onFormSubmit): " + (hasFormTrigger ? "✅ सक्रिय" : "⚠️ निष्क्रिय") + "\n" +
    "• वर्कफ़्लो लॉक ट्रिगर (enforceWorkflowGates): " + (hasGateTrigger ? "✅ सक्रिय" : "⚠️ निष्क्रिय") + "\n" +
    "• डेली रात 11 बजे बैकअप ट्रिगर (createDailyBackup): " + (hasBackupTrigger ? "✅ सक्रिय" : "⚠️ निष्क्रिय") + "\n" +
    "• आधिकारिक ईमेल: " + CONFIG.OWNER_EMAIL
  );
}

function enableOrderFormTrigger() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "onFormSubmit") ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("onFormSubmit").forSpreadsheet(ss).onFormSubmit().create();
  logAuditEvent_("TRIGGER_REPAIR", "Orders_Payments", "onFormSubmit", "Refreshed installable onFormSubmit trigger cleanly");
  SpreadsheetApp.getUi().alert("✅ सफलता: 'onFormSubmit' ऑनलाइन ऑर्डर ऑटो-ट्रिगर स्वच्छ रूप से सक्रिय कर दिया गया है!");
}

function enableWorkflowGateTrigger() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "enforceWorkflowGates") ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("enforceWorkflowGates").forSpreadsheet(ss).onEdit().create();
  logAuditEvent_("TRIGGER_REPAIR", "Orders_Payments", "enforceWorkflowGates", "Activated installable onEdit trigger for workflow gates");
  SpreadsheetApp.getUi().alert("✅ सफलता: 'enforceWorkflowGates' वर्कफ़्लो लॉक ट्रिगर सक्रिय कर दिया गया है!");
}

function showGstAndAccountingSummary() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sSheet = ss.getSheetByName("Sales_Register");
  var pSheet = ss.getSheetByName("Purchase_Register");
  var eSheet = ss.getSheetByName("Expenses_Register");
  var iSheet = ss.getSheetByName("Inventory");
  var cfSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");

  var totalSales = 0, taxableSales = 0, exemptSales = 0, outTotalGst = 0, totalReceivables = 0;
  if (sSheet && sSheet.getLastRow() >= 2) {
    sSheet.getRange(2, 1, sSheet.getLastRow() - 1, 22).getValues().forEach(function(r) {
      if (!r[0] && !r[6]) return;
      var taxVal = Number(r[12]) || 0;
      var gstRate = Number(String(r[14]).replace(/[^\d.]/g, "")) || 0;
      var gstTot = Number(r[18]) || 0;
      totalSales += Number(r[19]) || 0;
      if (gstRate > 0 || gstTot > 0) taxableSales += taxVal; else exemptSales += taxVal;
      outTotalGst += gstTot;
      totalReceivables += Number(r[21]) || 0;
    });
  }

  var totalPurchases = 0, inPurchaseGst = 0, totalPayables = 0;
  if (pSheet && pSheet.getLastRow() >= 2) {
    pSheet.getRange(2, 1, pSheet.getLastRow() - 1, 15).getValues().forEach(function(r) {
      if (!r[0] && !r[3]) return;
      inPurchaseGst += Number(r[10]) || 0;
      totalPurchases += Number(r[12]) || 0;
      totalPayables += Number(r[14]) || 0;
    });
  }

  var totalExpenses = 0, inExpenseGst = 0;
  if (eSheet && eSheet.getLastRow() >= 2) {
    eSheet.getRange(2, 1, eSheet.getLastRow() - 1, 8).getValues().forEach(function(r) {
      if (!r[0] && !r[5]) return;
      inExpenseGst += Number(r[6]) || 0;
      totalExpenses += Number(r[7]) || 0;
    });
  }

  var stockValuation = 0;
  if (iSheet && iSheet.getLastRow() >= 2) {
    iSheet.getRange(2, 1, iSheet.getLastRow() - 1, 14).getValues().forEach(function(r) {
      if (r[0]) stockValuation += Number(r[13]) || 0;
    });
  }

  var cashInHand = 0, hdfcBank = 0;
  if (cfSheet && cfSheet.getLastRow() >= 2) {
    var cfData = cfSheet.getRange(2, 1, cfSheet.getLastRow() - 1, 10).getValues();
    for (var i = cfData.length - 1; i >= 0; i--) {
      if (String(cfData[i][0]).indexOf("Total") === -1 && (Number(cfData[i][8]) > 0 || Number(cfData[i][9]) > 0)) {
        cashInHand = Number(cfData[i][8]) || 0;
        hdfcBank = Number(cfData[i][9]) || 0;
        break;
      }
    }
  }

  var totalInputGst = inPurchaseGst + inExpenseGst;
  var taxableRatio = (taxableSales + exemptSales) > 0 ? (taxableSales / (taxableSales + exemptSales)) : 0;
  var estEligibleItc = Math.round(totalInputGst * taxableRatio);
  var netGstPayable = Math.max(0, outTotalGst - estEligibleItc);

  SpreadsheetApp.getUi().alert(
    "📊 विश्वकर्मा म्यूज़िकल्स - लाइव GST एवं वित्तीय सारांश (v9.16 V3)\n" +
    "============================================\n" +
    "1️⃣ जीएसटी एवं आईटीसी स्थिति (GST & Rule 42 ITC Engine):\n" +
    "• कर-मुक्त बिक्री (0% Exempt Sales): ₹" + exemptSales.toLocaleString("en-IN") + "\n" +
    "• कर-योग्य बिक्री (18% Taxable Sales): ₹" + taxableSales.toLocaleString("en-IN") + "\n" +
    "• कुल Output GST: ₹" + outTotalGst.toLocaleString("en-IN") + "\n" +
    "• कुल Input GST: ₹" + totalInputGst.toLocaleString("en-IN") + "\n" +
    "• अनुमानित पात्र ITC: ₹" + estEligibleItc.toLocaleString("en-IN") + "\n" +
    "• शुद्ध देय जीएसटी (Net GST Payable): ₹" + netGstPayable.toLocaleString("en-IN") + "\n\n" +
    "2️⃣ लेखांकन स्थिति (Accounting Snapshot):\n" +
    "• कुल बिक्री (Gross Sales): ₹" + totalSales.toLocaleString("en-IN") + "\n" +
    "• कुल खरीद (Total Purchases): ₹" + totalPurchases.toLocaleString("en-IN") + "\n" +
    "• कुल कार्यशाला खर्च: ₹" + totalExpenses.toLocaleString("en-IN") + "\n" +
    "• वर्तमान स्टॉक मूल्यांकन: ₹" + stockValuation.toLocaleString("en-IN") + "\n" +
    "• ग्राहकों से लेनदारी: ₹" + totalReceivables.toLocaleString("en-IN") + "\n" +
    "• सप्लायरों को देनदारी: ₹" + totalPayables.toLocaleString("en-IN") + "\n" +
    "• तिजोरी नकद: ₹" + cashInHand.toLocaleString("en-IN") + " | HDFC बैंक: ₹" + hdfcBank.toLocaleString("en-IN")
  );
}

function getOrCreateStrictBackupFolder_(ss) {
  var folderName = CONFIG.BACKUP_FOLDER_NAME || "01_Workbook_Backups";
  var file = DriveApp.getFileById(ss.getId());
  var parents = file.getParents();
  var masterFolder = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();

  var subFolders = masterFolder.getFoldersByName(folderName);
  var backupFolder = subFolders.hasNext() ? subFolders.next() : masterFolder.createFolder(folderName);

  var mFiles = masterFolder.getFiles();
  while (mFiles.hasNext()) {
    var mf = mFiles.next();
    if (mf.getId() !== file.getId() && /backup|snapshot|copy of/i.test(String(mf.getName() || ""))) {
      mf.moveTo(backupFolder);
    }
  }
  return backupFolder;
}

function exportCleanMigrationSnapshot() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var dateStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd_HHmm");
  var exportName = "Vishwakarma_Musicals_ERP_Backup_" + dateStr;
  var file = DriveApp.getFileById(ss.getId());
  var backupFolder = getOrCreateStrictBackupFolder_(ss);

  var copyFile = file.makeCopy(exportName, backupFolder);
  var copySs = SpreadsheetApp.openById(copyFile.getId());
  copySs.getSheets().forEach(function(sheet) {
    var range = sheet.getDataRange();
    if (range.getNumRows() > 0 && range.getNumColumns() > 0) {
      range.copyTo(range, { contentsOnly: true });
    }
  });

  var formBackupName = "OrderForm_Backup_" + dateStr;
  try {
    var formUrl = ss.getFormUrl();
    if (formUrl) {
      var formObj = FormApp.openByUrl(formUrl);
      var formFile = DriveApp.getFileById(formObj.getId());
      formFile.makeCopy(formBackupName, backupFolder);
    }
  } catch (formErr) {
    Logger.log("Order form backup note: " + formErr.toString());
  }

  getOrCreateStrictBackupFolder_(ss);
  logAuditEvent_("MIGRATION_EXPORT", "01_Workbook_Backups", exportName, "Saved snapshot inside 01_Workbook_Backups");
  SpreadsheetApp.getUi().alert("🚀 क्लीन बैकअप तैयार है!\n\nस्थान: 01_Workbook_Backups\nफ़ाइल: " + exportName);
}

function resetSampleTransactionsWithConfirmation() {
  var ui = SpreadsheetApp.getUi();
  var resp = ui.alert(
    "🧹 संपूर्ण सैंपल डेटा रीसेट पुष्टि",
    "क्या आप सभी दैनिक रजिस्टरों से सैंपल रिकॉर्ड्स साफ करके Row 2 के सभी ऑटोमैटिक फॉर्मूले सुरक्षित रखना चाहते हैं?",
    ui.ButtonSet.YES_NO
  );
  if (resp !== ui.Button.YES) return;

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  removeExistingProtectionsInternal_(ss);
  ensureMinimumRowsAndFormulas_(ss);

  var regConfigs = [
    { name: "Sales_Register", clearCols: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 21, 24, 25, 27] },
    { name: "Purchase_Register", clearCols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 17, 18, 19] },
    { name: "Expenses_Register", clearCols: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11] },
    { name: "Production_Register", clearCols: [1, 2, 3, 5, 6, 7, 9, 10, 11, 13] },
    { name: "Customer_CRM", clearCols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
    { name: "Orders_Payments", clearCols: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 19, 20, 21, 22, 23, 24, 25, 26, 27] }
  ];

  regConfigs.forEach(function(cfg) {
    var sh = ss.getSheetByName(cfg.name);
    if (!sh) return;
    var maxR = Math.max(sh.getLastRow(), 5);
    cfg.clearCols.forEach(function(colIdx) {
      if (colIdx <= sh.getMaxColumns()) sh.getRange(2, colIdx, maxR - 1, 1).clearContent();
    });
    applyRow2Formulas_(sh, 2);
  });

  var cfSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
  if (cfSheet) cfSheet.getRange("K2:K13").clearContent();

  var lockCount = applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("FULL_GO_LIVE_RESET", "ALL_REGISTERS", "CLEAN_AND_HEALED", "Cleared sample records and locked " + lockCount + " ranges");
  ui.alert("✅ 100% सैंपल क्लीनअप एवं फॉर्मूला रिस्टोर पूर्ण! (" + lockCount + " रेंज लॉक)");
}

function createDailyBackup() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var tz = Session.getScriptTimeZone() || "Asia/Kolkata";
    var dateStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
    var backupName = "Vishwakarma_Musicals_AutoBackup_" + dateStr;
    var file = DriveApp.getFileById(ss.getId());
    var backupFolder = getOrCreateStrictBackupFolder_(ss);

    var copyFile = file.makeCopy(backupName, backupFolder);
    var copySs = SpreadsheetApp.openById(copyFile.getId());
    copySs.getSheets().forEach(function(sheet) {
      var range = sheet.getDataRange();
      if (range.getNumRows() > 0 && range.getNumColumns() > 0) {
        range.copyTo(range, { contentsOnly: true });
      }
    });

    var formBackupName = "OrderForm_AutoBackup_" + dateStr;
    try {
      var formUrl = ss.getFormUrl();
      if (formUrl) {
        var formObj = FormApp.openByUrl(formUrl);
        var formFile = DriveApp.getFileById(formObj.getId());
        formFile.makeCopy(formBackupName, backupFolder);
      }
    } catch (formErr) {
      Logger.log("Daily form backup note: " + formErr.toString());
    }

    getOrCreateStrictBackupFolder_(ss);
    logAuditEvent_("DAILY_BACKUP_CREATED", CONFIG.BACKUP_FOLDER_NAME, backupName, "Saved inside 01_Workbook_Backups");
  } catch (err) {
    Logger.log("Daily backup error: " + err.toString());
    try { logAuditEvent_("DAILY_BACKUP_ERROR", CONFIG.BACKUP_FOLDER_NAME, "BACKUP_ERR", err.toString()); } catch (e2) {}
  }
}

function setupDailyBackupTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "createDailyBackup") ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("createDailyBackup").timeBased().everyDays(1).atHour(23).create();
  logAuditEvent_("BACKUP_TRIGGER_SET", "SYSTEM", "DAILY_23_IST", "Daily backup at 23:00 IST");
  SpreadsheetApp.getUi().alert("✅ डेली ऑटोमैटिक बैकअप ट्रिगर सफलतापूर्वक सेट हो गया है!\n\nहर दिन रात 11 बजे बैकअप '01_Workbook_Backups' सब-फ़ोल्डर में सुरक्षित होगा।");
}

function onFormSubmit(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var orderSheet = ss.getSheetByName("Orders_Payments");
    var itemSheet = ss.getSheetByName("Item_Master");
    if (!orderSheet || !itemSheet) return;

    var lastRow = (e && e.range) ? e.range.getRow() : Math.max(orderSheet.getLastRow(), 2);
    applyRow2Formulas_(orderSheet, lastRow);

    var colOrderId = resolveHeaderColIndex_(orderSheet, ["Order ID"], 14);
    var colTotal = resolveHeaderColIndex_(orderSheet, ["Total Amount"], 15);
    var colAdvance = resolveHeaderColIndex_(orderSheet, ["Advance Paid"], 16);
    var colPayStat = resolveHeaderColIndex_(orderSheet, ["Payment Status"], 18);
    var colFulfill = resolveHeaderColIndex_(orderSheet, ["Fulfillment Status"], 19);
    var colReturn = resolveHeaderColIndex_(orderSheet, ["Return Status"], 20);
    var colRefund = resolveHeaderColIndex_(orderSheet, ["Refund Amount"], 23);

    var rowData = orderSheet.getRange(lastRow, 1, 1, 13).getValues()[0];
    var customerName = preventFormulaInjection_(String(rowData[1] || "").trim());
    var mobile = String(rowData[2] || "").trim();
    var address = preventFormulaInjection_(String(rowData[3] || "").trim());
    var deliveryPin = String(rowData[4] || "").trim();
    var skuFromCol = String(rowData[5] || "").trim();
    var selectedItem = preventFormulaInjection_(String(rowData[6] || skuFromCol || "").trim());
    var qtyVal = Number(rowData[7] || 1) || 1;
    var qtyDetails = preventFormulaInjection_(String(rowData[8] || qtyVal).trim());
    var paymentMode = String(rowData[9] || "").trim();
    var notes = preventFormulaInjection_(String(rowData[10] || "").trim());
    var customerCat = String(rowData[11] || "").trim();

    var yearStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy");
    var randNum = Math.floor(1000 + Math.random() * 9000);
    var orderId = "ORD-" + yearStr + "-" + randNum;

    var itemInfo = getProductPriceAndWeight(itemSheet, skuFromCol || selectedItem, qtyVal, (e && Array.isArray(e.items)) ? e.items : null);
    var taxablePrice = itemInfo.taxablePrice;
    var gstAmount = itemInfo.gstAmount;
    var basePrice = itemInfo.finalPrice;
    var weightGrams = itemInfo.weight;
    var hsnSummary = itemInfo.hsnList.join(", ");
    var itemSummary = itemInfo.lineItems.map(function(li) { return li.name + " x " + li.quantity; }).join(", ");
    var skuSummary = itemInfo.lineItems.map(function(li) { return li.sku; }).join(", ");
    var totalQty = itemInfo.lineItems.reduce(function(sum, li) { return sum + li.quantity; }, 0);
    if (itemInfo.lineItems.length > 0) {
      orderSheet.getRange(lastRow, 6, 1, 4).setValues([[skuSummary, itemSummary, totalQty, itemInfo.lineItems.map(function(li) { return li.name + " x " + li.quantity; }).join(" | ")]]);
      skuFromCol = skuSummary;
      selectedItem = itemSummary;
    }

    if (!skuFromCol && itemInfo.firstSku) orderSheet.getRange(lastRow, 6).setValue(itemInfo.firstSku);
    var courierCharge = getDelhiveryRate(CONFIG.PICKUP_PINCODE, deliveryPin, weightGrams);
    var totalAmount = basePrice + courierCharge;

    var existingPayStatus = String(orderSheet.getRange(lastRow, colPayStat).getValue() || "").trim();
    var hdfcUpiConfirmed = (e && e.hdfcUpiVerified === true) || (existingPayStatus.toUpperCase() === "VERIFIED");
    var payState = resolvePaymentVerificationState_(existingPayStatus, hdfcUpiConfirmed);

    orderSheet.getRange(lastRow, colOrderId).setValue(orderId);
    orderSheet.getRange(lastRow, colTotal).setValue(totalAmount);
    orderSheet.getRange(lastRow, colAdvance).setValue(payState.isVerified ? totalAmount : 0);
    orderSheet.getRange(lastRow, colPayStat).setValue(payState.orderPaymentStatus);
    orderSheet.getRange(lastRow, colFulfill).setValue(payState.fulfillmentStatus);
    orderSheet.getRange(lastRow, colReturn).setValue("None");
    orderSheet.getRange(lastRow, colRefund).setValue(0);

    var zohoStatus = createZohoEstimate(customerName, selectedItem, itemInfo, courierCharge, orderId, payState.isVerified);
    logAuditEvent_("ONLINE_ORDER", "Orders_Payments", orderId, customerName + " | ₹" + totalAmount + " | State: " + payState.orderPaymentStatus);

    var subject = "[" + payState.orderPaymentStatus + "] नया ऑनलाइन ऑर्डर [" + orderId + "] - " + customerName;
    var body = "नमस्ते तुलसी दास जी,\n\n" +
      "विश्वकर्मा म्यूज़िकल्स पर एक नया ऑनलाइन ऑर्डर दर्ज हुआ है:\n\n" +
      "ऑर्डर आईडी (Order ID): " + orderId + "\n" +
      "भुगतान / कार्य स्थिति: " + payState.orderPaymentStatus + "\n" +
      "ग्राहक का नाम: " + customerName + " (" + customerCat + ")\n" +
      "मोबाइल नंबर: " + mobile + "\n" +
      "डिलीवरी पता: " + address + " (पिनकोड: " + deliveryPin + ")\n" +
      "चुना गया वाद्ययंत्र: " + selectedItem + "\n" +
      "HSN / SAC कोड: " + (hsnSummary || "लागू अनुसार") + "\n" +
      "मात्रा विवरण: " + qtyDetails + "\n" +
      "भुगतान विकल्प: " + paymentMode + "\n" +
      "विशेष निर्देश: " + (notes ? notes : "कोई नहीं") + "\n\n" +
      "--- राशि एवं कर विवरण ---\n" +
      "कर-पूर्व मूल्य (Taxable Value): ₹" + taxablePrice + "\n" +
      "जीएसटी राशि (GST Amount): ₹" + gstAmount + "\n" +
      "वाद्ययंत्र कुल मूल्य (GST सहित): ₹" + basePrice + "\n" +
      "कुल अनुमानित वज़न: " + weightGrams + " ग्राम\n" +
      "Delhivery कूरियर भाड़ा: ₹" + courierCharge + "\n" +
      "कुल देय योग (Grand Total): ₹" + totalAmount + "\n" +
      "Zoho कोटेशन स्थिति: " + zohoStatus + "\n\n" +
      "जब तक HDFC बैंक खाते/UPI में भुगतान प्राप्त होने की पुष्टि न हो, ऑर्डर PAYMENT_REVIEW में ही रहेगा।";

    MailApp.sendEmail(CONFIG.OWNER_EMAIL, subject, body);
  } catch (err) {
    Logger.log("Order automation error: " + err.toString());
  }
}

function getProductPriceAndWeight(itemSheet, selectedText, qtyMultiplier, itemsInput) {
  var legacyQty = Math.max(1, Math.min(CONFIG.MAX_ORDER_QTY_PER_SKU || 25, Number(qtyMultiplier || 1) || 1));
  var quantityBySku = {};
  if (Array.isArray(itemsInput) && itemsInput.length > 0) {
    itemsInput.forEach(function(item) {
      var itemSku = String(item && item.sku || "").trim().toUpperCase();
      var itemQty = Math.max(1, Math.min(CONFIG.MAX_ORDER_QTY_PER_SKU || 25, Number(item && item.qty || 1) || 1));
      if (itemSku) quantityBySku[itemSku] = (quantityBySku[itemSku] || 0) + itemQty;
    });
  }
  var hasExplicitItems = Object.keys(quantityBySku).length > 0;
  var data = itemSheet.getDataRange().getDisplayValues();
  var totalTaxable = 0, totalGst = 0, totalFinalPrice = 0, totalWeight = 0;
  var matchedHsns = [], lineItems = [], firstSku = "";
  var textUpper = String(selectedText || "").toUpperCase();

  for (var i = 1; i < data.length; i++) {
    var sku = String(data[i][0] || "").trim().toUpperCase();
    var qty = hasExplicitItems ? Number(quantityBySku[sku] || 0) : (sku && textUpper.indexOf(sku) !== -1 ? legacyQty : 0);
    if (!sku || qty <= 0) continue;
    if (!firstSku) firstSku = sku;
    var itemName = sanitizeBrandText_(String(data[i][1] || "").trim());
    var hsnCode = String(data[i][4] || "").trim();
    var taxableUnit = Number(String(data[i][10] || "0").replace(/[^\d.]/g, "")) || 0;
    var gstRateStr = String(data[i][11] || "0%").trim();
    var gstUnit = Number(String(data[i][12] || "0").replace(/[^\d.]/g, "")) || 0;
    var finalUnit = Number(String(data[i][13] || "0").replace(/[^\d.]/g, "")) || 0;
    var taxablePrice = taxableUnit * qty;
    var gstAmt = gstUnit * qty;
    var finalPrice = finalUnit * qty;
    var colAhWeight = data[i].length >= 34 ? Number(String(data[i][33] || "0").replace(/[^\d.]/g, "")) : 0;
    var colAfWeight = data[i].length >= 32 ? Number(String(data[i][31] || "0").replace(/[^\d.]/g, "")) : 0;
    var itemWeight = colAhWeight > 0 ? colAhWeight : (colAfWeight > 0 ? colAfWeight : 1000);
    totalTaxable += taxablePrice;
    totalGst += gstAmt;
    totalFinalPrice += finalPrice;
    totalWeight += (itemWeight * qty);
    if (hsnCode && matchedHsns.indexOf(hsnCode) === -1) matchedHsns.push(hsnCode);
    lineItems.push({ sku: sku, name: itemName, hsn_or_sac: hsnCode, rate: taxableUnit, gst_rate: gstRateStr, final_price: finalPrice, quantity: qty });
  }
  return { firstSku: firstSku, taxablePrice: totalTaxable, gstAmount: totalGst, finalPrice: totalFinalPrice, weight: totalWeight > 0 ? totalWeight : 5000, hsnList: matchedHsns, lineItems: lineItems };
}

function findFirstEmptyRow_(sheet, col1, col2) {
  if (sheet.getMaxRows() < 20) sheet.insertRowsAfter(sheet.getMaxRows(), 50);
  var maxR = Math.max(sheet.getLastRow(), 2);
  if (sheet.getMaxRows() < maxR + 2) sheet.insertRowsAfter(sheet.getMaxRows(), 20);
  var vals1 = sheet.getRange(2, col1, maxR, 1).getDisplayValues();
  var vals2 = sheet.getRange(2, col2, maxR, 1).getDisplayValues();
  for (var i = 0; i < vals1.length; i++) {
    if (String(vals1[i][0]).trim() === "" && String(vals2[i][0]).trim() === "") return i + 2;
  }
  return maxR + 1;
}

function getNextSerialSeqForPrefix_(serialSheet, prefixWithYymm) {
  var maxSeq = 0;
  if (!serialSheet || serialSheet.getLastRow() < 2) return 1;
  var vals = serialSheet.getRange(2, 1, serialSheet.getLastRow() - 1, 1).getDisplayValues();
  var targetPrefix = String(prefixWithYymm || "").trim().toUpperCase() + "-";
  for (var i = 0; i < vals.length; i++) {
    var s = String(vals[i][0] || "").trim().toUpperCase();
    if (s.indexOf(targetPrefix) === 0) {
      var parts = s.split("-");
      var lastPart = parts.length > 0 ? Number(parts[parts.length - 1]) : 0;
      if (!isNaN(lastPart) && lastPart > maxSeq) maxSeq = lastPart;
    }
  }
  return maxSeq + 1;
}

function appendGeneratedSerials_(ss, sku, itemName, sellerInput, supplierInput, countToCreate, sourceType, notesText, woodBatchNotes) {
  var qty = Math.floor(Number(countToCreate) || 0);
  if (qty <= 0) return [];
  var serialSheet = ensureSerialNoMasterSheet_(ss);
  var cleanSku = String(sku || "").trim().toUpperCase();
  var sellerCode = resolveSellerCode_(sellerInput || CONFIG.DEFAULT_SELLER);
  var supCode = normalizeSupplierTag_(supplierInput || getLatestSupplierRefForSku_(ss, cleanSku), "");
  var now = new Date();
  var yymm = Utilities.formatDate(now, "Asia/Kolkata", "yyMM");
  var dateStr = Utilities.formatDate(now, "Asia/Kolkata", "yyyy-MM-dd");
  var prefix = cleanSku + "-" + sellerCode + "-" + supCode + "-" + yymm;
  var nextSeq = getNextSerialSeqForPrefix_(serialSheet, prefix);
  var createdList = [], rowsToAppend = [];
  for (var i = 0; i < qty; i++) {
    var seqNum = nextSeq + i;
    var seqStr = seqNum < 1000 ? ("000" + seqNum).slice(-3) : String(seqNum);
    var serialNo = prefix + "-" + seqStr;
    createdList.push(serialNo);
    rowsToAppend.push([
      serialNo, cleanSku, sanitizeBrandText_(itemName || cleanSku),
      sanitizeBrandText_(sourceType || (supCode === "INH" ? "In-House" : "Supplier")),
      sanitizeBrandText_(woodBatchNotes || (sellerCode + "/" + supCode)), sellerCode,
      dateStr, "Available", "", "", "", "Pending",
      sanitizeBrandText_(notesText || "स्टॉक मिलान के बाद स्वतः जनरेट")
    ]);
  }
  if (rowsToAppend.length > 0) {
    var startRow = findFirstEmptyRow_(serialSheet, 1, 2);
    if (serialSheet.getMaxRows() < startRow + rowsToAppend.length + 5) {
      serialSheet.insertRowsAfter(serialSheet.getMaxRows(), rowsToAppend.length + 20);
    }
    serialSheet.getRange(startRow, 1, rowsToAppend.length, 13).setValues(rowsToAppend);
  }
  return createdList;
}

function markSerialSoldOrDispatched_(ss, serialNo, customerOrOrderRef, dispatchDateStr, warrantyTillStr) {
  var cleanSer = String(serialNo || "").trim().toUpperCase();
  if (!cleanSer) return;
  var serialSheet = ensureSerialNoMasterSheet_(ss);
  if (serialSheet.getLastRow() < 2) return;
  var vals = serialSheet.getRange(2, 1, serialSheet.getLastRow() - 1, 11).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0] || "").trim().toUpperCase() === cleanSer) {
      var r = i + 2;
      serialSheet.getRange(r, 8).setValue("Sold / Dispatched");
      if (customerOrOrderRef) serialSheet.getRange(r, 9).setValue(sanitizeBrandText_(customerOrOrderRef));
      if (dispatchDateStr) serialSheet.getRange(r, 10).setValue(dispatchDateStr);
      if (warrantyTillStr) serialSheet.getRange(r, 11).setValue(warrantyTillStr);
      break;
    }
  }
}

function openDataEntrySidebar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var itemSheet = ss.getSheetByName("Item_Master");
  var invSheet = ss.getSheetByName("Inventory");
  var supSheet = ss.getSheetByName("Supplier_Register");
  var ordSheet = ss.getSheetByName("Orders_Payments");
  var crmSheet = ss.getSheetByName("Customer_CRM");
  var saleSheet = ss.getSheetByName("Sales_Register");
  var repSheet = ss.getSheetByName("Workshop_Repair_Register");
  var serSheet = ss.getSheetByName("Serial_No_Master");

  var serialCountBySku = {};
  if (serSheet && serSheet.getLastRow() >= 2) {
    serSheet.getRange(2, 1, serSheet.getLastRow() - 1, 8).getDisplayValues().forEach(function(sr) {
      var sNo = String(sr[0] || "").trim();
      var sSku = String(sr[1] || "").trim().toUpperCase();
      var sSt = String(sr[7] || "Available").trim();
      if (sNo && sSku && sSt.toLowerCase().indexOf("sold") === -1 && sSt.toLowerCase().indexOf("void") === -1) {
        serialCountBySku[sSku] = (serialCountBySku[sSku] || 0) + 1;
      }
    });
  }

  var invSerialMap = {}, invItems = [], lowStockItems = [];
  if (invSheet && invSheet.getLastRow() >= 2) {
    invSheet.getRange(2, 1, invSheet.getLastRow() - 1, Math.min(invSheet.getLastColumn(), 20)).getDisplayValues().forEach(function(r) {
      var sku = String(r[0]).trim();
      var name = sanitizeBrandText_(String(r[1]).trim());
      var cat = String(r[2]).trim();
      var unit = String(r[3]).trim();
      var openingVal = String(r[4] || "0").trim();
      var minLvl = Number(String(r[10] || "1").replace(/[^\d.-]/g, "")) || 1;
      var closing = String(r[11]).trim();
      var closingNum = Number(String(closing || "0").replace(/[^\d.-]/g, "")) || 0;
      var unitVal = String(r[12] || "0").trim();
      var alert = String(r[14]).trim();
      var trackType = r.length >= 16 ? String(r[15] || "").trim() : "";
      var activeSerials = r.length >= 17 ? String(r[16] || "").trim() : "";
      var hiddenMark = r.length >= 18 ? sanitizeBrandText_(String(r[17] || "").trim()) : "";
      var ownerTag = r.length >= 19 ? resolveSellerCode_(r[18]) : CONFIG.DEFAULT_SELLER;
      var supTag = getLatestSupplierRefForSku_(ss, sku);
      var serCnt = serialCountBySku[sku.toUpperCase()] || 0;
      if (sku && name) {
        var itemObj = {
          sku: sku, name: name, label: sku + " | " + name + " [स्टॉक: " + closingNum + " | सीरियल: " + serCnt + "]",
          cat: cat, unit: unit, opening: openingVal, minLevel: minLvl, closing: closing, closingNum: closingNum,
          unitVal: unitVal, alert: alert, trackType: trackType, activeSerials: activeSerials,
          hiddenMark: hiddenMark, ownerTag: ownerTag, supplierTag: supTag, serialCount: serCnt
        };
        invSerialMap[sku] = itemObj;
        invItems.push(itemObj);
        if (closingNum <= minLvl || /low|out/i.test(alert)) lowStockItems.push(itemObj);
      }
    });
  }

  var masterItems = [];
  if (itemSheet && itemSheet.getLastRow() >= 2) {
    itemSheet.getRange(2, 1, itemSheet.getLastRow() - 1, 19).getDisplayValues().forEach(function(r) {
      var sku = String(r[0]).trim();
      var name = sanitizeBrandText_(String(r[1]).trim());
      var hsn = String(r[4]).trim();
      var baseRate = String(r[10]).replace(/[^\d.]/g, "");
      var gstRate = String(r[11]).trim();
      var finalPrice = String(r[13]).replace(/[^\d.]/g, "");
      var type = String(r[16]).trim().toLowerCase();
      var stock = sanitizeBrandText_(String(r[17]).trim());
      var sInfo = invSerialMap[sku] || { activeSerials: "", hiddenMark: "", ownerTag: CONFIG.DEFAULT_SELLER, supplierTag: getLatestSupplierRefForSku_(ss, sku) };
      if (sku && name && (type.indexOf("product") !== -1 || type.indexOf("service") !== -1)) {
        masterItems.push({
          sku: sku, name: name, label: sku + " | " + name, rate: baseRate || "0",
          gst: gstRate || "0%", finalPrice: finalPrice || baseRate || "0", hsn: hsn,
          stock: stock, activeSerials: sInfo.activeSerials, hiddenMark: sInfo.hiddenMark,
          ownerTag: sInfo.ownerTag, supplierTag: sInfo.supplierTag
        });
      }
    });
  }

  var suppliers = [];
  if (supSheet && supSheet.getLastRow() >= 2) {
    supSheet.getRange(2, 1, supSheet.getLastRow() - 1, Math.min(supSheet.getLastColumn(), 12)).getDisplayValues().forEach(function(r) {
      var sid = String(r[0]).trim();
      var sname = sanitizeBrandText_(String(r[1]).trim());
      var contact = String(r[2]).trim();
      var city = String(r[3]).trim();
      var mat = sanitizeBrandText_(String(r[4]).trim());
      var payable = String(r[9] || "0").trim();
      var gstin = r.length >= 12 ? String(r[11] || "").trim() : "";
      if (sid && sname) {
        suppliers.push({ id: sid, name: sname, code: normalizeSupplierTag_(sid, ""), contact: contact, city: city, material: mat, payable: payable || "0", gstin: gstin, label: sid + " | " + sname + " (" + city + ")" });
      }
    });
  }

  var customerMap = {};
  if (crmSheet && crmSheet.getLastRow() >= 2) {
    crmSheet.getRange(2, 1, crmSheet.getLastRow() - 1, 11).getDisplayValues().forEach(function(r) {
      var cid = String(r[0]).trim();
      var cname = sanitizeBrandText_(String(r[2]).trim());
      var mob = String(r[3]).trim();
      var city = String(r[4]).trim();
      var ctype = String(r[5]).trim();
      if (cname || mob) {
        customerMap[mob || cname] = { id: cid || "CRM", name: cname, mobile: mob, cityState: city || "Madhya Pradesh", type: ctype || "Individual", gstin: "", balanceDue: 0, invoices: [] };
      }
    });
  }

  var salesRecords = [];
  if (saleSheet && saleSheet.getLastRow() >= 2) {
    saleSheet.getRange(2, 1, saleSheet.getLastRow() - 1, Math.min(saleSheet.getLastColumn(), 28)).getDisplayValues().forEach(function(r) {
      var dt = String(r[0]).trim();
      var invNo = String(r[1]).trim();
      var cname = sanitizeBrandText_(String(r[3]).trim());
      var mob = String(r[4]).trim();
      var st = String(r[5]).trim();
      var sku = String(r[6]).trim();
      var prod = sanitizeBrandText_(String(r[7]).trim());
      var tot = String(r[19]).trim();
      var bal = Number(String(r[21]).replace(/[^\d.-]/g, "")) || 0;
      var status = String(r[22]).trim();
      var gstin = String(r[24]).trim();
      var serialNo = r.length >= 27 ? String(r[26] || "").trim() : "";
      var warrantyTill = r.length >= 28 ? String(r[27] || "").trim() : "";
      if (invNo || cname) {
        salesRecords.push({ date: dt, invoiceNo: invNo, customer: cname, mobile: mob, sku: sku, product: prod, total: tot, balance: bal, status: status, serialNo: serialNo, warrantyTill: warrantyTill });
        var key = mob || cname;
        if (!customerMap[key]) customerMap[key] = { id: "SALE", name: cname, mobile: mob, cityState: st || "Madhya Pradesh", type: "Customer", gstin: gstin, balanceDue: 0, invoices: [] };
        if (gstin) customerMap[key].gstin = gstin;
        if (st) customerMap[key].cityState = st;
        customerMap[key].balanceDue += bal;
        if (invNo) customerMap[key].invoices.push(invNo);
      }
    });
  }

  var customers = Object.keys(customerMap).map(function(k) {
    var c = customerMap[k];
    c.label = c.name + " (" + c.mobile + ") - बकाया: ₹" + c.balanceDue;
    return c;
  });

  var orders = [];
  if (ordSheet && ordSheet.getLastRow() >= 2) {
    var cIdxOid = resolveHeaderColIndex_(ordSheet, ["Order ID"], 14) - 1;
    var cIdxCust = 1;
    var cIdxMob = 2;
    var cIdxSku = 5;
    var cIdxTot = resolveHeaderColIndex_(ordSheet, ["Total Amount"], 15) - 1;
    var cIdxAdv = resolveHeaderColIndex_(ordSheet, ["Advance Paid"], 16) - 1;
    var cIdxBal = resolveHeaderColIndex_(ordSheet, ["Balance Due"], 17) - 1;
    var cIdxPay = resolveHeaderColIndex_(ordSheet, ["Payment Status"], 18) - 1;
    var cIdxFul = resolveHeaderColIndex_(ordSheet, ["Fulfillment Status"], 19) - 1;
    var cIdxRet = resolveHeaderColIndex_(ordSheet, ["Return Status"], 20) - 1;
    var cIdxRef = resolveHeaderColIndex_(ordSheet, ["Refund Amount"], 23) - 1;
    var cIdxTrk = resolveHeaderColIndex_(ordSheet, ["Courier Tracking"], 25) - 1;
    var cIdxRem = resolveHeaderColIndex_(ordSheet, ["Delivery Date & Remarks", "Remarks"], 26) - 1;
    var cIdxSer = resolveHeaderColIndex_(ordSheet, ["Dispatched Serial"], 27) - 1;

    var maxOrdCols = Math.max(ordSheet.getLastColumn(), 27);
    ordSheet.getRange(2, 1, ordSheet.getLastRow() - 1, maxOrdCols).getDisplayValues().forEach(function(r) {
      var oid = String(r[cIdxOid] || "").trim();
      if (oid) {
        var cname = sanitizeBrandText_(String(r[cIdxCust] || "").trim());
        var mob = String(r[cIdxMob] || "").trim();
        var pStat = String(r[cIdxPay] || "").trim();
        orders.push({
          id: oid, customer: cname, mobile: mob, sku: String(r[cIdxSku] || "").trim(),
          total: String(r[cIdxTot] || "0").trim(), advance: String(r[cIdxAdv] || "0").trim(),
          balance: String(r[cIdxBal] || "0").trim(), payStatus: pStat,
          fulfillStatus: String(r[cIdxFul] || "").trim(), returnStatus: String(r[cIdxRet] || "None").trim(),
          refundAmount: String(r[cIdxRef] || "0").trim(), tracking: String(r[cIdxTrk] || "").trim(),
          remarks: sanitizeBrandText_(String(r[cIdxRem] || "").trim()),
          dispatchedSerial: String(r[cIdxSer] || "").trim(),
          label: oid + " | " + cname + " (" + mob + ") [" + (pStat || "PAYMENT_REVIEW") + "]"
        });
      }
    });
  }

  var repairJobs = [];
  if (repSheet && repSheet.getLastRow() >= 2) {
    var rpRows = repSheet.getDataRange().getDisplayValues();
    var rpHdr = rpRows[0];
    function rpIdx(colName) {
      for (var c = 0; c < rpHdr.length; c++) {
        if (String(rpHdr[c] || "").trim().toLowerCase() === colName.toLowerCase()) return c;
      }
      return -1;
    }
    var iJob = rpIdx("Job ID"), iCust = rpIdx("Customer Name"), iMob = rpIdx("Mobile Number"), iInst = rpIdx("Instrument Name & SKU"),
        iWork = rpIdx("Repair / Tuning Work Required"), iEst = rpIdx("Estimated Cost (₹)"), iAdv = rpIdx("Advance Paid (₹)"),
        iProm = rpIdx("Promised Completion Date"), iStat = rpIdx("Work Status"), iDel = rpIdx("Delivered Date");
    for (var r = 1; r < rpRows.length; r++) {
      var row = rpRows[r];
      var jid = iJob >= 0 ? String(row[iJob] || "").trim() : "";
      if (!jid) continue;
      var cName = iCust >= 0 ? sanitizeBrandText_(String(row[iCust] || "").trim()) : "";
      repairJobs.push({
        jobId: jid, customerName: cName, mobile: iMob >= 0 ? String(row[iMob] || "").trim() : "",
        instrumentSku: iInst >= 0 ? sanitizeBrandText_(String(row[iInst] || "").trim()) : "",
        workRequired: iWork >= 0 ? sanitizeBrandText_(String(row[iWork] || "").trim()) : "",
        estimatedCost: iEst >= 0 ? String(row[iEst] || "0").trim() : "0",
        advancePaid: iAdv >= 0 ? String(row[iAdv] || "0").trim() : "0",
        promisedDate: iProm >= 0 ? String(row[iProm] || "").trim() : "",
        workStatus: iStat >= 0 ? String(row[iStat] || "Received").trim() : "Received",
        deliveredDate: iDel >= 0 ? String(row[iDel] || "").trim() : "",
        label: jid + (cName ? (" | " + cName) : "")
      });
    }
  }

  var bundle = {
    masterItems: masterItems, invItems: invItems, lowStockItems: lowStockItems,
    suppliers: suppliers, customers: customers, orders: orders,
    salesRecords: salesRecords, repairJobs: repairJobs
  };

  var html = HtmlService.createHtmlOutput(buildSidebarHtml_(bundle))
    .setTitle("🎵 विश्वकर्मा म्यूज़िकल्स - स्मार्ट ERP पैनल (v9.16)")
    .setWidth(405);
  SpreadsheetApp.getUi().showSidebar(html);
}

function saveSidebarEntry(payload) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var type = payload.entryType;

    if (type === "STOCK_SYNC") {
      var invSheet = ss.getSheetByName("Inventory");
      if (!invSheet || invSheet.getLastRow() < 2) return "❌ शीट 'Inventory' नहीं मिली।";
      var targetSku = String(payload.sku || "").trim().toUpperCase();
      if (!targetSku) return "❌ कृपया SKU चुनें।";
      var ivData = invSheet.getRange(2, 1, invSheet.getLastRow() - 1, Math.min(invSheet.getLastColumn(), 19)).getValues();
      var targetRow = -1;
      for (var i = 0; i < ivData.length; i++) {
        if (String(ivData[i][0] || "").trim().toUpperCase() === targetSku) { targetRow = i + 2; break; }
      }
      if (targetRow === -1) return "❌ Inventory में SKU '" + targetSku + "' नहीं मिला।";
      var itemName = sanitizeBrandText_(String(ivData[targetRow - 2][1] || targetSku).trim());
      var sellerCode = resolveSellerCode_(payload.sellerCode || ivData[targetRow - 2][18] || CONFIG.DEFAULT_SELLER);
      var supCode = normalizeSupplierTag_(payload.supplierCode || getLatestSupplierRefForSku_(ss, targetSku), "");
      var unitCost = Number(ivData[targetRow - 2][12]) || 0;
      var oldClosing = Number(ivData[targetRow - 2][11]) || 0;
      removeExistingProtectionsInternal_(ss);
      applyRow2Formulas_(invSheet, targetRow);
      if (payload.newOpeningStock !== undefined && String(payload.newOpeningStock).trim() !== "") {
        invSheet.getRange(targetRow, 5).setValue(Math.max(0, Number(payload.newOpeningStock) || 0));
      }
      SpreadsheetApp.flush();
      var newClosing = Number(invSheet.getRange(targetRow, 12).getValue()) || 0;
      var deltaQty = newClosing - oldClosing;
      var genCount = Math.max(0, Math.floor(Number(payload.generateQty || 0) || 0));
      var autoGenFromDelta = String(payload.autoFromDelta || "yes") === "yes";
      if (genCount === 0 && autoGenFromDelta && deltaQty > 0) genCount = deltaQty;
      var createdSerials = genCount > 0 ? appendGeneratedSerials_(ss, targetSku, itemName, sellerCode, supCode, genCount, "Stock_Sync", payload.notes || ("स्टॉक मिलान (Closing: " + newClosing + ")"), payload.woodBatchNotes || "") : [];
      if (deltaQty !== 0) appendStockMovementLog_(ss, targetSku, itemName, supCode === "INH" ? "In-House" : "Supplier", deltaQty > 0 ? "Reconciliation_In" : "Reconciliation_Out", deltaQty, unitCost, createdSerials.join(", "), sellerCode);
      applyProtectionsInternal_(ss);
      SpreadsheetApp.flush();
      invSheet.setActiveSelection("E" + targetRow);
      logAuditEvent_("STOCK_SYNC", "Inventory", targetSku, "Closing: " + newClosing + " | SerialsCreated: " + createdSerials.length);
      return "✅ स्टॉक व सीरियल अपडेट पूर्ण (" + targetSku + " - पंक्ति " + targetRow + "):\n• Closing Stock: " + newClosing + "\n• नए सीरियल (" + createdSerials.length + "): " + (createdSerials.length > 0 ? createdSerials.join(", ") : "कोई नहीं");
    }

    if (type === "REPAIR_JOB") {
      var rSheet = ss.getSheetByName("Workshop_Repair_Register");
      if (!rSheet) return "❌ शीट 'Workshop_Repair_Register' नहीं मिली।";
      var cleanJobId = String(payload.jobId || "").trim().toUpperCase();
      if (!cleanJobId) return "❌ कृपया मरम्मत जॉब ID दर्ज करें।";
      var rData = rSheet.getDataRange().getValues();
      var rHdr = rData[0].map(function(h) { return String(h || "").trim(); });
      function rColIndex(names) {
        for (var a = 0; a < names.length; a++) {
          for (var b = 0; b < rHdr.length; b++) {
            if (rHdr[b].toLowerCase() === names[a].toLowerCase()) return b;
          }
        }
        return -1;
      }
      var idxJob = rColIndex(["Job ID"]);
      if (idxJob === -1) return "❌ Workshop_Repair_Register में 'Job ID' कॉलम नहीं मिला।";
      var targetRow = -1;
      for (var i = 1; i < rData.length; i++) {
        if (String(rData[i][idxJob] || "").trim().toUpperCase() === cleanJobId) { targetRow = i + 1; break; }
      }
      if (targetRow === -1) targetRow = findFirstEmptyRow_(rSheet, 1, 2);
      function setRepairValue(colNames, val) {
        if (val === undefined || val === null || String(val).trim() === "") return;
        var cIdx = rColIndex(colNames);
        if (cIdx >= 0) rSheet.getRange(targetRow, cIdx + 1).setValue(preventFormulaInjection_(String(val).trim()));
      }
      setRepairValue(["Job ID"], cleanJobId);
      setRepairValue(["Received Date"], payload.receivedDate || Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd"));
      setRepairValue(["Customer Name"], payload.customerName);
      setRepairValue(["Mobile Number"], payload.mobile);
      setRepairValue(["Address / Village"], payload.address);
      setRepairValue(["Instrument Name & SKU"], payload.instrumentSku);
      setRepairValue(["Repair / Tuning Work Required"], payload.workRequired);
      if (payload.estimatedCost !== "") setRepairValue(["Estimated Cost (₹)"], Number(payload.estimatedCost) || 0);
      if (payload.advancePaid !== "") setRepairValue(["Advance Paid (₹)"], Number(payload.advancePaid) || 0);
      setRepairValue(["Promised Completion Date"], payload.promisedDate);
      setRepairValue(["Work Status"], payload.workStatus || "Received");
      setRepairValue(["Delivered Date"], payload.deliveredDate);
      if (payload.finalPaymentReceived !== "") setRepairValue(["Final Payment Received (₹)"], Number(payload.finalPaymentReceived) || 0);
      if (payload.finalBalanceDue !== "") setRepairValue(["Final Balance Due (₹)"], Number(payload.finalBalanceDue) || 0);
      SpreadsheetApp.flush();
      rSheet.setActiveSelection("A" + targetRow);
      logAuditEvent_("REPAIR_JOB_SAVE", "Workshop_Repair_Register", cleanJobId, "Status: " + (payload.workStatus || "Received"));
      return "✅ रिपेयर जॉब " + cleanJobId + " (पंक्ति " + targetRow + ") सेव/अपडेट हो गई!";
    }

    if (type === "SALE") {
      var sSheet = ss.getSheetByName("Sales_Register");
      var row = findFirstEmptyRow_(sSheet, 1, 7);
      applyRow2Formulas_(sSheet, row);
      var sellerCode = resolveSellerCode_(payload.sellerCode || payload.stockOwner || CONFIG.DEFAULT_SELLER);
      var supTag = getLatestSupplierRefForSku_(ss, payload.sku);
      var saleDateObj = payload.date ? new Date(payload.date + "T00:00:00") : new Date();
      var finalSerial = String(payload.serialNo || "").trim() || buildItemSerialNumber_(payload.sku, sellerCode, supTag, saleDateObj, row - 1);
      sSheet.getRange(row, 1, 1, 7).setValues([[payload.date, payload.invoiceNo, payload.orderId || "", preventFormulaInjection_(payload.customerName), payload.mobile, payload.state, payload.sku]]);
      sSheet.getRange(row, 10, 1, 3).setValues([[Number(payload.qty) || 1, Number(payload.unitPrice) || 0, Number(payload.discount) || 0]]);
      sSheet.getRange(row, 21).setValue(Number(payload.amountReceived) || 0);
      sSheet.getRange(row, 24, 1, 2).setValues([[payload.paymentMode, payload.gstin || ""]]);
      sSheet.getRange(row, 27).setValue(finalSerial);
      if (29 <= sSheet.getMaxColumns()) sSheet.getRange(row, 29).setValue(sellerCode);
      SpreadsheetApp.flush();
      var totalBill = sSheet.getRange(row, 20).getDisplayValue();
      var balDue = sSheet.getRange(row, 22).getDisplayValue();
      var warrantyDate = sSheet.getRange(row, 28).getDisplayValue();
      var savedSerial = sSheet.getRange(row, 27).getDisplayValue() || finalSerial;
      var itemDesc = sSheet.getRange(row, 8).getDisplayValue() || payload.sku;
      var soldQty = Number(payload.qty) || 1;
      markSerialSoldOrDispatched_(ss, savedSerial, payload.invoiceNo + " (" + payload.customerName + ")", payload.date, warrantyDate);
      appendStockMovementLog_(ss, payload.sku, itemDesc, supTag === "INH" ? "In-House" : "Supplier", "Sale_Out", -soldQty, Number(payload.unitPrice) || 0, savedSerial, sellerCode);
      sSheet.setActiveSelection("A" + row);
      logAuditEvent_("SALE_CREATE", "Sales_Register", payload.invoiceNo, payload.customerName + " | SKU: " + payload.sku + " | Serial: " + savedSerial);
      return "✅ बिक्री पंक्ति " + row + " में सेव हो गई!\n• कुल बिल: ₹" + (totalBill || "0") + " | शेष बकाया: ₹" + (balDue || "0") + "\n• सीरियल: " + savedSerial;
    }

    if (type === "PURCHASE") {
      var pSheet = ss.getSheetByName("Purchase_Register");
      var row = findFirstEmptyRow_(pSheet, 1, 4);
      applyRow2Formulas_(pSheet, row);
      var cleanSupId = normalizeSupplierTag_(payload.supplierId || payload.supplierName, "");
      var purQty = Number(payload.qty) || 1;
      var purTaxable = Number(payload.taxable) || 0;
      pSheet.getRange(row, 1, 1, 12).setValues([[payload.date, payload.billNo, cleanSupId, payload.sku, preventFormulaInjection_(payload.supplierName), preventFormulaInjection_(payload.itemName), purQty, payload.unit, payload.category, purTaxable, Number(payload.gst) || 0, Number(payload.transport) || 0]]);
      pSheet.getRange(row, 14).setValue(Number(payload.amountPaid) || 0);
      pSheet.getRange(row, 17, 1, 3).setValues([[payload.gstin || "", payload.paymentMode || "Bank", payload.itcEligibility || "Exempt"]]);
      SpreadsheetApp.flush();
      var totalCost = pSheet.getRange(row, 13).getDisplayValue();
      var unitCostPur = purQty > 0 ? Math.round((purTaxable / purQty) * 100) / 100 : 0;
      appendStockMovementLog_(ss, payload.sku, payload.itemName, "Supplier", "Purchase_In", purQty, unitCostPur, payload.billNo, CONFIG.DEFAULT_SELLER);
      pSheet.setActiveSelection("A" + row);
      logAuditEvent_("PURCHASE_CREATE", "Purchase_Register", payload.billNo, payload.supplierName + " | Total: " + totalCost);
      return "✅ खरीद पंक्ति " + row + " में सेव हो गई! कुल खरीद लागत: ₹" + (totalCost || "0");
    }

    if (type === "EXPENSE") {
      var eSheet = ss.getSheetByName("Expenses_Register");
      var row = findFirstEmptyRow_(eSheet, 1, 6);
      applyRow2Formulas_(eSheet, row);
      eSheet.getRange(row, 1, 1, 7).setValues([[payload.date, payload.voucher, payload.category, preventFormulaInjection_(payload.description), preventFormulaInjection_(payload.paidTo), Number(payload.amount) || 0, Number(payload.gst) || 0]]);
      eSheet.getRange(row, 9, 1, 3).setValues([[payload.paymentMode, preventFormulaInjection_(payload.notes || ""), payload.itcEligibility || "None"]]);
      SpreadsheetApp.flush();
      var totalExp = eSheet.getRange(row, 8).getDisplayValue();
      eSheet.setActiveSelection("A" + row);
      logAuditEvent_("EXPENSE_CREATE", "Expenses_Register", payload.voucher, payload.category + " | Total: " + totalExp);
      return "✅ खर्च पंक्ति " + row + " में सेव हो गया! कुल खर्च: ₹" + (totalExp || "0");
    }

    if (type === "PRODUCTION") {
      var prSheet = ss.getSheetByName("Production_Register");
      var row = findFirstEmptyRow_(prSheet, 1, 3);
      applyRow2Formulas_(prSheet, row);
      var sellerCode = resolveSellerCode_(payload.assignedTo || payload.sellerCode);
      var supTag = getLatestSupplierRefForSku_(ss, payload.sku);
      var prodDateObj = payload.date ? new Date(payload.date + "T00:00:00") : new Date();
      var prodQty = Number(payload.qty) || 1;
      var genSerial = String(payload.sku || "").trim().toUpperCase().indexOf("VM-R") === 0
        ? ("JOB-" + Utilities.formatDate(prodDateObj, "Asia/Kolkata", "yyMM") + "-" + ("000" + (row - 1)).slice(-3))
        : buildItemSerialNumber_(payload.sku, sellerCode, supTag, prodDateObj, row - 1);
      prSheet.getRange(row, 1, 1, 3).setValues([[payload.jobId, payload.date, payload.sku]]);
      prSheet.getRange(row, 5, 1, 3).setValues([[prodQty, preventFormulaInjection_(payload.assignedTo), payload.completionDate || ""]]);
      prSheet.getRange(row, 9, 1, 3).setValues([[payload.workStatus, payload.qualityCheck, preventFormulaInjection_(payload.notes || "")]]);
      prSheet.getRange(row, 12).setValue(genSerial);
      if (payload.hiddenMark) prSheet.getRange(row, 13).setValue(preventFormulaInjection_(String(payload.hiddenMark).trim()));
      SpreadsheetApp.flush();
      var autoSerialJob = prSheet.getRange(row, 12).getDisplayValue() || genSerial;
      var prodName = prSheet.getRange(row, 4).getDisplayValue() || payload.sku;
      if (String(payload.workStatus || "").toLowerCase() === "completed" && String(payload.sku || "").trim().toUpperCase().indexOf("VM-R") !== 0) {
        appendGeneratedSerials_(ss, payload.sku, prodName, sellerCode, supTag, prodQty, "In-House_Production", "उत्पादन पूर्ण: " + payload.jobId, payload.hiddenMark || "");
        appendStockMovementLog_(ss, payload.sku, prodName, "In-House", "Production_In", prodQty, 0, autoSerialJob, sellerCode);
      }
      prSheet.setActiveSelection("A" + row);
      logAuditEvent_("PRODUCTION_CREATE", "Production_Register", autoSerialJob || payload.jobId, payload.sku + " | Status: " + payload.workStatus);
      return "✅ उत्पादन / मरम्मत कार्य पंक्ति " + row + " में सेव हो गया!\n• सीरियल / जॉब नं.: " + autoSerialJob;
    }

    if (type === "CRM") {
      var cSheet = ss.getSheetByName("Customer_CRM");
      var cleanMob = String(payload.mobile || "").trim();
      if (cSheet.getLastRow() >= 2 && cleanMob) {
        var existingMobs = cSheet.getRange(2, 1, cSheet.getLastRow() - 1, 4).getDisplayValues();
        for (var m = 0; m < existingMobs.length; m++) {
          if (String(existingMobs[m][3]).trim() === cleanMob) {
            return "⚠️ मोबाइल नंबर " + cleanMob + " पहले से ग्राहक '" + existingMobs[m][2] + "' (" + existingMobs[m][0] + ") के नाम से दर्ज है!";
          }
        }
      }
      var row = findFirstEmptyRow_(cSheet, 1, 3);
      applyRow2Formulas_(cSheet, row);
      var custId = payload.customerId || ("CUST-00" + (row - 1));
      cSheet.getRange(row, 1, 1, 11).setValues([[custId, payload.date, preventFormulaInjection_(payload.customerName), cleanMob, preventFormulaInjection_(payload.cityState), payload.customerType, payload.interestedItem, Number(payload.quotedPrice) || 0, payload.inquiryStatus, payload.followUpDate || "", preventFormulaInjection_(payload.notes || "")]]);
      SpreadsheetApp.flush();
      cSheet.setActiveSelection("A" + row);
      logAuditEvent_("CRM_CREATE", "Customer_CRM", custId, payload.customerName + " (" + cleanMob + ")");
      return "✅ ग्राहक पूछताछ (" + custId + ") पंक्ति " + row + " में सेव हो गई!";
    }

    if (type === "ORDER_UPDATE") {
      var oSheet = ss.getSheetByName("Orders_Payments");
      if (oSheet.getLastRow() < 2) return "❌ अभी Orders_Payments में कोई ऑनलाइन ऑर्डर मौजूद नहीं है।";
      var colOrderId = resolveHeaderColIndex_(oSheet, ["Order ID"], 14);
      var colAdvance = resolveHeaderColIndex_(oSheet, ["Advance Paid"], 16);
      var colPayStat = resolveHeaderColIndex_(oSheet, ["Payment Status"], 18);
      var colFulfill = resolveHeaderColIndex_(oSheet, ["Fulfillment Status"], 19);
      var colReturn = resolveHeaderColIndex_(oSheet, ["Return Status"], 20);
      var colRetReason = resolveHeaderColIndex_(oSheet, ["Return Reason"], 22);
      var colRefund = resolveHeaderColIndex_(oSheet, ["Refund Amount"], 23);
      var colRefMode = resolveHeaderColIndex_(oSheet, ["Refund Mode"], 24);
      var colTrk = resolveHeaderColIndex_(oSheet, ["Courier Tracking"], 25);
      var colRem = resolveHeaderColIndex_(oSheet, ["Delivery Date & Remarks", "Remarks"], 26);
      var colSer = resolveHeaderColIndex_(oSheet, ["Dispatched Serial"], 27);

      var maxR = Math.max(oSheet.getLastRow(), 2);
      var orderIds = oSheet.getRange(2, colOrderId, maxR - 1, 1).getDisplayValues();
      var targetRow = -1;
      for (var i = 0; i < orderIds.length; i++) {
        if (String(orderIds[i][0]).trim().toUpperCase() === String(payload.orderId).trim().toUpperCase()) { targetRow = i + 2; break; }
      }
      if (targetRow === -1) return "❌ ऑर्डर आईडी '" + payload.orderId + "' नहीं मिली।";
      applyRow2Formulas_(oSheet, targetRow);
      var currentPayStat = String(oSheet.getRange(targetRow, colPayStat).getDisplayValue() || "PAYMENT_REVIEW").trim();
      var requestedPayStat = String(payload.paymentStatus || "").trim();
      var isVerifiedNow = (requestedPayStat.toUpperCase() === "VERIFIED") || (currentPayStat.toUpperCase() === "VERIFIED");
      if (payload.advancePaid !== "") oSheet.getRange(targetRow, colAdvance).setValue(Number(payload.advancePaid) || 0);
      if (requestedPayStat) oSheet.getRange(targetRow, colPayStat).setValue(isVerifiedNow ? "VERIFIED" : "PAYMENT_REVIEW");
      else if (!currentPayStat) oSheet.getRange(targetRow, colPayStat).setValue("PAYMENT_REVIEW");
      if (payload.fulfillmentStatus) oSheet.getRange(targetRow, colFulfill).setValue(isVerifiedNow ? payload.fulfillmentStatus : "PAYMENT_REVIEW");
      if (payload.returnStatus) oSheet.getRange(targetRow, colReturn).setValue(payload.returnStatus);
      if (payload.returnReason) oSheet.getRange(targetRow, colRetReason).setValue(preventFormulaInjection_(payload.returnReason));
      if (payload.refundAmount !== "") oSheet.getRange(targetRow, colRefund).setValue(Number(payload.refundAmount) || 0);
      if (payload.refundModeRef) oSheet.getRange(targetRow, colRefMode).setValue(preventFormulaInjection_(payload.refundModeRef));
      if (payload.trackingNo) oSheet.getRange(targetRow, colTrk).setValue(payload.trackingNo);
      if (payload.deliveryRemarks) oSheet.getRange(targetRow, colRem).setValue(preventFormulaInjection_(payload.deliveryRemarks));
      var ordSku = String(oSheet.getRange(targetRow, 6).getDisplayValue() || "").trim();
      var sellerCode = resolveSellerCode_(payload.sellerCode || CONFIG.DEFAULT_SELLER);
      var supTag = getLatestSupplierRefForSku_(ss, ordSku);
      var dispSerial = String(payload.dispatchedSerial || "").trim() || (ordSku ? buildItemSerialNumber_(ordSku, sellerCode, supTag, new Date(), targetRow - 1) : "");
      if (dispSerial) {
        oSheet.getRange(targetRow, colSer).setValue(dispSerial);
        if (isVerifiedNow && /dispatch|deliver/i.test(String(payload.fulfillmentStatus || ""))) {
          markSerialSoldOrDispatched_(ss, dispSerial, String(oSheet.getRange(targetRow, 2).getDisplayValue() || "") + " [" + payload.orderId + "]", Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd"), "");
        }
      }
      SpreadsheetApp.flush();
      oSheet.setActiveSelection("N" + targetRow);
      logAuditEvent_("ORDER_UPDATE", "Orders_Payments", payload.orderId, "PayState: " + (isVerifiedNow ? "VERIFIED" : "PAYMENT_REVIEW"));
      return "✅ ऑर्डर " + payload.orderId + " अपडेट हो गया! (भुगतान स्थिति: " + (isVerifiedNow ? "VERIFIED" : "PAYMENT_REVIEW") + ")";
    }

    if (type === "SUPPLIER") {
      var spSheet = ss.getSheetByName("Supplier_Register");
      if (spSheet.getLastRow() >= 2) {
        var existingContacts = spSheet.getRange(2, 2, spSheet.getLastRow() - 1, 2).getDisplayValues();
        for (var j = 0; j < existingContacts.length; j++) {
          if (String(existingContacts[j][0]).trim().toLowerCase() === String(payload.supplierName).trim().toLowerCase()) {
            return "⚠️ सप्लायर '" + payload.supplierName + "' पहले से पंक्ति " + (j + 2) + " में मौजूद है!";
          }
        }
      }
      var row = findFirstEmptyRow_(spSheet, 1, 2);
      applyRow2Formulas_(spSheet, row);
      var supId = normalizeSupplierTag_(payload.supplierId || ("SUP00" + (row - 1)), "");
      spSheet.getRange(row, 1, 1, 9).setValues([[supId, preventFormulaInjection_(payload.supplierName), preventFormulaInjection_(payload.contactPerson), preventFormulaInjection_(payload.cityState), preventFormulaInjection_(payload.materialSupplied), preventFormulaInjection_(payload.rateNotes), Number(payload.qualityRating) || 5, Number(payload.deliveryDays) || 5, payload.paymentTerms]]);
      spSheet.getRange(row, 11).setValue(payload.lastPurchaseDate || "");
      if (payload.supplierGstin) spSheet.getRange(row, 12).setValue(payload.supplierGstin);
      SpreadsheetApp.flush();
      spSheet.setActiveSelection("A" + row);
      logAuditEvent_("SUPPLIER_CREATE", "Supplier_Register", supId, payload.supplierName);
      return "✅ सप्लायर (" + supId + ") पंक्ति " + row + " में सेव हो गया!";
    }

    if (type === "CASHFLOW") {
      var cfSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
      var targetRow = Number(payload.monthRow) || 9;
      if (payload.ownerWithdrawal !== "") cfSheet.getRange(targetRow, 7).setValue(Number(payload.ownerWithdrawal) || 0);
      if (payload.cashInHand !== "" && !cfSheet.getRange(targetRow, 9).getFormula()) cfSheet.getRange(targetRow, 9).setValue(Number(payload.cashInHand) || 0);
      if (payload.hdfcBalance !== "" && !cfSheet.getRange(targetRow, 10).getFormula()) cfSheet.getRange(targetRow, 10).setValue(Number(payload.hdfcBalance) || 0);
      if (payload.notes) cfSheet.getRange(targetRow, 11).setValue(preventFormulaInjection_(payload.notes));
      SpreadsheetApp.flush();
      cfSheet.setActiveSelection("A" + targetRow);
      logAuditEvent_("CASHFLOW_UPDATE", "Profit_Loss_Cash_Flow", "Row-" + targetRow, "Notes: " + (payload.notes || ""));
      return "✅ मासिक वित्तीय विवरण (पंक्ति " + targetRow + ") अपडेट हो गया!";
    }

    if (type === "NEW_ITEM") {
      var imSheet = ss.getSheetByName("Item_Master");
      var invSheet = ss.getSheetByName("Inventory");
      var webSheet = ss.getSheetByName("Website_Catalog");
      var zohoSheet = ss.getSheetByName("Zoho_Import");
      var cleanSku = String(payload.sku || "").trim().toUpperCase();
      var cleanName = sanitizeBrandText_(String(payload.itemName || "").trim());
      if (!cleanSku || !cleanName) return "❌ कृपया SKU कोड और उत्पाद/सेवा का नाम अवश्य भरें।";
      if (imSheet.getLastRow() >= 2) {
        var existingSkus = imSheet.getRange(2, 1, imSheet.getLastRow() - 1, 1).getDisplayValues();
        for (var k = 0; k < existingSkus.length; k++) {
          if (String(existingSkus[k][0]).trim().toUpperCase() === cleanSku) return "⚠️ SKU कोड '" + cleanSku + "' पहले से Item_Master में मौजूद है!";
        }
      }
      removeExistingProtectionsInternal_(ss);
      var imRow = findFirstEmptyRow_(imSheet, 1, 2);
      var itemType = String(payload.itemType || "Product").trim();
      var pageSlug = String(payload.pageSlug || "").trim().toLowerCase() || cleanSku.toLowerCase();
      var formOpt = cleanSku + ": " + cleanName;
      var weightGrams = itemType === "Service" ? 0 : (Number(payload.weightGrams) || 1000);
      var mrpVal = Number(payload.mrpPrice) || 0;
      var mainImg = String(payload.mainImageUrl || "").trim();
      var galleryImg = String(payload.galleryImagesUrl || mainImg).trim();
      imSheet.getRange(imRow, 1, 1, 7).setValues([[cleanSku, cleanName, payload.category || "Harmonium", payload.source || "In-House Artisan", payload.hsnCode || "92030090", Number(payload.baseCost) || 0, Number(payload.transportCost) || 0]]);
      imSheet.getRange(imRow, 9, 1, 2).setValues([[payload.markupPct || "50%", Number(payload.roundingFactor) || 100]]);
      imSheet.getRange(imRow, 12).setValue(payload.gstRate || "0%");
      imSheet.getRange(imRow, 16, 1, 2).setValues([[payload.productStatus || "Active", itemType]]);
      imSheet.getRange(imRow, 20, 1, 13).setValues([[mainImg, galleryImg, payload.videoUrl || "https://www.youtube.com/@vishwakarmamusicals", preventFormulaInjection_(payload.shortDesc || cleanName), preventFormulaInjection_(payload.keyFeatures || ""), preventFormulaInjection_(payload.specifications || ""), pageSlug, formOpt, mrpVal, preventFormulaInjection_(payload.productSubtitle || cleanName), preventFormulaInjection_(payload.detailedDesc || payload.shortDesc || cleanName), preventFormulaInjection_(payload.usesBenefits || ""), weightGrams]]);
      applyRow2Formulas_(imSheet, imRow);

      var invAddedMsg = "N/A (Service)";
      if (itemType !== "Service" && invSheet) {
        var invRow = findFirstEmptyRow_(invSheet, 1, 2);
        var sellerCode = resolveSellerCode_(payload.sellerCode || CONFIG.DEFAULT_SELLER);
        var openQty = Number(payload.openingStock) || 0;
        invSheet.getRange(invRow, 1, 1, 5).setValues([[cleanSku, cleanName, itemType === "Product" ? "Finished Goods" : itemType, payload.invUnit || (itemType === "Product" ? "pcs" : "set"), openQty]]);
        invSheet.getRange(invRow, 8).setValue(0);
        invSheet.getRange(invRow, 10, 1, 2).setValues([[0, Number(payload.reorderLevel) || 1]]);
        if (19 <= invSheet.getMaxColumns()) invSheet.getRange(invRow, 19).setValue(sellerCode);
        applyRow2Formulas_(invSheet, invRow);
        var createdNewSer = openQty > 0 ? appendGeneratedSerials_(ss, cleanSku, cleanName, sellerCode, CONFIG.DEFAULT_SUPPLIER_TAG, openQty, "Opening_Stock", "नया आइटम प्रारंभिक स्टॉक", "") : [];
        invAddedMsg = "पंक्ति " + invRow + " (" + (createdNewSer.length > 0 ? createdNewSer[0] : invSheet.getRange(invRow, 17).getDisplayValue()) + ")";
      }

      var webAddedMsg = "Internal Item", zohoAddedMsg = "Internal Item";
      if ((itemType === "Product" || itemType === "Service") && webSheet && zohoSheet) {
        var webRow = findFirstEmptyRow_(webSheet, 1, 2);
        webSheet.getRange(webRow, 1, 1, 22).setFormulas([["=Item_Master!A" + imRow, "=Item_Master!B" + imRow, "=Item_Master!C" + imRow, "=Item_Master!E" + imRow, "=Item_Master!L" + imRow, "=Item_Master!N" + imRow, "=Item_Master!P" + imRow, "=Item_Master!Q" + imRow, "=Item_Master!R" + imRow, "=Item_Master!S" + imRow, "=Item_Master!T" + imRow, "=Item_Master!U" + imRow, "=Item_Master!V" + imRow, "=Item_Master!W" + imRow, "=Item_Master!X" + imRow, "=Item_Master!Y" + imRow, "=Item_Master!Z" + imRow, "=Item_Master!AA" + imRow, "=Item_Master!AB" + imRow, "=Item_Master!AC" + imRow, "=Item_Master!AD" + imRow, "=Item_Master!AE" + imRow]]);
        webAddedMsg = "पंक्ति " + webRow;

        var zohoRow = findFirstEmptyRow_(zohoSheet, 1, 2);
        zohoSheet.getRange(zohoRow, 1, 1, 28).setValues([["=Item_Master!B" + imRow, "=Item_Master!A" + imRow, "=Item_Master!W" + imRow, "=Item_Master!K" + imRow, '=IF(Item_Master!Q' + imRow + '="Service","service","goods")', "Sales", '=IF(Item_Master!Q' + imRow + '="Service","job","pcs")', "=Item_Master!W" + imRow, "=Item_Master!H" + imRow, "Sales", "", "", "", "", "", "", "", "=Item_Master!P" + imRow, '=IF(Item_Master!L' + imRow + '="18%","IGST18","")', '=IF(Item_Master!L' + imRow + '="18%","Simple","")', '=IF(Item_Master!L' + imRow + '="18%",18,"")', '=IF(Item_Master!L' + imRow + '="18%","GST18","")', '=IF(Item_Master!L' + imRow + '="18%","Group","")', '=IF(Item_Master!L' + imRow + '="18%",18,"")', "", "=Item_Master!E" + imRow, '=IF(OR(Item_Master!L' + imRow + '="0%",Item_Master!L' + imRow + '=0),"Exempt","Taxable")', '=IF(OR(Item_Master!L' + imRow + '="0%",Item_Master!L' + imRow + '=0),"Handcrafted Musical Instrument - GST Exempt","")']]);
        zohoAddedMsg = "पंक्ति " + zohoRow;
      }

      applyProtectionsInternal_(ss);
      SpreadsheetApp.flush();
      var finalPrice = imSheet.getRange(imRow, 14).getDisplayValue();
      imSheet.setActiveSelection("A" + imRow);
      logAuditEvent_("NEW_ITEM_4TAB_SYNC", "Item_Master", cleanSku, cleanName + " | Price: ₹" + finalPrice);
      return "✅ नया उत्पाद/सेवा (" + cleanSku + ") चारों टैब्स में जुड़ गया!\n• Item_Master: पंक्ति " + imRow + " (मूल्य: ₹" + finalPrice + ")\n• Inventory: " + invAddedMsg + "\n• Website_Catalog: " + webAddedMsg + "\n• Zoho_Import: " + zohoAddedMsg;
    }

    return "⚠️ अज्ञात एंट्री प्रकार।";
  } finally {
    lock.releaseLock();
  }
}

function generateSerialsFromStockReconciliation() {
  var ui = SpreadsheetApp.getUi();
  var modeResp = ui.prompt("🔢 स्टॉक मिलान से सीरियल नंबर जनरेट करें", "मोड चुनें (1 या 2 लिखें):\n1 = Inventory की मात्रा के अनुसार नए सीरियल बनाएं\n2 = किसी एक SKU व पीस संख्या के लिए सीरियल बनाएं", ui.ButtonSet.OK_CANCEL);
  if (modeResp.getSelectedButton() !== ui.Button.OK) return;
  var mode = String(modeResp.getResponseText() || "1").trim();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var invSheet = ss.getSheetByName("Inventory");
  var serialSheet = ensureSerialNoMasterSheet_(ss);
  var generatedAll = [];

  if (mode === "2") {
    var skuResp = ui.prompt("SKU कोड दर्ज करें", "उदाहरण: VM-H01 या VM-D01", ui.ButtonSet.OK_CANCEL);
    if (skuResp.getSelectedButton() !== ui.Button.OK) return;
    var targetSku = String(skuResp.getResponseText() || "").trim().toUpperCase();
    if (!targetSku) return;
    var qtyResp = ui.prompt("नए सीरियल की संख्या (Qty)", "कितने नए सीरियल नंबर बनाने हैं? (उदाहरण: 2)", ui.ButtonSet.OK_CANCEL);
    if (qtyResp.getSelectedButton() !== ui.Button.OK) return;
    var addQty = Number(qtyResp.getResponseText() || "0") || 0;
    if (addQty <= 0) return;
    var sellerResp = ui.prompt("विक्रेता कोड (Seller Code)", "TDV, HCV, AV या नया नाम (खाली छोड़ने पर TDV):", ui.ButtonSet.OK_CANCEL);
    if (sellerResp.getSelectedButton() !== ui.Button.OK) return;
    var supResp = ui.prompt("सप्लायर कोड (Supplier Code)", "सप्लायर कोड या स्व-निर्मित के लिए INH:", ui.ButtonSet.OK_CANCEL);
    if (supResp.getSelectedButton() !== ui.Button.OK) return;
    var itemName = targetSku;
    if (invSheet && invSheet.getLastRow() >= 2) {
      var ivRows = invSheet.getRange(2, 1, invSheet.getLastRow() - 1, 2).getDisplayValues();
      for (var r = 0; r < ivRows.length; r++) {
        if (String(ivRows[r][0] || "").trim().toUpperCase() === targetSku) { itemName = String(ivRows[r][1] || targetSku).trim(); break; }
      }
    }
    generatedAll = generatedAll.concat(appendGeneratedSerials_(ss, targetSku, itemName, sellerResp.getResponseText(), supResp.getResponseText(), addQty, "Manual_Reconciliation", "स्टॉक मिलान मैनुअल जनरेशन", ""));
  } else {
    if (!invSheet || invSheet.getLastRow() < 2) { ui.alert("⚠️ Inventory टैब में डेटा नहीं मिला।"); return; }
    var ivData = invSheet.getRange(2, 1, invSheet.getLastRow() - 1, Math.min(invSheet.getLastColumn(), 19)).getDisplayValues();
    var existingSerials = serialSheet.getLastRow() >= 2 ? serialSheet.getRange(2, 1, serialSheet.getLastRow() - 1, 2).getDisplayValues() : [];
    var countBySku = {};
    for (var s = 0; s < existingSerials.length; s++) {
      var sCode = String(existingSerials[s][0] || "").trim();
      var sSku = String(existingSerials[s][1] || "").trim().toUpperCase();
      if (sCode && sSku) countBySku[sSku] = (countBySku[sSku] || 0) + 1;
    }
    for (var i = 0; i < ivData.length; i++) {
      var sku = String(ivData[i][0] || "").trim().toUpperCase();
      var name = String(ivData[i][1] || "").trim();
      var closingQty = Math.floor(Number(String(ivData[i][11] || "0").replace(/[^\d.-]/g, "")) || 0);
      var sellerTag = ivData[i].length >= 19 ? resolveSellerCode_(ivData[i][18]) : CONFIG.DEFAULT_SELLER;
      var isSerialized = (sku.indexOf("VM-H") === 0 || sku.indexOf("VM-D") === 0 || sku.indexOf("VM-T") === 0);
      if (sku && isSerialized && closingQty > 0) {
        var deficit = closingQty - (countBySku[sku] || 0);
        if (deficit > 0) generatedAll = generatedAll.concat(appendGeneratedSerials_(ss, sku, name, sellerTag, getLatestSupplierRefForSku_(ss, sku), deficit, "Stock_Sync", "स्टॉक मिलान के अनुसार जनरेट", ""));
      }
    }
  }
  SpreadsheetApp.flush();
  logAuditEvent_("SERIAL_RECONCILE_GEN", "Serial_No_Master", "COUNT-" + generatedAll.length, "Generated " + generatedAll.length + " serial numbers");
  ui.alert(generatedAll.length === 0 ? "ℹ️ कोई नया सीरियल नंबर बनाने की आवश्यकता नहीं मिली।" : ("✅ कुल " + generatedAll.length + " नए सीरियल नंबर दर्ज हो गए!\n\n" + generatedAll.slice(0, 15).join("\n")));
}

function buildSidebarHtml_(bundle) {
  var bundleJson = JSON.stringify(bundle).replace(/<\/script/gi, "<\\/script");
  var escQ = function(s) { return String(s || "").replace(/"/g, "\x22"); };
  var masterOptions = bundle.masterItems.map(function(i) {
    return '<option value="' + escQ(i.sku) + '">' + escQ(i.label) + '</option>';
  }).join("");
  var invOptions = bundle.invItems.map(function(i) {
    return '<option value="' + escQ(i.sku) + '">' + escQ(i.label) + '</option>';
  }).join("");
  var supOptions = bundle.suppliers.map(function(s) {
    return '<option value="' + escQ(s.id) + '">' + escQ(s.label) + '</option>';
  }).join("");
  var orderOptions = bundle.orders.length > 0
    ? bundle.orders.map(function(o) { return '<option value="' + escQ(o.id) + '">' + escQ(o.label) + '</option>'; }).join("")
    : '<option value="">-- अभी कोई ऑनलाइन ऑर्डर नहीं है --</option>';
  var repairOptions = (bundle.repairJobs && bundle.repairJobs.length > 0)
    ? ['<option value="">-- नया रिपेयर जॉब जोड़ें या चुनें --</option>'].concat(bundle.repairJobs.map(function(rj) { return '<option value="' + escQ(rj.jobId) + '">' + escQ(rj.label) + '</option>'; })).join("")
    : '<option value="">-- नया रिपेयर जॉब जोड़ें (जैसे: WR-2026-002) --</option>';
  var custDatalist = bundle.customers.map(function(c) {
    return '<option value="' + escQ(c.mobile + " | " + c.name) + '">' + escQ(c.cityState) + ' (बकाया: ₹' + c.balanceDue + ')</option>';
  }).join("");
  var today = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");

  return [
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
    'body{font-family:system-ui,-apple-system,sans-serif;background:#fbf7f0;color:#1f1107;padding:10px;margin:0;font-size:12.5px;}',
    'h3{margin:0 0 8px;color:#73230a;font-size:14px;border-bottom:2px solid #d4a340;padding-bottom:5px;}',
    '.menu-box{background:#73230a;color:#fcd777;padding:7px;border-radius:6px;margin-bottom:8px;}',
    '.menu-box label{color:#fcd777;font-size:11.5px;margin-bottom:3px;display:block;font-weight:700;}',
    '.menu-select{width:100%;padding:6px;border:1.5px solid #fcd777;border-radius:5px;font-weight:700;font-size:12.5px;background:#fff;color:#1f1107;}',
    '.tab-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-bottom:10px;}',
    '.tab-btn{padding:5px 2px;border:1px solid #d4a340;background:#fff;color:#73230a;font-weight:700;border-radius:5px;cursor:pointer;font-size:10px;text-align:center;}',
    '.tab-btn.active{background:#73230a;color:#fcd777;}',
    '.field{margin-bottom:7px;}',
    'label{display:block;font-weight:700;margin-bottom:2px;color:#4a3424;font-size:11.5px;}',
    'input,select,textarea{width:100%;padding:6px 7px;border:1.5px solid #d4a340;border-radius:5px;box-sizing:border-box;font-size:12.5px;background:#fff;font-family:inherit;}',
    'textarea{resize:vertical;min-height:42px;}',
    '.row2{display:grid;grid-template-columns:1fr 1fr;gap:6px;}',
    '.save-btn{width:100%;padding:9px;background:linear-gradient(180deg,#fce09b,#d89f31);color:#1a0e04;font-weight:800;border:1px solid #734c0a;border-radius:999px;cursor:pointer;font-size:13px;margin-top:4px;}',
    '.msg{margin-top:8px;padding:8px;border-radius:6px;font-weight:700;display:none;white-space:pre-line;font-size:12px;}',
    '.msg.ok{display:block;background:#e8f7ee;color:#0b6b36;border:1px solid #0b6b36;}',
    '.msg.err{display:block;background:#fff5f5;color:#991b1b;border:1px solid #dc2626;}',
    '.panel{display:none;}.panel.active{display:block;}',
    '.autofill-box{background:#fff3d6;border:1px dashed #b45309;padding:6px;border-radius:6px;margin-bottom:8px;}',
    '.badge-info{font-size:11px;color:#73230a;font-weight:700;margin-top:3px;}',
    '.search-card{background:#fff;border:1px solid #d4a340;border-radius:6px;padding:7px;margin-bottom:6px;font-size:11.5px;line-height:1.4;}',
    '.search-card b{color:#73230a;}',
    '.low-chip{display:inline-block;background:#fef3c7;border:1px solid #d97706;color:#78350f;padding:2px 6px;border-radius:4px;margin:2px;font-size:10.5px;font-weight:700;cursor:pointer;}',
    '</style></head><body>',
    '<h3>🎵 विश्वकर्मा म्यूज़िकल्स - ERP पैनल (v9.16)</h3>',
    '<datalist id="customer-list">' + custDatalist + '</datalist>',
    '<div class="menu-box"><label>📂 डेटा एंट्री रजिस्टर / मॉड्यूल चुनें (Dropdown):</label>',
    '<select id="module-Select" class="menu-select" onchange="switchTab(this.value)">',
    '<option value="LOOKUP">🔍 0. त्वरित मास्टर खोज (नाम/मोबाइल/सीरियल/जॉब)</option>',
    '<option value="SALE">🧾 1. बिक्री रजिस्टर एंट्री (Sales + Warranty)</option>',
    '<option value="PURCHASE">📦 2. खरीद रजिस्टर एंट्री (Purchase Register)</option>',
    '<option value="EXPENSE">⚡ 3. कार्यशाला खर्च एंट्री (Expenses Register)</option>',
    '<option value="PRODUCTION">🏭 4. उत्पादन एवं निर्माण (Auto Serial/Job ID)</option>',
    '<option value="CRM">👤 5. ग्राहक पूछताछ एवं CRM (Customer CRM)</option>',
    '<option value="ORDER_UPDATE">🚚 6. ऑर्डर, रिटर्न व रिफंड अपडेट (Orders)</option>',
    '<option value="SUPPLIER">🏭 7. नया सप्लायर जोड़ें (Supplier Register)</option>',
    '<option value="CASHFLOW">🏦 8. मासिक आहरण एवं नोट्स (Cash Flow)</option>',
    '<option value="NEW_ITEM">🎵 9. नया उत्पाद / सेवा जोड़ें (4-Tab Auto-Sync)</option>',
    '<option value="REPAIR_JOB">🛠️ 10. कार्यशाला मरम्मत जॉब (Repair Register)</option>',
    '<option value="STOCK_SYNC">🔢 11. स्टॉक/सीरियल मिलान व जनरेटर (Stock & Serial)</option>',
    '</select></div>',
    '<div class="tab-bar">',
    '<button type="button" id="btn-LOOKUP" class="tab-btn active" onclick="switchTab(\'LOOKUP\')">🔍 खोज</button>',
    '<button type="button" id="btn-SALE" class="tab-btn" onclick="switchTab(\'SALE\')">1.बिक्री</button>',
    '<button type="button" id="btn-PURCHASE" class="tab-btn" onclick="switchTab(\'PURCHASE\')">2.खरीद</button>',
    '<button type="button" id="btn-EXPENSE" class="tab-btn" onclick="switchTab(\'EXPENSE\')">3.खर्च</button>',
    '<button type="button" id="btn-PRODUCTION" class="tab-btn" onclick="switchTab(\'PRODUCTION\')">4.उत्पादन</button>',
    '<button type="button" id="btn-CRM" class="tab-btn" onclick="switchTab(\'CRM\')">5.CRM</button>',
    '<button type="button" id="btn-ORDER_UPDATE" class="tab-btn" onclick="switchTab(\'ORDER_UPDATE\')">6.ऑर्डर/रिटर्न</button>',
    '<button type="button" id="btn-SUPPLIER" class="tab-btn" onclick="switchTab(\'SUPPLIER\')">7.सप्लायर</button>',
    '<button type="button" id="btn-CASHFLOW" class="tab-btn" onclick="switchTab(\'CASHFLOW\')">8.बैंक</button>',
    '<button type="button" id="btn-NEW_ITEM" class="tab-btn" onclick="switchTab(\'NEW_ITEM\')">9.+उत्पाद</button>',
    '<button type="button" id="btn-REPAIR_JOB" class="tab-btn" onclick="switchTab(\'REPAIR_JOB\')">10.रिपेयर</button>',
    '<button type="button" id="btn-STOCK_SYNC" class="tab-btn" onclick="switchTab(\'STOCK_SYNC\')">11.स्टॉक/सीरियल</button>',
    '</div>',

    '<div id="form-LOOKUP" class="panel active"><div class="autofill-box"><label>🔎 मास्टर डेटाबेस खोज (नाम, मोबाइल, सीरियल नं., जॉब ID, SKU या ऑर्डर ID):</label><input type="text" id="global-search" placeholder="यहाँ टाइप करें..." oninput="runMasterLookup()"></div><div id="lookup-results"></div></div>',

    '<form id="form-SALE" class="panel" onsubmit="submitForm(event,\'SALE\')"><div class="autofill-box"><label>⚡ पुराना ग्राहक खोजें:</label><input type="text" list="customer-list" id="sale-cust-search" placeholder="मोबाइल या नाम..." onchange="autoFillSaleCustomer()"></div><div class="row2"><div class="field"><label>तारीख *</label><input type="date" name="date" value="' + today + '" required></div><div class="field"><label>बिल नंबर *</label><input type="text" name="invoiceNo" required></div></div><div class="row2"><div class="field"><label>ग्राहक का नाम *</label><input type="text" name="customerName" id="sale-cname" required></div><div class="field"><label>ऑर्डर ID</label><input type="text" name="orderId"></div></div><div class="row2"><div class="field"><label>मोबाइल (10 अंक) *</label><input type="tel" name="mobile" id="sale-mob" maxlength="10" required></div><div class="field"><label>राज्य</label><select name="state"><option>Madhya Pradesh</option><option>Uttar Pradesh</option><option>Rajasthan</option><option>Maharashtra</option><option>Delhi</option><option>Chhattisgarh</option><option>Bihar</option><option>Gujarat</option></select></div></div><div class="field"><label>वाद्ययंत्र / मरम्मत सेवा *</label><select name="sku" id="sale-sku" onchange="onSaleItemChange()" required>' + masterOptions + '</select><div id="sale-item-badge" class="badge-info"></div></div><input type="hidden" name="itemName" id="sale-item-name"><div class="row2"><div class="field"><label>विक्रेता / स्वामी</label><input type="text" name="sellerCode" id="sale-seller" value="TDV" oninput="refreshSaleSerialPreview()"></div><div class="field"><label>सीरियल / बैच नं.</label><input type="text" name="serialNo" id="sale-serial"></div></div><div class="row2"><div class="field"><label>मात्रा *</label><input type="number" name="qty" id="sale-qty" value="1" min="1" oninput="recalcSaleTotal()" required></div><div class="field"><label>इकाई दर (₹) *</label><input type="number" name="unitPrice" id="sale-rate" oninput="recalcSaleTotal()" required></div></div><div class="row2"><div class="field"><label>छूट (₹)</label><input type="number" name="discount" id="sale-disc" value="0" min="0" oninput="recalcSaleTotal()"></div><div class="field"><label>प्राप्त राशि (₹) *</label><input type="number" name="amountReceived" id="sale-received" value="0" min="0" required></div></div><div class="row2"><div class="field"><label>भुगतान माध्यम</label><select name="paymentMode"><option>UPI</option><option>Cash</option><option>Bank</option></select></div><div class="field"><label>ग्राहक GSTIN</label><input type="text" name="gstin" id="sale-gstin"></div></div><button type="submit" class="save-btn">💾 1. बिक्री व वारंटी सेव करें</button></form>',

    '<form id="form-PURCHASE" class="panel" onsubmit="submitForm(event,\'PURCHASE\')"><div class="row2"><div class="field"><label>तारीख *</label><input type="date" name="date" value="' + today + '" required></div><div class="field"><label>खरीद बिल नं. *</label><input type="text" name="billNo" required></div></div><div class="field"><label>सप्लायर चुनें *</label><select name="supplierId" id="pur-sup" onchange="onPurSupChange()" required>' + supOptions + '</select><div id="pur-sup-badge" class="badge-info"></div></div><input type="hidden" name="supplierName" id="pur-sup-name"><div class="field"><label>सामान / आइटम चुनें *</label><select name="sku" id="pur-sku" onchange="onPurItemChange()" required>' + invOptions + '</select></div><input type="hidden" name="itemName" id="pur-item-name"><div class="row2"><div class="field"><label>श्रेणी</label><select name="category" id="pur-cat"><option>Raw Material</option><option>Finished Goods</option><option>Spare Parts</option><option>Packaging</option><option>Wood</option><option>Reed</option><option>Parts</option><option>Pkg</option></select></div><div class="field"><label>इकाई</label><input type="text" name="unit" id="pur-unit" value="set" required></div></div><div class="row2"><div class="field"><label>मात्रा *</label><input type="number" name="qty" value="1" min="1" required></div><div class="field"><label>कर-पूर्व लागत (₹) *</label><input type="number" name="taxable" value="0" min="0" required></div></div><div class="row2"><div class="field"><label>GST राशि (₹)</label><input type="number" name="gst" value="0" min="0"></div><div class="field"><label>भाड़ा (₹)</label><input type="number" name="transport" value="0" min="0"></div></div><div class="row2"><div class="field"><label>भुगतान राशि (₹) *</label><input type="number" name="amountPaid" value="0" min="0" required></div><div class="field"><label>भुगतान माध्यम *</label><select name="paymentMode"><option>Bank</option><option>UPI</option><option>Cash</option></select></div></div><div class="row2"><div class="field"><label>ITC पात्रता</label><select name="itcEligibility"><option value="Exempt">Exempt</option><option value="Common">Common</option><option value="Eligible">Eligible</option><option value="Blocked">Blocked</option></select></div><div class="field"><label>सप्लायर GSTIN</label><input type="text" name="gstin" id="pur-gstin"></div></div><button type="submit" class="save-btn">💾 2. खरीद सेव करें</button></form>',

    '<form id="form-EXPENSE" class="panel" onsubmit="submitForm(event,\'EXPENSE\')"><div class="row2"><div class="field"><label>तारीख *</label><input type="date" name="date" value="' + today + '" required></div><div class="field"><label>वाउचर नं. *</label><input type="text" name="voucher" required></div></div><div class="field"><label>खर्च श्रेणी *</label><select name="category"><option>Courier</option><option>Electricity</option><option>Salary</option><option>Tools</option><option>Shop Maintenance</option><option>Marketing</option><option>Misc</option></select></div><div class="field"><label>विवरण *</label><input type="text" name="description" required></div><div class="field"><label>किसे भुगतान किया</label><input type="text" name="paidTo"></div><div class="row2"><div class="field"><label>मूल राशि (₹) *</label><input type="number" name="amount" min="1" required></div><div class="field"><label>GST (₹)</label><input type="number" name="gst" value="0" min="0"></div></div><div class="row2"><div class="field"><label>भुगतान माध्यम</label><select name="paymentMode"><option>UPI</option><option>Cash</option><option>Bank</option></select></div><div class="field"><label>ITC पात्रता</label><select name="itcEligibility"><option value="None">None</option><option value="Common">Common</option><option value="Eligible">Eligible</option><option value="Blocked">Blocked</option></select></div></div><div class="field"><label>नोट्स</label><input type="text" name="notes"></div><button type="submit" class="save-btn">💾 3. खर्च सेव करें</button></form>',

    '<form id="form-PRODUCTION" class="panel" onsubmit="submitForm(event,\'PRODUCTION\')"><div class="row2"><div class="field"><label>बैच / जॉब ID *</label><input type="text" name="jobId" required></div><div class="field"><label>शुरू तारीख *</label><input type="date" name="date" value="' + today + '" required></div></div><div class="field"><label>वाद्ययंत्र / कार्य चुनें *</label><select name="sku" id="prod-sku" onchange="onProdItemChange()" required>' + masterOptions + '</select><div id="prod-item-badge" class="badge-info"></div></div><input type="hidden" name="itemName" id="prod-item-name"><div class="row2"><div class="field"><label>मात्रा *</label><input type="number" name="qty" value="1" min="1" required></div><div class="field"><label>कारीगर / विक्रेता</label><input type="text" name="assignedTo" id="prod-assigned" value="TDV"></div></div><div class="row2"><div class="field"><label>पूर्ण तिथि</label><input type="date" name="completionDate"></div><div class="field"><label>कार्य स्थिति *</label><select name="workStatus"><option value="WIP">WIP</option><option value="Completed">Completed</option><option value="Hold">Hold</option></select></div></div><div class="row2"><div class="field"><label>Tuning & Air-Seal QC</label><select name="qualityCheck"><option>Passed</option><option>Pending</option></select></div><div class="field"><label>नोट्स</label><input type="text" name="notes"></div></div><div class="field"><label>गुप्त मार्क व पहचान नोट्स</label><input type="text" name="hiddenMark" id="prod-mark"></div><button type="submit" class="save-btn">💾 4. उत्पादन व सीरियल सेव करें</button></form>',

    '<form id="form-CRM" class="panel" onsubmit="submitForm(event,\'CRM\')"><div class="row2"><div class="field"><label>तारीख *</label><input type="date" name="date" value="' + today + '" required></div><div class="field"><label>ग्राहक ID</label><input type="text" name="customerId"></div></div><div class="row2"><div class="field"><label>ग्राहक नाम *</label><input type="text" name="customerName" required></div><div class="field"><label>मोबाइल (10 अंक) *</label><input type="tel" name="mobile" maxlength="10" required></div></div><div class="row2"><div class="field"><label>शहर / राज्य *</label><input type="text" name="cityState" value="Panna, MP" required></div><div class="field"><label>श्रेणी</label><select name="customerType"><option>Musician</option><option>Bhajan Mandali</option><option>Temple</option><option>Teacher</option><option>Individual</option><option>School</option><option>Dealer</option></select></div></div><div class="field"><label>इच्छुक वाद्ययंत्र / सेवा *</label><select name="interestedItem" id="crm-sku" onchange="onCrmItemChange()" required>' + masterOptions + '</select></div><div class="row2"><div class="field"><label>बताया गया मूल्य (₹)</label><input type="number" name="quotedPrice" id="crm-price" value="0" min="0"></div><div class="field"><label>स्थिति *</label><select name="inquiryStatus"><option>Hot</option><option>Follow-up</option><option>Converted</option><option>Lost</option></select></div></div><div class="row2"><div class="field"><label>फॉलो-अप तारीख</label><input type="date" name="followUpDate"></div><div class="field"><label>नोट्स</label><input type="text" name="notes"></div></div><button type="submit" class="save-btn">💾 5. ग्राहक पूछताछ सेव करें</button></form>',

    '<form id="form-ORDER_UPDATE" class="panel" onsubmit="submitForm(event,\'ORDER_UPDATE\')"><div class="field"><label>ऑर्डर चुनें (Order ID) *</label><select name="orderId" id="ord-id" onchange="onOrderSelectChange()" required>' + orderOptions + '</select><div id="ord-info-badge" class="badge-info"></div></div><div class="row2"><div class="field"><label>प्राप्त सत्यापित राशि (₹)</label><input type="number" name="advancePaid" id="ord-adv" min="0"></div><div class="field"><label>भुगतान स्थिति</label><select name="paymentStatus" id="ord-pay"><option value="PAYMENT_REVIEW">PAYMENT_REVIEW</option><option value="VERIFIED">VERIFIED</option></select></div></div><div class="row2"><div class="field"><label>डिलीवरी स्थिति</label><select name="fulfillmentStatus" id="ord-fulfill"><option value="">-- न बदलें --</option><option>PAYMENT_REVIEW</option><option>READY_FOR_PROCESSING</option><option>Booked</option><option>Pending Dispatch</option><option>Packed</option><option>Dispatched</option><option>Delivered</option><option>Cancelled</option></select></div><div class="field"><label>Delhivery ट्रैकिंग नं.</label><input type="text" name="trackingNo" id="ord-trk"></div></div><div class="row2"><div class="field"><label>रिटर्न स्थिति</label><select name="returnStatus" id="ord-ret"><option value="">-- न बदलें --</option><option>None</option><option>Requested</option><option>Received at Workshop</option><option>Returned</option><option>Completed</option></select></div><div class="field"><label>रिफंड राशि (₹)</label><input type="number" name="refundAmount" id="ord-refamt" value="0" min="0"></div></div><div class="row2"><div class="field"><label>रिटर्न कारण</label><input type="text" name="returnReason" id="ord-retreason"></div><div class="field"><label>रिफंड मोड व संदर्भ ID</label><input type="text" name="refundModeRef" id="ord-refid"></div></div><div class="row2"><div class="field"><label>विक्रेता कोड / नाम</label><input type="text" name="sellerCode" id="ord-seller" value="TDV"></div><div class="field"><label>डिस्पैच सीरियल</label><input type="text" name="dispatchedSerial" id="ord-serial"></div></div><div class="field"><label>डिलीवरी तारीख व विवरण</label><input type="text" name="deliveryRemarks" id="ord-rem"></div><button type="submit" class="save-btn">💾 6. ऑर्डर, रिटर्न व रिफंड अपडेट करें</button></form>',

    '<form id="form-SUPPLIER" class="panel" onsubmit="submitForm(event,\'SUPPLIER\')"><div class="row2"><div class="field"><label>सप्लायर ID</label><input type="text" name="supplierId"></div><div class="field"><label>शहर / राज्य *</label><input type="text" name="cityState" required></div></div><div class="field"><label>सप्लायर फर्म नाम *</label><input type="text" name="supplierName" required></div><div class="field"><label>संपर्क व्यक्ति व मोबाइल *</label><input type="text" name="contactPerson" required></div><div class="row2"><div class="field"><label>कच्चा माल प्रकार *</label><select name="materialSupplied"><option>Wood</option><option>Reeds</option><option>Puda & Hardware</option><option>Puda</option><option>Hardware</option><option>Packaging</option><option>Instruments</option></select></div><div class="field"><label>भुगतान शर्तें</label><select name="paymentTerms"><option>Advance</option><option>Credit</option></select></div></div><div class="row2"><div class="field"><label>मानक दर नोट्स</label><input type="text" name="rateNotes"></div><div class="field"><label>सप्लायर GSTIN</label><input type="text" name="supplierGstin"></div></div><div class="row2"><div class="field"><label>क्वालिटी रेटिंग (1-5)</label><input type="number" name="qualityRating" value="5" min="1" max="5"></div><div class="field"><label>डिलीवरी समय (दिन)</label><input type="number" name="deliveryDays" value="5" min="1"></div></div><div class="field"><label>अंतिम खरीद तारीख</label><input type="date" name="lastPurchaseDate" value="' + today + '"></div><button type="submit" class="save-btn">💾 7. सप्लायर सेव करें</button></form>',

    '<form id="form-CASHFLOW" class="panel" onsubmit="submitForm(event,\'CASHFLOW\')"><div class="field"><label>महीना चुनें (FY 2026-27) *</label><select name="monthRow" required><option value="2">अप्रैल 2026</option><option value="3">मई 2026</option><option value="4">जून 2026</option><option value="5">जुलाई 2026</option><option value="6">अगस्त 2026</option><option value="7">सितंबर 2026</option><option value="8">अक्टूबर 2026</option><option value="9" selected>नवंबर 2026</option><option value="10">दिसंबर 2026</option><option value="11">जनवरी 2027</option><option value="12">फरवरी 2027</option><option value="13">मार्च 2027</option></select></div><div class="field"><label>मालिक आहरण (₹)</label><input type="number" name="ownerWithdrawal" value="0" min="0"></div><div class="row2"><div class="field"><label>तिजोरी नकद</label><input type="number" name="cashInHand" min="0"></div><div class="field"><label>HDFC बैंक बैलेंस</label><input type="number" name="hdfcBalance" min="0"></div></div><div class="field"><label>मासिक वित्तीय नोट्स</label><input type="text" name="notes"></div><button type="submit" class="save-btn">💾 8. मासिक विवरण अपडेट करें</button></form>',

    '<form id="form-NEW_ITEM" class="panel" onsubmit="submitForm(event,\'NEW_ITEM\')"><div class="autofill-box"><div class="badge-info">✨ नया आइटम Item_Master, Inventory, Website_Catalog और Zoho_Import में जुड़ता है।</div></div><div class="row2"><div class="field"><label>नया SKU कोड *</label><input type="text" name="sku" id="ni-sku" oninput="onNewItemSkuChange()" required></div><div class="field"><label>आइटम प्रकार *</label><select name="itemType" id="ni-type" onchange="onNewItemTypeChange()"><option value="Product">Product</option><option value="Service">Service</option><option value="Raw Material">Raw Material</option><option value="Packaging">Packaging</option></select></div></div><div class="field"><label>उत्पाद / सेवा का पूरा नाम *</label><input type="text" name="itemName" required></div><div class="row2"><div class="field"><label>श्रेणी *</label><select name="category"><option>Harmonium</option><option>Dholak</option><option>Tabla</option><option>Flute</option><option>Jheeka</option><option>Khartal</option><option>Manjeera</option><option>Damru</option><option>Dafli</option><option>Ghungroo</option><option>Keyboard</option><option>Accessories</option><option>Repair Service</option><option>Raw Material</option></select></div><div class="field"><label>स्रोत</label><select name="source"><option>In-House Artisan</option><option>In-House / Supplier</option><option>Supplier</option></select></div></div><div class="row2"><div class="field"><label>HSN / SAC कोड *</label><input type="text" name="hsnCode" id="ni-hsn" value="92030090" required></div><div class="field"><label>GST दर (%) *</label><select name="gstRate" id="ni-gst" onchange="recalcNewItemPreview()"><option value="0%">0%</option><option value="18%">18%</option><option value="5%">5%</option><option value="12%">12%</option></select></div></div><div class="row2"><div class="field"><label>बेस लागत (₹) *</label><input type="number" name="baseCost" id="ni-base" value="5000" min="0" oninput="recalcNewItemPreview()" required></div><div class="field"><label>भाड़ा लागत (₹)</label><input type="number" name="transportCost" id="ni-trans" value="500" min="0" oninput="recalcNewItemPreview()"></div></div><div class="row2"><div class="field"><label>मार्कअप %</label><input type="text" name="markupPct" id="ni-markup" value="50%" oninput="recalcNewItemPreview()"></div><div class="field"><label>राउंडिंग (₹)</label><input type="number" name="roundingFactor" id="ni-round" value="100" min="1" oninput="recalcNewItemPreview()"></div></div><div id="ni-price-preview" class="badge-info" style="margin-bottom:7px;background:#e8f7ee;padding:5px;border-radius:4px;color:#0b6b36;"></div><div class="row2"><div class="field"><label>MRP मूल्य (₹)</label><input type="number" name="mrpPrice" id="ni-mrp" value="10000" min="0"></div><div class="field"><label>वज़न ग्राम में</label><input type="number" name="weightGrams" id="ni-weight" value="9000" min="0"></div></div><div class="row2" id="ni-stock-row"><div class="field"><label>प्रारंभिक स्टॉक</label><input type="number" name="openingStock" value="1" min="0"></div><div class="field"><label>री-ऑर्डर स्तर</label><input type="number" name="reorderLevel" value="1" min="0"></div></div><div class="row2"><div class="field"><label>विक्रेता / स्वामी</label><input type="text" name="sellerCode" id="ni-seller" value="TDV"></div><div class="field"><label>स्थिति</label><select name="productStatus"><option>Active</option><option>Out of Stock</option><option>Hidden</option></select></div></div><div class="field"><label>वेबसाइट Page Slug</label><input type="text" name="pageSlug" id="ni-slug"></div><div class="field"><label>मुख्य फोटो लिंक</label><input type="text" name="mainImageUrl"></div><div class="field"><label>गैलरी फोटो लिंक</label><input type="text" name="galleryImagesUrl"></div><div class="field"><label>YouTube वीडियो लिंक</label><input type="text" name="videoUrl" value="https://www.youtube.com/@vishwakarmamusicals"></div><div class="field"><label>सब-टाइटल</label><input type="text" name="productSubtitle"></div><div class="field"><label>संक्षिप्त विवरण *</label><textarea name="shortDesc" required></textarea></div><div class="field"><label>मुख्य विशेषताएँ</label><input type="text" name="keyFeatures"></div><div class="field"><label>स्पेसिफिकेशन</label><input type="text" name="specifications"></div><div class="field"><label>विस्तृत विवरण</label><textarea name="detailedDesc"></textarea></div><div class="field"><label>उपयोग एवं लाभ</label><textarea name="usesBenefits"></textarea></div><button type="submit" class="save-btn">🚀 9. चारों टैब्स में नया उत्पाद / सेवा जोड़ें</button></form>',

    '<form id="form-REPAIR_JOB" class="panel" onsubmit="submitForm(event,\'REPAIR_JOB\')"><div class="autofill-box"><label>🛠️ मौजूदा रिपेयर जॉब चुनें:</label><select id="rep-select" onchange="onRepairSelectChange()">' + repairOptions + '</select></div><div class="row2"><div class="field"><label>जॉब ID *</label><input type="text" name="jobId" id="rep-jobId" required></div><div class="field"><label>कार्य स्थिति *</label><select name="workStatus" id="rep-status"><option value="Received">Received</option><option value="In Progress">In Progress</option><option value="Ready">Ready</option><option value="Delivered">Delivered</option></select></div></div><div class="row2"><div class="field"><label>ग्राहक नाम *</label><input type="text" name="customerName" id="rep-cname" required></div><div class="field"><label>मोबाइल (10 अंक) *</label><input type="tel" name="mobile" id="rep-mob" maxlength="10" required></div></div><div class="field"><label>पता</label><input type="text" name="address" id="rep-addr"></div><div class="field"><label>वाद्ययंत्र व SKU *</label><input type="text" name="instrumentSku" id="rep-inst" required></div><div class="field"><label>मरम्मत / ट्यूनिंग कार्य *</label><input type="text" name="workRequired" id="rep-work" required></div><div class="row2"><div class="field"><label>अनुमानित शुल्क (₹)</label><input type="number" name="estimatedCost" id="rep-est" value="0" min="0"></div><div class="field"><label>एडवांस प्राप्त (₹)</label><input type="number" name="advancePaid" id="rep-adv" value="0" min="0"></div></div><div class="row2"><div class="field"><label>संभावित तिथि</label><input type="date" name="promisedDate" id="rep-prom"></div><div class="field"><label>वापसी तिथि</label><input type="date" name="deliveredDate" id="rep-del"></div></div><div class="row2"><div class="field"><label>अंतिम भुगतान (₹)</label><input type="number" name="finalPaymentReceived" id="rep-paid" min="0"></div><div class="field"><label>शेष बकाया (₹)</label><input type="number" name="finalBalanceDue" id="rep-bal" min="0"></div></div><button type="submit" class="save-btn">💾 10. रिपेयर जॉब सेव / अपडेट करें</button></form>',

    '<form id="form-STOCK_SYNC" class="panel" onsubmit="submitForm(event,\'STOCK_SYNC\')"><div class="autofill-box"><label>⚠️ कम स्टॉक अलर्ट आइटम:</label><div id="low-stock-chips"></div><div id="sync-item-badge" class="badge-info"></div></div><div class="field"><label>इन्वेंटरी आइटम चुनें *</label><select name="sku" id="sync-sku" onchange="onSyncItemChange()" required>' + invOptions + '</select></div><div class="row2"><div class="field"><label>नया Opening Stock</label><input type="number" name="newOpeningStock" id="sync-open" min="0"></div><div class="field"><label>नए सीरियल संख्या</label><input type="number" name="generateQty" id="sync-genqty" value="0" min="0"></div></div><div class="row2"><div class="field"><label>विक्रेता कोड</label><input type="text" name="sellerCode" id="sync-seller" value="TDV"></div><div class="field"><label>सप्लायर कोड</label><input type="text" name="supplierCode" id="sync-sup" value="INH"></div></div><div class="row2"><div class="field"><label>बढ़े स्टॉक से स्वतः सीरियल?</label><select name="autoFromDelta" id="sync-delta"><option value="yes">हाँ</option><option value="no">नहीं</option></select></div><div class="field"><label>लकड़ी / बैच नोट्स</label><input type="text" name="woodBatchNotes" id="sync-wood"></div></div><div class="field"><label>मिलान नोट्स</label><input type="text" name="notes" id="sync-notes"></div><button type="submit" class="save-btn">🔢 11. स्टॉक व सीरियल अपडेट करें</button></form>',

    '<div id="status-msg" class="msg"></div>',
    '<script>',
    'var DB = ' + bundleJson + ';',
    'function switchTab(type){ document.querySelectorAll(".tab-btn").forEach(function(b){ b.classList.remove("active"); }); document.querySelectorAll(".panel").forEach(function(p){ p.classList.remove("active"); }); var tb = document.getElementById("btn-"+type); if(tb) tb.classList.add("active"); document.getElementById("module-Select").value = type; var pn = document.getElementById("form-"+type); if(pn) pn.classList.add("active"); }',
    'function runMasterLookup(){ var q = document.getElementById("global-search").value.trim().toLowerCase(); var box = document.getElementById("lookup-results"); if(q.length < 2){ box.innerHTML = ""; return; } var out = ""; DB.masterItems.filter(function(i){ return (i.sku+" "+i.name).toLowerCase().indexOf(q)!==-1; }).slice(0,5).forEach(function(i){ out += "<div class=\\"search-card\\"><b>" + i.sku + "</b> - " + i.name + "</div>"; }); box.innerHTML = out || "कोई रिकॉर्ड नहीं मिला।"; }',
    'function onSaleItemChange(){ var sku = document.getElementById("sale-sku").value; var f = DB.masterItems.find(function(i){ return i.sku===sku; }); if(f){ document.getElementById("sale-rate").value = f.rate; document.getElementById("sale-item-name").value = f.name; recalcSaleTotal(); } }',
    'function recalcSaleTotal(){ var q = Number(document.getElementById("sale-qty").value)||1; var r = Number(document.getElementById("sale-rate").value)||0; document.getElementById("sale-received").value = q*r; }',
    'function submitForm(e, type){ e.preventDefault(); var data = { entryType: type }; new FormData(e.target).forEach(function(v,k){ data[k]=v; }); google.script.run.withSuccessHandler(function(res){ var m = document.getElementById("status-msg"); m.className="msg ok"; m.textContent=res; m.style.display="block"; }).saveSidebarEntry(data); }',
    '</script></body></html>'
  ].join("\n");
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (String(params.action || "").trim() === "statusLookup") return handleSafeCustomerStatusLookup_(params);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var webSheet = ss.getSheetByName("Website_Catalog");
    if (!webSheet || webSheet.getLastRow() < 2) return jsonStatusResponse_({ status: "ok", items: [] });
    var rows = webSheet.getDataRange().getDisplayValues();
    var headers = rows[0];
    var items = [];
    for (var i = 1; i < rows.length; i++) {
      var obj = {};
      for (var c = 0; c < headers.length; c++) obj[headers[c]] = sanitizeBrandText_(rows[i][c]);
      var skuVal = obj["SKU Code"] || obj["SKU"] || "";
      var stVal = String(obj["Product_Status"] || obj["Status"] || "active").toLowerCase();
      if (skuVal && stVal === "active") items.push(obj);
    }
    return jsonStatusResponse_({ status: "ok", items: items });
  } catch (err) {
    return jsonStatusResponse_({ status: "error", message: err.toString() });
  }
}

function handleSafeCustomerStatusLookup_(params) {
  var rawId = String(params.lookupId || params.id || "").trim().toUpperCase();
  var rawLast4 = String(params.mobileLast4 || params.mobile || "").replace(/\D/g, "").slice(-4);
  if (!rawId || rawLast4.length !== 4) {
    return jsonStatusResponse_({ found: false, message: "दिए गए ID और मोबाइल के अंतिम 4 अंकों से कोई रिकॉर्ड मेल नहीं खाया। सहायता के लिए +91 97550 88022 पर कॉल करें।" });
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var repairData = lookupRepairRecord_(ss, rawId, rawLast4);
  if (repairData) return jsonStatusResponse_({ found: true, recordType: "repair", data: repairData });
  var orderData = lookupOrderRecord_(ss, rawId, rawLast4);
  if (orderData) return jsonStatusResponse_({ found: true, recordType: "order", data: orderData });
  var invoiceData = lookupInvoiceRecord_(ss, rawId, rawLast4);
  if (invoiceData) return jsonStatusResponse_({ found: true, recordType: "invoice", data: invoiceData });
  return jsonStatusResponse_({ found: false, message: "दिए गए ID और मोबाइल के अंतिम 4 अंकों से कोई रिकॉर्ड मेल नहीं खाया। सहायता के लिए +91 97550 88022 पर कॉल करें।" });
}

function lookupRepairRecord_(ss, targetId, targetLast4) {
  var sheet = ss.getSheetByName("Workshop_Repair_Register");
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function(h) { return String(h || "").trim(); });
  var idxJob = findStatusHeaderIndex_(headers, ["Job ID"]), idxMob = findStatusHeaderIndex_(headers, ["Mobile Number"]),
      idxInst = findStatusHeaderIndex_(headers, ["Instrument Name & SKU"]), idxEst = findStatusHeaderIndex_(headers, ["Estimated Cost (₹)"]),
      idxAdv = findStatusHeaderIndex_(headers, ["Advance Paid (₹)"]), idxPromised = findStatusHeaderIndex_(headers, ["Promised Completion Date"]),
      idxStatus = findStatusHeaderIndex_(headers, ["Work Status"]), idxDeliv = findStatusHeaderIndex_(headers, ["Delivered Date"]),
      idxBal = findStatusHeaderIndex_(headers, ["Final Balance Due (₹)"]);
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var jobId = String(row[idxJob] || "").trim().toUpperCase();
    if (jobId && jobId === targetId && last4Digits_(row[idxMob]) === targetLast4) {
      return { id: jobId, instrument: sanitizeBrandText_(idxInst >= 0 ? String(row[idxInst] || "").trim() : ""), workStatus: idxStatus >= 0 ? String(row[idxStatus] || "Received").trim() : "Received", promisedDate: idxPromised >= 0 ? formatStatusDate_(row[idxPromised]) : "", deliveredDate: idxDeliv >= 0 ? formatStatusDate_(row[idxDeliv]) : "", estimatedCost: idxEst >= 0 ? String(row[idxEst] || "0").trim() : "0", advancePaid: idxAdv >= 0 ? String(row[idxAdv] || "0").trim() : "0", balanceDue: idxBal >= 0 ? String(row[idxBal] || "₹0").trim() : "₹0", policyNote: "मरम्मत व ट्यूनिंग के लिए अमानगंज कार्यशाला में स्वयं आना अनिवार्य है।" };
    }
  }
  return null;
}

function lookupOrderRecord_(ss, targetId, targetLast4) {
  var sheet = ss.getSheetByName("Orders_Payments");
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function(h) { return String(h || "").trim(); });
  var idxOrd = findStatusHeaderIndex_(headers, ["Order ID"]), idxMob = findOrderMobileIndex_(headers),
      idxItems = findOrderItemSummaryIndex_(headers), idxTot = findStatusHeaderIndex_(headers, ["Total Amount (₹)"]),
      idxBal = findStatusHeaderIndex_(headers, ["Balance Due (₹)"]), idxPay = findStatusHeaderIndex_(headers, ["Payment Status"]),
      idxFulfill = findStatusHeaderIndex_(headers, ["Fulfillment Status"]), idxRet = findStatusHeaderIndex_(headers, ["Return Status"]),
      idxRefAmt = findStatusHeaderIndex_(headers, ["Refund Amount (₹)"]), idxRefMode = headers.length > 23 ? 23 : findStatusHeaderIndex_(headers, ["Refund Mode & Ref ID"]),
      idxTrk = headers.length > 24 ? 24 : findStatusHeaderIndex_(headers, ["Courier Tracking No"]), idxDelivRem = headers.length > 25 ? 25 : findStatusHeaderIndex_(headers, ["Delivery Date & Remarks"]),
      idxDispSerial = headers.length > 26 ? 26 : findStatusHeaderIndex_(headers, ["Dispatched Serial / Job No"]);
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var oid = String(row[idxOrd] || "").trim().toUpperCase();
    if (oid && oid === targetId && last4Digits_(row[idxMob]) === targetLast4) {
      return { id: oid, itemsSummary: sanitizeBrandText_(idxItems >= 0 ? String(row[idxItems] || "").trim() : ""), totalAmount: idxTot >= 0 ? String(row[idxTot] || "0").trim() : "0", balanceDue: idxBal >= 0 ? String(row[idxBal] || "0").trim() : "0", paymentStatus: idxPay >= 0 ? String(row[idxPay] || "PAYMENT_REVIEW").trim() : "PAYMENT_REVIEW", fulfillmentStatus: idxFulfill >= 0 ? String(row[idxFulfill] || "PAYMENT_REVIEW").trim() : "PAYMENT_REVIEW", returnStatus: idxRet >= 0 ? String(row[idxRet] || "None").trim() : "None", refundAmount: idxRefAmt >= 0 ? String(row[idxRefAmt] || "0").trim() : "0", refundRef: sanitizeBrandText_(idxRefMode >= 0 ? String(row[idxRefMode] || "").trim() : ""), courierTrackingNo: idxTrk >= 0 ? String(row[idxTrk] || "").trim() : "", deliveryRemarks: sanitizeBrandText_(idxDelivRem >= 0 ? String(row[idxDelivRem] || "").trim() : ""), dispatchedSerialNo: idxDispSerial >= 0 ? String(row[idxDispSerial] || "").trim() : "", policyNote: "कूरियर शिपिंग केवल नए वाद्य यंत्रों की खरीद पर लागू है।" };
    }
  }
  return null;
}

function lookupInvoiceRecord_(ss, targetId, targetLast4) {
  var sheet = ss.getSheetByName("Sales_Register");
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function(h) { return String(h || "").trim(); });
  var idxInv = findStatusHeaderIndex_(headers, ["Invoice No"]), idxMob = findStatusHeaderIndex_(headers, ["Mobile"]),
      idxProd = findStatusHeaderIndex_(headers, ["Product / Service"]), idxTot = findStatusHeaderIndex_(headers, ["Total Amount (₹)"]),
      idxBal = findStatusHeaderIndex_(headers, ["Balance Due (₹)"]), idxPay = findStatusHeaderIndex_(headers, ["Payment Status"]);
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var inv = String(row[idxInv] || "").trim().toUpperCase();
    if (inv && inv === targetId && last4Digits_(row[idxMob]) === targetLast4) {
      return { id: inv, itemsSummary: sanitizeBrandText_(idxProd >= 0 ? String(row[idxProd] || "").trim() : ""), totalAmount: idxTot >= 0 ? String(row[idxTot] || "0").trim() : "0", balanceDue: idxBal >= 0 ? String(row[idxBal] || "0").trim() : "0", paymentStatus: idxPay >= 0 ? String(row[idxPay] || "").trim() : "", fulfillmentStatus: "Completed / Billed", returnStatus: "Check with Workshop", refundAmount: "0", refundRef: "", courierTrackingNo: "", deliveryRemarks: "", policyNote: "सहायता के लिए +91 97550 88022 पर कॉल करें।" };
    }
  }
  return null;
}

function findStatusHeaderIndex_(headers, names) {
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toLowerCase();
    for (var j = 0; j < names.length; j++) {
      if (h === names[j].toLowerCase() || h.indexOf(names[j].toLowerCase()) === 0) return i;
    }
  }
  return -1;
}

function findOrderMobileIndex_(headers) {
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toLowerCase();
    if (h.indexOf("मोबाइल") >= 0 || h.indexOf("mobile") >= 0) return i;
  }
  return -1;
}

function findOrderItemSummaryIndex_(headers) {
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toLowerCase();
    if (h.indexOf("चुने गए प्रत्येक वाद्ययंत्र") >= 0 || h.indexOf("कौन-सा वाद्ययंत्र") >= 0) return i;
  }
  return -1;
}

function last4Digits_(val) {
  var d = String(val || "").replace(/\D/g, "");
  return d.length >= 4 ? d.slice(-4) : "";
}

function formatStatusDate_(val) {
  if (!val) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, Session.getScriptTimeZone() || "Asia/Kolkata", "yyyy-MM-dd");
  }
  return String(val).trim();
}

function jsonStatusResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function normalizeWebOrderItems_(payload, itemSheet) {
  var rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0 && payload.sku) rawItems = [{ sku: payload.sku, name: payload.selectedItem || payload.sku, qty: payload.qty || 1 }];
  if (rawItems.length === 0) throw new Error("कार्ट में कोई मान्य वाद्य यंत्र नहीं मिला");
  var bySku = {};
  rawItems.forEach(function(item) {
    var sku = String(item && item.sku || "").trim().toUpperCase();
    var qty = Number(item && item.qty || 0);
    if (!/^[A-Z0-9._-]+$/.test(sku)) throw new Error("अमान्य SKU Code");
    if (!Number.isFinite(qty) || qty < 1 || qty > (CONFIG.MAX_ORDER_QTY_PER_SKU || 25) || Math.floor(qty) !== qty) throw new Error("अमान्य मात्रा");
    bySku[sku] = (bySku[sku] || 0) + qty;
    if (bySku[sku] > (CONFIG.MAX_ORDER_QTY_PER_SKU || 25)) throw new Error("किसी SKU की अधिकतम मात्रा सीमा पार हो गई");
  });
  var normalized = Object.keys(bySku).map(function(sku) { return { sku: sku, qty: bySku[sku] }; });
  var info = getProductPriceAndWeight(itemSheet, normalized.map(function(item) { return item.sku; }).join(","), 1, normalized);
  if (info.lineItems.length !== normalized.length) throw new Error("कैटलॉग में एक या अधिक SKU उपलब्ध नहीं हैं");
  return normalized;
}

function doPost(e) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    var payload = JSON.parse(e.postData.contents || "{}");
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var orderSheet = ss.getSheetByName("Orders_Payments");
    var itemSheet = ss.getSheetByName("Item_Master");
    if (!orderSheet || !itemSheet) throw new Error("Orders_Payments या Item_Master शीट उपलब्ध नहीं है");
    var idempotencyKey = String(payload.idempotencyKey || "").trim().replace(/[^A-Za-z0-9._:-]/g, "").slice(0, 120);
    if (!idempotencyKey) idempotencyKey = "legacy-" + Utilities.getUuid();
    var idemProp = "WEB_ORDER_IDEMPOTENCY_" + idempotencyKey;
    var previous = PropertiesService.getScriptProperties().getProperty(idemProp);
    if (previous) return jsonStatusResponse_(JSON.parse(previous));

    var customerName = preventFormulaInjection_(String(payload.customerName || "").trim());
    var mobile = String(payload.phone || payload.mobile || "").replace(/\D/g, "");
    var address = preventFormulaInjection_(String(payload.address || "").trim());
    var deliveryPin = String(payload.pincode || "").replace(/\D/g, "");
    if (!customerName || !/^\d{10}$/.test(mobile) || !/^\d{6}$/.test(deliveryPin) || !address) throw new Error("ग्राहक नाम, 10 अंकों का मोबाइल, 6 अंकों का पिनकोड और पता आवश्यक है");
    var normalizedItems = normalizeWebOrderItems_(payload, itemSheet);
    var itemInfo = getProductPriceAndWeight(itemSheet, normalizedItems.map(function(item) { return item.sku; }).join(","), 1, normalizedItems);
    var itemSummary = itemInfo.lineItems.map(function(li) { return li.name + " x " + li.quantity; }).join(", ");
    var skuSummary = itemInfo.lineItems.map(function(li) { return li.sku; }).join(", ");
    var totalQty = itemInfo.lineItems.reduce(function(sum, li) { return sum + li.quantity; }, 0);
    var qtyDetails = itemInfo.lineItems.map(function(li) { return li.name + " x " + li.quantity; }).join(" | ");
    var row = findFirstEmptyRow_(orderSheet, 1, 2);
    applyRow2Formulas_(orderSheet, row);
    var ts = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
    var paymentMode = preventFormulaInjection_(String(payload.paymentMode || "UPI / Bank Transfer").trim());
    var notes = preventFormulaInjection_(String(payload.notes || "").trim());
    var customerCat = preventFormulaInjection_(String(payload.customerCategory || "Individual").trim());
    orderSheet.getRange(row, 1, 1, 13).setValues([[ts, customerName, mobile, address, deliveryPin, skuSummary, itemSummary, totalQty, qtyDetails, paymentMode, notes, customerCat, "Website Direct"]]);
    onFormSubmit({ range: orderSheet.getRange(row, 1), items: normalizedItems, hdfcUpiVerified: false });
    SpreadsheetApp.flush();
    var colOrderId = resolveHeaderColIndex_(orderSheet, ["Order ID"], 14);
    var colTotal = resolveHeaderColIndex_(orderSheet, ["Total Amount"], 15);
    var colPayStat = resolveHeaderColIndex_(orderSheet, ["Payment Status"], 18);
    var result = { status: "ok", orderId: orderSheet.getRange(row, colOrderId).getDisplayValue(), grandTotal: orderSheet.getRange(row, colTotal).getDisplayValue(), paymentStatus: orderSheet.getRange(row, colPayStat).getDisplayValue(), message: "ऑर्डर दर्ज है। भुगतान सत्यापन के बाद ही तैयारी या डिस्पैच होगा।" };
    PropertiesService.getScriptProperties().setProperty(idemProp, JSON.stringify(result));
    return jsonStatusResponse_(result);
  } catch (err) {
    return jsonStatusResponse_({ status: "error", message: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function enforceWorkflowGates(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  var sheetName = sheet.getName();
  var row = e.range.getRow();
  var col = e.range.getColumn();
  if (row < 2 || e.range.getNumRows() > 1 || e.range.getNumColumns() > 1) return;
  var newVal = String(e.range.getValue() || "").trim();
  if (newVal === "") return;
  var blockReason = "", recordId = "";
  if (sheetName === "Orders_Payments") {
    var cIdxOid = resolveHeaderColIndex_(sheet, ["Order ID"], 14) - 1;
    var cIdxBal = resolveHeaderColIndex_(sheet, ["Balance Due"], 17) - 1;
    var cIdxPay = resolveHeaderColIndex_(sheet, ["Payment Status"], 18) - 1;
    var cIdxFul = resolveHeaderColIndex_(sheet, ["Fulfillment Status"], 19);
    var cIdxTrk = resolveHeaderColIndex_(sheet, ["Courier Tracking"], 25) - 1;
    var cIdxRem = resolveHeaderColIndex_(sheet, ["Delivery Date & Remarks", "Remarks"], 26) - 1;
    var cIdxSer = resolveHeaderColIndex_(sheet, ["Dispatched Serial"], 27) - 1;
    var o = sheet.getRange(row, 1, 1, Math.max(sheet.getLastColumn(), 31)).getValues()[0];
    recordId = String(o[cIdxOid] || ("Row-" + row));
    var payStatus = String(o[cIdxPay] || "").trim().toUpperCase();
    var balDue = Number(o[cIdxBal]) || 0;
    var awbNo = String(o[cIdxTrk] || "").trim();
    var delDate = String(o[cIdxRem] || "").trim();
    var serialNo = String(o[cIdxSer] || "").trim();
    if (col === cIdxFul && /dispatch|ship|ready_for_processing/i.test(newVal)) {
      if (payStatus !== "VERIFIED") {
        blockReason = "बिना HDFC बैंक/UPI भुगतान सत्यापन (Payment Status = VERIFIED) के ऑर्डर आगे नहीं बढ़ाया जा सकता; इसे PAYMENT_REVIEW में रखें।";
      } else if (/dispatch|ship/i.test(newVal) && (balDue > 0 || !serialNo || !awbNo)) {
        blockReason = "पूर्ण भुगतान (Balance Due <= 0), सीरियल नंबर और Delhivery AWB के बिना ऑर्डर Dispatched नहीं हो सकता।";
      } else if (/deliver|complet/i.test(newVal) && (!awbNo || !delDate)) {
        blockReason = "डिलीवरी पूर्ण करने से पहले Delhivery AWB और डिलीवरी विवरण दर्ज होना अनिवार्य है।";
      }
    }
  }
  if (blockReason !== "") {
    e.range.setValue(e.oldValue !== undefined ? e.oldValue : "");
    logGateBlock_(e.source, sheetName, recordId, blockReason);
    try { SpreadsheetApp.getUi().alert("⛔ वर्कफ़्लो लॉक (पिछला चरण अधूरा है)", blockReason, SpreadsheetApp.getUi().ButtonSet.OK); }
    catch (err) { e.source.toast(blockReason, "⛔ वर्कफ़्लो लॉक", 8); }
  }
}

function logGateBlock_(ss, sheetName, recordId, reason) {
  var logSheet = ss.getSheetByName("Audit_Logs");
  if (!logSheet) return;
  var userEmail = CONFIG.OWNER_EMAIL;
  try { userEmail = Session.getActiveUser().getEmail() || CONFIG.OWNER_EMAIL; } catch (err) { userEmail = CONFIG.OWNER_EMAIL; }
  var auditId = "GATE-" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyyMMdd-HHmmss");
  logSheet.appendRow([auditId, new Date().toISOString(), userEmail, "GATE_BLOCKED", sheetName, recordId, reason]);
}
