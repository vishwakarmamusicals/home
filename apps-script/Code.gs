/**
 * VISHWAKARMA MUSICALS - MASTER BUSINESS SYSTEM (2026-27)
 * MASTER EXECUTION EDITION v10.0 (Optimized, Batched, Safe & 13-Panel Sidebar)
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
  TIMEZONE: "Asia/Kolkata",
  KNOWN_SELLERS: ["TDV", "HCV", "AV"],
  DEFAULT_SELLER: "TDV",
  DEFAULT_SUPPLIER_TAG: "INH",
  BACKUP_FOLDER_NAME: "01_Workbook_Backups",
  MAX_AUTO_BACKUPS: 30,
  MAX_ORDER_QTY_PER_SKU: 25,
  AUDIT_LOG_SHEET: "Audit_Logs",
  ERROR_LOG_SHEET: "Error_Command_Center",
  COURIER_SLABS: {
    LOCAL_PICKUP: 0,
    HEAVY_8KG_PLUS: 850,
    MEDIUM_4KG_TO_8KG: 550,
    LIGHT_UNDER_4KG: 180
  }
};

const DELHIVERY_TRACKING_DOC_BASE = "https://delhivery-express-api-doc.readme.io/";
const DELHIVERY_TRACKING_DOC_ENDPOINT = "reference/order-tracking-api";

const DELHIVERY_TRACKING_BASE_URL = "https://track.delhivery.com/";
const DELHIVERY_TRACKING_ENDPOINT = "api/v1/packages/";
const DELHIVERY_TRACKING_API_URL = DELHIVERY_TRACKING_BASE_URL + DELHIVERY_TRACKING_ENDPOINT;

// ============================================================================
// 1. MENU & INITIALIZATION
// ============================================================================
/**
 * Builds the custom Vishwakarma ERP menu and submenus when the spreadsheet opens.
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();

  var navigationMenu = ui.createMenu("🧭 त्वरित टैब नेविगेशन (Quick Navigation)")
    .addItem("📊 Report Center (रिपोर्ट कमांड सेंटर)", "openTabReportCenter")
    .addItem("📈 Executive Dashboard (मुख्य डैशबोर्ड)", "openTabExecutiveDashboard")
    .addItem("🛒 Orders & Payments (ऑर्डर एवं भुगतान)", "openTabOrdersPayments")
    .addItem("📦 Inventory (स्टॉक एवं सीरियल)", "openTabInventory")
    .addItem("🛠️ Workshop Repair Register (कार्यशाला रिपेयर)", "openTabWorkshopRepair")
    .addItem("🏦 HDFC Bank Statement (बैंक स्टेटमेंट)", "openTabHdfcBankStatement")
    .addSeparator()
    .addItem("🧾 Sales Register (बिक्री रजिस्टर)", "openTabSalesRegister")
    .addItem("📥 Purchase Register (खरीद रजिस्टर)", "openTabPurchaseRegister")
    .addItem("💹 Profit & Loss / Cash Flow (लाभ-हानि)", "openTabProfitLossCashFlow")
    .addItem("🚨 Error Command Center (त्रुटि केंद्र)", "openTabErrorCommandCenter");

  var operationsMenu = ui.createMenu("📦 स्टॉक, ऑर्डर एवं कार्यशाला (Operations)")
    .addItem("✅ PAYMENT_REVIEW ऑर्डर भुगतान सत्यापित करें", "verifyPendingOrderPayment")
    .addItem("⚠️ कम स्टॉक एवं री-ऑर्डर अलर्ट देखें", "showLowStockReorderReport")
    .addItem("🛠️ कार्यशाला रिपेयर जॉब्स एवं बकाया सारांश", "showWorkshopRepairSummary")
    .addItem("📧 दैनिक व्यापार सारांश ईमेल भेजें (Daily Digest)", "sendDailyBusinessDigestWithAlert")
    .addSeparator()
    .addItem("📦 थोक ओपनिंग स्टॉक व री-ऑर्डर अपडेट (Bulk Stock)", "openBulkStockEditor")
    .addItem("🔢 स्टॉक मिलान से सीरियल नंबर जनरेट करें", "generateSerialsFromStockReconciliation")
    .addItem("🎼 स्ट्रक्चर्ड स्पेक कॉलम (AJ:AQ) सेटअप करें", "setupStructuredInstrumentSpecSchema")
    .addItem("📋 अधूरे वाद्ययंत्र स्पेक्स की जाँच करें (Spec Audit)", "showMissingSpecsAuditReport")
    .addItem("🔤 ब्रांड शब्दावली ऑडिट (Terminology Check)", "auditBrandTerminologyAndClaims")
    .addItem("🛡️ खाली वारंटी/ट्यूनिंग नोट्स (AQ) भरें", "prefillDefaultWarrantySpecNotes")
    .addItem("🧹 इन्वेंट्री फॉर्मूले व #ERROR! रिपेयर करें", "repairInventoryFormulasAndErrors");

  var financeMenu = ui.createMenu("💰 वित्त, बैंक एवं जीएसटी (Finance & Bank)")
    .addItem("🔍 HDFC Gmail सिंक प्रीव्यू (Dry-Run)", "previewHdfcGmailSyncDryRun")
    .addItem("🔎 HDFC बैंक अंतर जांच (Read-Only Variance)", "diagnoseHdfcVarianceReadOnly")
    .addItem("🏦 HDFC बैंक व कैश-फ़्लो सिंक (Gmail + Recon)", "runManualBankReconciliationWithAlert")
    .addItem("📊 लाइव GST, ITC एवं वित्तीय सारांश", "showGstAndAccountingSummary")
    .addItem("💳 ग्राहक लेनदारी व सप्लायर देनदारी सारांश", "showReceivablesAndPayablesSummary")
    .addSeparator()
    .addItem("💰 प्रारंभिक नकद एवं HDFC बैंक बैलेंस सेट करें", "setOpeningCashAndBankBalance");

  var systemMenu = ui.createMenu("🛡️ सुरक्षा, बैकअप एवं सिस्टम (System)")
    .addItem("🔒 सभी फॉर्मूले रिपेयर और लॉक करें (Self-Heal)", "protectAllFormulaColumns")
    .addItem("🔓 सभी फॉर्मूला कॉलम अनलॉक करें", "unprotectAllFormulaColumns")
    .addSeparator()
    .addItem("⚡ सभी ऑटो-ट्रिगर सक्रिय/रिपेयर करें", "repairAllSystemTriggers")
    .addItem("⏰ दैनिक सारांश ईमेल समय सेट करें (Daily Digest Hour)", "promptAndSetDailyDigestHour")
    .addItem("🔕 दैनिक सारांश ईमेल रोकें / ट्रिगर हटाएं (Disable Digest)", "disableDailyBusinessDigestTrigger")
    .addItem("🔍 सिस्टम, प्रोटेक्शन व ट्रिगर स्टेटस जाँचें", "checkProtectionStatus")
    .addItem("📜 ऑडिट लॉग व त्रुटि लॉग देखें (Logs Viewer)", "openSystemLogsViewer")
    .addSeparator()
    .addItem("📦 क्लीन बैकअप बनाएं (01_Workbook_Backups)", "exportCleanMigrationSnapshot");

  ui.createMenu("🎵 विश्वकर्मा ERP (Vishwakarma ERP)")
    .addItem("📋 स्मार्ट ERP साइडबार एवं खोज खोलें", "openDataEntrySidebar")
    .addSubMenu(navigationMenu)
    .addSeparator()
    .addSubMenu(operationsMenu)
    .addSubMenu(financeMenu)
    .addSubMenu(systemMenu)
    .addToUi();
}

function navigateToSheetTab_(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    SpreadsheetApp.getUi().alert("⚠️ टैब '" + sheetName + "' इस वर्कबुक में नहीं मिला।");
    return;
  }
  ss.setActiveSheet(sheet);
}

function openTabReportCenter() { navigateToSheetTab_("Report_Center"); }
function openTabExecutiveDashboard() { navigateToSheetTab_("Executive_Dashboard"); }
function openTabOrdersPayments() { navigateToSheetTab_("Orders_Payments"); }
function openTabInventory() { navigateToSheetTab_("Inventory"); }
function openTabWorkshopRepair() { navigateToSheetTab_("Workshop_Repair_Register"); }
function openTabHdfcBankStatement() { navigateToSheetTab_("HDFC_Bank_Statement"); }
function openTabSalesRegister() { navigateToSheetTab_("Sales_Register"); }
function openTabPurchaseRegister() { navigateToSheetTab_("Purchase_Register"); }
function openTabProfitLossCashFlow() { navigateToSheetTab_("Profit_Loss_Cash_Flow"); }
function openTabErrorCommandCenter() { navigateToSheetTab_("Error_Command_Center"); }

// ============================================================================
// 2. SECURITY, SANITIZATION & SECRETS
// ============================================================================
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
  s = s.replace(/धम्मन|बेलोज़|बेलो|भाथी/g, "धोंकनी");
  s = s.replace(/सफ़ारी|सफारी/g, "सफ़री");
  s = s.replace(/\bsafari\b/gi, "Safri");
  s = s.replace(/झकोरा|झाकोरा/g, "झीका");
  s = s.replace(/\bjhakora\b/gi, "Jheeka");
  s = s.replace(/(?:पारंपरिक\s+)?काष्ठ\s*डमरू/g, "पारंपरिक लकड़ी का डमरू");
  s = s.replace(/मजीरा/g, "मंजीरा");
  s = s.replace(/Next\s+to\s+Hardaul\s+Temple/gi, "Near Hardaul Temple");
  s = s.replace(/हरदौल\s+मंदिर\s+के\s+बगल\s+में/g, "हरदौल मंदिर के पास");
  return s;
}

function preventFormulaInjection_(val) {
  var s = sanitizeBrandText_(val);
  if (/^\s*[=+\-@]/.test(s)) {
    s = "'" + s;
  }
  return s;
}

function sanitizeSafeUrl_(val) {
  var s = String(val == null ? "" : val).trim();
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) return "";
  return s;
}

// ============================================================================
// 3. CENTRALIZED AUDIT & ERROR LOGGING
// ============================================================================
function logAuditEvent_(actionType, sheetName, recordId, details) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var logSheet = ss.getSheetByName(CONFIG.AUDIT_LOG_SHEET);
    if (!logSheet) {
      logSheet = ss.insertSheet(CONFIG.AUDIT_LOG_SHEET);
      logSheet.appendRow(["Audit_ID", "Timestamp_ISO", "User_Email", "Action_Type", "Sheet_Name", "Record_ID", "Change_Details"]);
      logSheet.hideSheet();
    }
    var ts = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+05:30'");
    var auditId = "AUD-" + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyMMddHHmmss") + "-" + Math.floor(100 + Math.random() * 900);
    var userEmail = "";
    try { userEmail = Session.getActiveUser().getEmail() || ""; } catch (e) {}
    if (!userEmail) userEmail = CONFIG.OWNER_EMAIL || "System/WebApp";
    logSheet.appendRow([
      auditId,
      ts,
      userEmail,
      String(actionType || "INFO"),
      String(sheetName || ""),
      String(recordId || ""),
      sanitizeBrandText_(details)
    ]);
  } catch (e) {
    Logger.log("Audit log warning: " + e.toString());
  }
}

function logSystemError_(functionName, errObj, contextDetails) {
  var msg = errObj && errObj.message ? errObj.message : String(errObj || "Unknown Error");
  Logger.log("[ERROR][" + functionName + "] " + msg + " | " + (contextDetails || ""));
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var errSheet = ss.getSheetByName(CONFIG.ERROR_LOG_SHEET);
    if (errSheet) {
      var ts = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss");
      errSheet.appendRow([
        "ERR-" + new Date().getTime(),
        ts,
        functionName,
        msg,
        String(contextDetails || ""),
        "Open"
      ]);
    }
    logAuditEvent_("SYSTEM_ERROR", functionName, "ERR", msg + (contextDetails ? " (" + contextDetails + ")" : ""));
  } catch (e2) {
    Logger.log("Error logger failed: " + e2.toString());
  }
}

function logGateBlock_(ss, sheetName, recordId, blockReason) {
  try {
    if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var logSheet = ss.getSheetByName(CONFIG.AUDIT_LOG_SHEET);
    if (!logSheet) return;
    var now = new Date();
    var timestampIso = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+05:30'");
    var auditId = "GATE-" + Utilities.formatDate(now, CONFIG.TIMEZONE, "yyMMdd-HHmmss");
    var userEmail = "";
    try { userEmail = Session.getActiveUser().getEmail() || ""; } catch (e) {}
    if (!userEmail) userEmail = CONFIG.OWNER_EMAIL;
    logSheet.appendRow([
      auditId,
      timestampIso,
      userEmail,
      "GATE_BLOCK",
      String(sheetName || "Orders_Payments"),
      String(recordId || "UNSPECIFIED"),
      auditId + " | " + sanitizeBrandText_(String(blockReason || "WORKFLOW_GATE_BLOCKED"))
    ]);
  } catch (err) {
    Logger.log("logGateBlock_ error: " + err.toString());
  }
}

/**
 * Fetches the latest 100 entries from Error_Command_Center and Audit_Logs (newest first).
 * @returns {{errors: string[][], audits: string[][]}}
 */
function fetchSystemLogsData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var readRecentRows = function(sheetName, colCount) {
    var sh = ss.getSheetByName(sheetName);
    if (!sh || sh.getLastRow() < 2) return [];
    var lastR = sh.getLastRow();
    var startR = Math.max(2, lastR - 99);
    var numR = lastR - startR + 1;
    var maxC = Math.min(Math.max(sh.getLastColumn(), 1), colCount);
    return sh.getRange(startR, 1, numR, maxC).getDisplayValues().reverse();
  };
  return {
    errors: readRecentRows(CONFIG.ERROR_LOG_SHEET, 6),
    audits: readRecentRows(CONFIG.AUDIT_LOG_SHEET, 7)
  };
}

/**
 * Opens a modal dialog showing the latest 100 entries from Error_Command_Center
 * and Audit_Logs, with one-click error resolution for Open items and live refresh.
 */
function openSystemLogsViewer() {
  try {
    var payload = fetchSystemLogsData();
    var html = HtmlService.createHtmlOutput(buildSystemLogsViewerHtml_(payload))
      .setWidth(840)
      .setHeight(560);
    SpreadsheetApp.getUi().showModalDialog(html, "📜 सिस्टम ऑडिट एवं त्रुटि लॉग व्यूअर (Logs Viewer)");
  } catch (err) {
    console.error("openSystemLogsViewer failed:", err);
    SpreadsheetApp.getUi().alert("❌ लॉग व्यूअर खोलने में त्रुटि: " + err.message);
  }
}

/**
 * Marks a specific Error_Command_Center entry as Resolved and logs the action to Audit_Logs.
 * @param {string} errorId
 * @returns {{ok: boolean, errorId: string, message: string}}
 */
function resolveSystemError(errorId) {
  var cleanId = String(errorId || "").trim();
  if (!cleanId) return { ok: false, errorId: "", message: "अमान्य Error ID" };
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(8000)) {
    return { ok: false, errorId: cleanId, message: "सर्वर व्यस्त है, कृपया पुनः प्रयास करें।" };
  }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var errSheet = ss.getSheetByName(CONFIG.ERROR_LOG_SHEET);
    if (!errSheet || errSheet.getLastRow() < 2) {
      return { ok: false, errorId: cleanId, message: "Error_Command_Center शीट उपलब्ध नहीं है।" };
    }
    var idVals = errSheet.getRange(2, 1, errSheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = idVals.length - 1; i >= 0; i--) {
      if (String(idVals[i][0] || "").trim() === cleanId) {
        var rowNum = i + 2;
        errSheet.getRange(rowNum, 6).setValue("Resolved");
        logAuditEvent_("ERROR_RESOLVED", CONFIG.ERROR_LOG_SHEET, cleanId, "Marked as Resolved from Logs Viewer");
        return { ok: true, errorId: cleanId, message: "Resolved" };
      }
    }
    return { ok: false, errorId: cleanId, message: "Error ID '" + cleanId + "' नहीं मिला।" };
  } catch (err) {
    console.error("resolveSystemError failed:", err);
    return { ok: false, errorId: cleanId, message: err.message };
  } finally {
    lock.releaseLock();
  }
}

function buildSystemLogsViewerHtml_(data) {
  var jsonStr = JSON.stringify(data).replace(/<\/script/gi, "<\\/script");
  var html = [
    '<!DOCTYPE html>',
    '<html lang="hi"><head><meta charset="utf-8">',
    '<style>',
    '  * { box-sizing: border-box; font-family: "Segoe UI", Roboto, Arial, sans-serif; }',
    '  body { margin: 0; padding: 12px; background: #f8fafc; color: #1e293b; font-size: 12.5px; }',
    '  .tabs { display: flex; gap: 8px; margin-bottom: 10px; align-items: center; flex-wrap: wrap; }',
    '  .tab-btn { padding: 7px 14px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-weight: 600; color: #334155; }',
    '  .tab-btn.active { background: #1e3a8a; color: #fff; border-color: #1e3a8a; }',
    '  .tab-btn:disabled { opacity: 0.6; cursor: not-allowed; }',
    '  .search-box { flex: 1; min-width: 200px; padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 6px; }',
    '  .wrap { max-height: 440px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; }',
    '  table { width: 100%; border-collapse: collapse; font-size: 11.5px; }',
    '  th { position: sticky; top: 0; background: #1e293b; color: #fff; text-align: left; padding: 8px 6px; z-index: 1; }',
    '  td { padding: 6px; border-bottom: 1px solid #e2e8f0; vertical-align: top; word-break: break-word; }',
    '  .pill { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10.5px; font-weight: 700; }',
    '  .p-open { background: #fee2e2; color: #991b1b; }',
    '  .p-ok { background: #dcfce7; color: #166534; }',
    '  .p-info { background: #e0e7ff; color: #1e40af; }',
    '  .btn-res { margin-left: 6px; padding: 2px 7px; border: 1px solid #16a34a; border-radius: 4px; background: #f0fdf4; color: #15803d; font-size: 10.5px; font-weight: 600; cursor: pointer; }',
    '  .btn-res:hover { background: #dcfce7; }',
    '  .btn-res:disabled { opacity: 0.5; cursor: not-allowed; }',
    '</style></head><body>',
    '<div class="tabs">',
    '  <button class="tab-btn active" id="tabErr" onclick="setTab(\'err\')">🚨 त्रुटि केंद्र (<span id="errCnt">0</span>)</button>',
    '  <button class="tab-btn" id="tabAud" onclick="setTab(\'aud\')">📜 ऑडिट लॉग (<span id="audCnt">0</span>)</button>',
    '  <input type="text" id="q" class="search-box" placeholder="🔍 फ़ंक्शन, शीट, ID या संदेश खोजें..." oninput="render()">',
    '  <button class="tab-btn" id="refreshBtn" onclick="refreshLogs()">🔄 Refresh</button>',
    '</div>',
    '<div class="wrap"><table><thead id="tHead"></thead><tbody id="tBody"></tbody></table></div>',
    '<script>',
    'var DATA = ' + jsonStr + ';',
    'var CUR = "err";',
    'document.getElementById("errCnt").textContent = DATA.errors.length;',
    'document.getElementById("audCnt").textContent = DATA.audits.length;',
    'function esc(s) { return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }',
    'function setTab(t) {',
    '  CUR = t;',
    '  document.getElementById("tabErr").className = "tab-btn" + (t === "err" ? " active" : "");',
    '  document.getElementById("tabAud").className = "tab-btn" + (t === "aud" ? " active" : "");',
    '  render();',
    '}',
    'function refreshLogs() {',
    '  var btn = document.getElementById("refreshBtn");',
    '  btn.disabled = true; btn.textContent = "⏳...";',
    '  google.script.run.withSuccessHandler(function(fresh) {',
    '    btn.disabled = false; btn.textContent = "🔄 Refresh";',
    '    if (fresh) {',
    '      DATA = fresh;',
    '      document.getElementById("errCnt").textContent = DATA.errors.length;',
    '      document.getElementById("audCnt").textContent = DATA.audits.length;',
    '      render();',
    '    }',
    '  }).withFailureHandler(function(err) {',
    '    btn.disabled = false; btn.textContent = "🔄 Refresh";',
    '    alert("त्रुटि: " + err.message);',
    '  }).fetchSystemLogsData();',
    '}',
    'function resolveErr(id, btn) {',
    '  if (!id) return;',
    '  btn.disabled = true; btn.textContent = "...";',
    '  google.script.run.withSuccessHandler(function(res) {',
    '    if (res && res.ok) {',
    '      DATA.errors.forEach(function(r) { if (String(r[0] || "") === id) r[5] = "Resolved"; });',
    '      render();',
    '    } else {',
    '      btn.disabled = false; btn.textContent = "✓ Resolve";',
    '      alert((res && res.message) || "अपडेट विफल रहा।");',
    '    }',
    '  }).withFailureHandler(function(err) {',
    '    btn.disabled = false; btn.textContent = "✓ Resolve";',
    '    alert("त्रुटि: " + err.message);',
    '  }).resolveSystemError(id);',
    '}',
    'function render() {',
    '  var q = document.getElementById("q").value.trim().toLowerCase();',
    '  var head = document.getElementById("tHead");',
    '  var body = document.getElementById("tBody");',
    '  if (CUR === "err") {',
    '    head.innerHTML = "<tr><th>Error ID</th><th>Timestamp</th><th>Function</th><th>Message</th><th>Context</th><th>Status</th></tr>";',
    '    var rows = DATA.errors.filter(function(r) { return !q || r.join(" ").toLowerCase().indexOf(q) !== -1; });',
    '    body.innerHTML = rows.map(function(r) {',
    '      var st = String(r[5] || "Open");',
    '      var isOpen = /open/i.test(st);',
    '      var cls = isOpen ? "p-open" : "p-ok";',
    '      var actBtn = isOpen ? "<button class=\'btn-res\' onclick=\'resolveErr(\\"" + esc(r[0]) + "\\", this)\'>✓ Resolve</button>" : "";',
    '      return "<tr><td><b>" + esc(r[0]) + "</b></td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td><td>" + esc(r[4]) + "</td><td><span class=\'pill " + cls + "\'>" + esc(st) + "</span>" + actBtn + "</td></tr>";',
    '    }).join("") || "<tr><td colspan=\'6\' style=\'text-align:center;padding:16px;\'>कोई त्रुटि रिकॉर्ड नहीं मिला।</td></tr>";',
    '  } else {',
    '    head.innerHTML = "<tr><th>Audit ID</th><th>Timestamp</th><th>User</th><th>Action</th><th>Sheet</th><th>Record ID</th><th>Details</th></tr>";',
    '    var rows = DATA.audits.filter(function(r) { return !q || r.join(" ").toLowerCase().indexOf(q) !== -1; });',
    '    body.innerHTML = rows.map(function(r) {',
    '      return "<tr><td><b>" + esc(r[0]) + "</b></td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td><span class=\'pill p-info\'>" + esc(r[3]) + "</span></td><td>" + esc(r[4]) + "</td><td>" + esc(r[5]) + "</td><td>" + esc(r[6]) + "</td></tr>";',
    '    }).join("") || "<tr><td colspan=\'7\' style=\'text-align:center;padding:16px;\'>कोई ऑडिट रिकॉर्ड नहीं मिला।</td></tr>";',
    '  }',
    '}',
    'render();',
    '<' + '/script></body></html>'
  ];
  return html.join("\n");
}

// ============================================================================
// 4. CORE UTILITIES & FAST CACHING HELPERS
// ============================================================================
function resolveHeaderIndexFromRow_(headersLower, headerCandidates, fallbackCol) {
  for (var i = 0; i < headerCandidates.length; i++) {
    var cand = String(headerCandidates[i] || "").trim().toLowerCase();
    if (!cand) continue;
    for (var c = 0; c < headersLower.length; c++) {
      if (headersLower[c] === cand || headersLower[c].indexOf(cand) === 0) return c + 1;
    }
  }
  return fallbackCol;
}

function resolveHeaderMap_(sheet, specMap, minCols) {
  var result = {};
  var maxFallback = minCols || 1;
  for (var key in specMap) {
    if (specMap[key].fallback > maxFallback) maxFallback = specMap[key].fallback;
  }
  if (!sheet || sheet.getLastRow() < 1) {
    for (var k in specMap) result[k] = specMap[k].fallback;
    return result;
  }
  var lastCol = Math.max(sheet.getLastColumn(), maxFallback);
  var headersLower = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(function(h) {
    return String(h || "").trim().toLowerCase();
  });
  for (var name in specMap) {
    result[name] = resolveHeaderIndexFromRow_(headersLower, specMap[name].candidates, specMap[name].fallback);
  }
  return result;
}

function resolveHeaderColIndex_(sheet, headerCandidates, fallbackCol) {
  if (!sheet || sheet.getLastRow() < 1) return fallbackCol;
  var lastCol = Math.max(sheet.getLastColumn(), fallbackCol || 1);
  var headersLower = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(function(h) {
    return String(h || "").trim().toLowerCase();
  });
  return resolveHeaderIndexFromRow_(headersLower, headerCandidates, fallbackCol);
}

function lookupItemNameBySku_(ss, sku) {
  var targetSku = String(sku || "").trim().toUpperCase();
  if (!targetSku) return "";
  var itemSheet = ss.getSheetByName("Item_Master");
  if (!itemSheet || itemSheet.getLastRow() < 2) return targetSku;
  var rows = itemSheet.getRange(2, 1, itemSheet.getLastRow() - 1, 2).getDisplayValues();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || "").trim().toUpperCase() === targetSku) {
      return sanitizeBrandText_(String(rows[i][1] || targetSku).trim());
    }
  }
  return targetSku;
}

function findFirstEmptyRow_(sheet, col1, col2) {
  if (sheet.getMaxRows() < 20) sheet.insertRowsAfter(sheet.getMaxRows(), 50);
  var lastR = Math.max(sheet.getLastRow(), 2);
  if (sheet.getMaxRows() < lastR + 2) sheet.insertRowsAfter(sheet.getMaxRows(), 20);
  var maxCol = Math.max(col1, col2);
  var vals = sheet.getRange(2, 1, lastR - 1, maxCol).getDisplayValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][col1 - 1]).trim() === "" && String(vals[i][col2 - 1]).trim() === "") {
      return i + 2;
    }
  }
  return lastR + 1;
}

/**
 * Reads active Inventory rows (row 2 up to, but excluding, the Prioritized Reorder Action Queue section).
 * Prevents summary/queue rows (A59:K77) from polluting SKU maps and stock reports.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} invSheet
 * @param {number} [numCols=20]
 * @returns {{rows: Array<{rowNum: number, values: string[]}>, queueStartRow: number, lastActiveRow: number}}
 */
function getInventoryActiveRows_(invSheet, numCols) {
  var result = { rows: [], queueStartRow: -1, lastActiveRow: 1 };
  if (!invSheet || invSheet.getLastRow() < 2) return result;
  var cols = Math.min(Math.max(invSheet.getLastColumn(), 1), numCols || 20);
  var allVals = invSheet.getRange(2, 1, invSheet.getLastRow() - 1, cols).getDisplayValues();
  var seenSkus = {};
  for (var i = 0; i < allVals.length; i++) {
    var colA = String(allVals[i][0] || "").trim();
    var colB = String(allVals[i][1] || "").trim();
    if (/prioritized\s*reorder/i.test(colA) || /^sku\s*code$/i.test(colA)) {
      result.queueStartRow = i + 2;
      break;
    }
    var skuUpper = colA.toUpperCase();
    if (!skuUpper || !colB || seenSkus[skuUpper]) continue;
    seenSkus[skuUpper] = true;
    result.rows.push({ rowNum: i + 2, values: allVals[i] });
    result.lastActiveRow = i + 2;
  }
  return result;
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

function normalizeSupplierTag_(supVal) {
  var raw = String(supVal == null ? "" : supVal).trim().toUpperCase();
  if (raw) {
    var cleaned = raw.replace(/[^A-Z0-9]/g, "");
    if (cleaned) return cleaned.slice(0, 8);
  }
  return CONFIG.DEFAULT_SUPPLIER_TAG;
}

function buildSupplierBySkuMap_(ss) {
  var map = {};
  var pSheet = ss.getSheetByName("Purchase_Register");
  if (!pSheet || pSheet.getLastRow() < 2) return map;
  var pData = pSheet.getRange(2, 1, pSheet.getLastRow() - 1, 5).getDisplayValues();
  for (var i = 0; i < pData.length; i++) {
    var rowSku = String(pData[i][3] || "").trim().toUpperCase();
    var supId = String(pData[i][2] || "").trim();
    var supName = String(pData[i][4] || "").trim();
    if (rowSku && (supId || supName)) {
      map[rowSku] = normalizeSupplierTag_(supId || supName);
    }
  }
  return map;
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
      return normalizeSupplierTag_(supId || supName);
    }
  }
  return CONFIG.DEFAULT_SUPPLIER_TAG;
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

// ============================================================================
// 5. FORMULA ENGINE, STRUCTURED SPECS SCHEMA & SELF-HEALING
// ============================================================================
const STRUCTURED_SPEC_HEADERS = [
  "Spec_Wood_Body",
  "Spec_Harmonium_Reeds",
  "Spec_Harmonium_Stoppers",
  "Spec_Harmonium_Bellows",
  "Spec_Percussion_Heads",
  "Spec_Metal_Hardware",
  "Spec_Accessories_Included",
  "Spec_Warranty_Tuning_Notes"
];

/**
 * Ensures Item_Master columns AJ:AQ (36..43) and Website_Catalog columns AH:AO (34..41)
 * exist with the canonical structured specification headers and links existing Website_Catalog rows.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @returns {{itemMasterUpdated: boolean, webCatalogUpdated: boolean, linkedRows: number}}
 */
function ensureStructuredSpecColumns_(ss) {
  var result = { itemMasterUpdated: false, webCatalogUpdated: false, linkedRows: 0 };
  if (!ss) return result;

  var imSheet = ss.getSheetByName("Item_Master");
  var webSheet = ss.getSheetByName("Website_Catalog");
  var imRowBySku = {};

  if (imSheet) {
    if (imSheet.getMaxColumns() < 43) {
      imSheet.insertColumnsAfter(imSheet.getMaxColumns(), 43 - imSheet.getMaxColumns());
    }
    var imHdrRange = imSheet.getRange(1, 36, 1, 8);
    var imHdrCur = imHdrRange.getDisplayValues()[0];
    var imNeedsHeader = false;
    for (var i = 0; i < 8; i++) {
      if (String(imHdrCur[i] || "").trim() !== STRUCTURED_SPEC_HEADERS[i]) {
        imNeedsHeader = true;
        break;
      }
    }
    if (imNeedsHeader) {
      imHdrRange.setValues([STRUCTURED_SPEC_HEADERS]);
      result.itemMasterUpdated = true;
    }
    if (imSheet.getLastRow() >= 2) {
      var imSkus = imSheet.getRange(2, 1, imSheet.getLastRow() - 1, 1).getDisplayValues();
      for (var r = 0; r < imSkus.length; r++) {
        var skuKey = String(imSkus[r][0] || "").trim().toUpperCase();
        if (skuKey) imRowBySku[skuKey] = r + 2;
      }
    }
  }

  if (webSheet) {
    if (webSheet.getMaxColumns() < 41) {
      webSheet.insertColumnsAfter(webSheet.getMaxColumns(), 41 - webSheet.getMaxColumns());
    }
    var webHdrRange = webSheet.getRange(1, 34, 1, 8);
    var webHdrCur = webHdrRange.getDisplayValues()[0];
    var webNeedsHeader = false;
    for (var j = 0; j < 8; j++) {
      if (String(webHdrCur[j] || "").trim() !== STRUCTURED_SPEC_HEADERS[j]) {
        webNeedsHeader = true;
        break;
      }
    }
    if (webNeedsHeader) {
      webHdrRange.setValues([STRUCTURED_SPEC_HEADERS]);
      result.webCatalogUpdated = true;
    }
    if (webSheet.getLastRow() >= 2) {
      var numWebRows = webSheet.getLastRow() - 1;
      var webSkus = webSheet.getRange(2, 1, numWebRows, 1).getDisplayValues();
      var specRange = webSheet.getRange(2, 34, numWebRows, 8);
      var specVals = specRange.getDisplayValues();
      var specFormulas = specRange.getFormulas();
      var imColLetters = ["AJ", "AK", "AL", "AM", "AN", "AO", "AP", "AQ"];
      var updatedSpecGrid = [];
      var anyFormulaAdded = false;
      for (var w = 0; w < numWebRows; w++) {
        var wSku = String(webSkus[w][0] || "").trim().toUpperCase();
        var imR = imRowBySku[wSku] || 0;
        var rowOut = [];
        var rowLinked = false;
        for (var c = 0; c < 8; c++) {
          var existingF = specFormulas[w][c];
          var existingV = String(specVals[w][c] || "").trim();
          if (existingF) {
            rowOut.push(existingF);
          } else if (existingV) {
            rowOut.push(existingV);
          } else if (imR > 0) {
            rowOut.push("=Item_Master!" + imColLetters[c] + imR);
            anyFormulaAdded = true;
            rowLinked = true;
          } else {
            rowOut.push("");
          }
        }
        if (rowLinked) result.linkedRows++;
        updatedSpecGrid.push(rowOut);
      }
      if (anyFormulaAdded) {
        specRange.setValues(updatedSpecGrid);
      }
    }
  }

  return result;
}

/**
 * Menu action that initializes structured instrument specification columns (AJ:AQ in Item_Master
 * and AH:AO in Website_Catalog) and links existing catalog rows without disturbing A:AI.
 */
function setupStructuredInstrumentSpecSchema() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var res = ensureStructuredSpecColumns_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_(
    "SPEC_SCHEMA_SETUP",
    "Item_Master",
    "AJ:AQ",
    "ItemMasterHdr=" + res.itemMasterUpdated + " | WebCatalogHdr=" + res.webCatalogUpdated + " | LinkedRows=" + res.linkedRows
  );
  SpreadsheetApp.getUi().alert(
    "🎼 स्ट्रक्चर्ड वाद्ययंत्र स्पेसिफिकेशन स्कीमा तैयार है!\n\n" +
    "• Item_Master कॉलम AJ:AQ (8 स्पेक कॉलम): " + (res.itemMasterUpdated ? "नए हेडर जोड़े गए" : "पहले से मौजूद") + "\n" +
    "• Website_Catalog कॉलम AH:AO: " + (res.webCatalogUpdated ? "नए हेडर जोड़े गए" : "पहले से मौजूद") + "\n" +
    "• लिंक की गई सक्रिय पंक्तियां: " + res.linkedRows
  );
}

/**
 * Audits active Product SKUs in Item_Master using category-aware specification rules
 * and lists SKUs missing relevant structured specification fields in columns AJ:AQ.
 */
function showMissingSpecsAuditReport() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var imSheet = ss.getSheetByName("Item_Master");
  if (!imSheet || imSheet.getLastRow() < 2) {
    SpreadsheetApp.getUi().alert("⚠️ Item_Master शीट में डेटा नहीं मिला।");
    return;
  }
  var maxCols = Math.min(Math.max(imSheet.getLastColumn(), 17), 43);
  var rows = imSheet.getRange(2, 1, imSheet.getLastRow() - 1, maxCols).getDisplayValues();
  var specLabels = {
    35: "लकड़ी/बॉडी",
    36: "रीड्स",
    37: "स्टॉपर्स",
    38: "धोंकनी",
    39: "पुड़े",
    40: "हार्डवेयर",
    41: "एक्सेसरीज़",
    42: "वारंटी/ट्यूनिंग"
  };
  var missingList = [];
  var totalActiveProducts = 0;

  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var sku = String(r[0] || "").trim().toUpperCase();
    var name = sanitizeBrandText_(String(r[1] || "").trim());
    var cat = String(r[2] || "").trim();
    var status = String(r[15] || "").trim().toLowerCase();
    var itemType = String(r[16] || "").trim().toLowerCase();
    if (!sku || !name || status !== "active" || itemType !== "product") continue;

    totalActiveProducts++;
    var requiredCols;
    if (sku.indexOf("VM-H") === 0 || /harmonium/i.test(cat)) {
      requiredCols = [35, 36, 37, 38, 40, 41, 42];
    } else if (sku.indexOf("VM-D") === 0 || sku.indexOf("VM-T") === 0 || /dholak|tabla|percussion|dafli|damru/i.test(cat)) {
      requiredCols = [35, 39, 40, 41, 42];
    } else {
      requiredCols = [40, 41, 42];
    }

    var filledCount = 0;
    var missingLabels = [];
    for (var j = 0; j < requiredCols.length; j++) {
      var colIdx = requiredCols[j];
      if (r.length > colIdx && String(r[colIdx] || "").trim() !== "") {
        filledCount++;
      } else {
        missingLabels.push(specLabels[colIdx]);
      }
    }
    if (missingLabels.length > 0) {
      missingList.push(
        "• " + sku + " (" + (cat || "-") + "): " + name +
        " [" + filledCount + "/" + requiredCols.length + " भरे | शेष: " + missingLabels.join(", ") + "]"
      );
    }
  }

  if (totalActiveProducts === 0) {
    SpreadsheetApp.getUi().alert("ℹ️ Item_Master में कोई सक्रिय Product SKU नहीं मिला।");
    return;
  }
  if (missingList.length === 0) {
    SpreadsheetApp.getUi().alert("✅ सभी " + totalActiveProducts + " सक्रिय Product SKUs के श्रेणी-अनुसार आवश्यक AJ:AQ स्पेसिफिकेशन पूर्ण हैं।");
    return;
  }

  var msg = "📋 श्रेणी-अनुसार अधूरे वाद्ययंत्र स्पेक्स ऑडिट (AJ:AQ)\n" +
    "============================================\n" +
    "• कुल सक्रिय Product SKUs: " + totalActiveProducts + "\n" +
    "• अधूरे स्पेक्स वाले SKUs: " + missingList.length + "\n\n" +
    missingList.slice(0, 25).join("\n") +
    (missingList.length > 25 ? "\n...और " + (missingList.length - 25) + " अन्य (Item_Master देखें)" : "") +
    "\n\n💡 टिप: इन्हें भरने के लिए साइडबार में पैनल 12 (वाद्ययंत्र स्पेक अपडेट) का उपयोग करें।";
  SpreadsheetApp.getUi().alert(msg);
}

/**
 * Read-only audit scanning Item_Master, Website_Catalog, Orders_Payments headers, and Report_Center
 * for non-standard brand terminology or dynamic years-of-experience claims without modifying any cells.
 */
function auditBrandTerminologyAndClaims() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetsToScan = ["Item_Master", "Website_Catalog", "Orders_Payments", "Report_Center"];
  var patterns = [
    { label: "मजीरा/मजीरे (मानक: मंजीरा)", re: /मजीर[ाे]/ },
    { label: "धम्मन/बेलो/बेलोज़/भाथी (मानक: धोंकनी)", re: /धम्मन|बेलोज़|बेलो|भाथी/ },
    { label: "सफ़ारी/Safari (मानक: सफ़री/Safri)", re: /सफ़ारी|सफारी|\bsafari\b/i },
    { label: "झकोरा/Jhakora (मानक: झीका/Jheeka)", re: /झकोरा|झाकोरा|\bjhakora\b/i },
    { label: "काष्ठ डमरू (मानक: पारंपरिक लकड़ी का डमरू)", re: /काष्ठ\s*डमरू/ },
    { label: "रेडीमेड/readymade", re: /रेडीमेड|\breadymade\b/i },
    { label: "Next to Hardaul Temple (मानक: Near)", re: /Next\s+to\s+Hardaul\s+Temple|हरदौल\s+मंदिर\s+के\s+बगल\s+में/i },
    { label: "Years-of-experience claim", re: /\b\d+\+?\s*years?\s+of\b|\b\d+\+?\s*वर्षों?\s+का\s+अनुभव/i }
  ];
  var findings = [];
  var colLetter = function(colIdx) {
    var s = "", n = colIdx + 1;
    while (n > 0) {
      var mod = (n - 1) % 26;
      s = String.fromCharCode(65 + mod) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };
  sheetsToScan.forEach(function(tabName) {
    var sh = ss.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 1) return;
    var maxR = tabName === "Orders_Payments" ? 1 : sh.getLastRow();
    var maxC = Math.min(sh.getLastColumn(), 45);
    if (maxC < 1) return;
    var vals = sh.getRange(1, 1, maxR, maxC).getDisplayValues();
    for (var r = 0; r < vals.length; r++) {
      for (var c = 0; c < vals[r].length; c++) {
        var cellText = String(vals[r][c] || "").trim();
        if (!cellText) continue;
        for (var p = 0; p < patterns.length; p++) {
          if (patterns[p].re.test(cellText)) {
            findings.push("• " + tabName + "!" + colLetter(c) + (r + 1) + " → " + patterns[p].label);
          }
        }
      }
    }
  });
  if (findings.length === 0) {
    SpreadsheetApp.getUi().alert("✅ ब्रांड शब्दावली ऑडिट पास: जाँची गई शीट्स में कोई अमानक शब्द या अनुभव दावा नहीं मिला।");
    return;
  }
  var msg = "🔤 रीड-ओनली ब्रांड शब्दावली एवं दावा ऑडिट (कुल: " + findings.length + ")\n" +
    "============================================\n" +
    findings.slice(0, 25).join("\n") +
    (findings.length > 25 ? "\n...और " + (findings.length - 25) + " अन्य स्थान" : "") +
    "\n\nℹ️ यह केवल जांच रिपोर्ट है; किसी भी सेल में स्वतः बदलाव नहीं किया गया है।";
  SpreadsheetApp.getUi().alert(msg);
}

/**
 * Safely pre-fills the verified Spec_Warranty_Tuning_Notes (AQ) default into active Product rows
 * in Item_Master where column AQ is currently blank, without overwriting any existing notes.
 */
function prefillDefaultWarrantySpecNotes() {
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) {
    SpreadsheetApp.getUi().alert("⚠️ सर्वर व्यस्त है, कृपया कुछ सेकंड बाद पुनः प्रयास करें।");
    return;
  }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var imSheet = ss.getSheetByName("Item_Master");
    if (!imSheet || imSheet.getLastRow() < 2) {
      SpreadsheetApp.getUi().alert("⚠️ Item_Master शीट में डेटा नहीं मिला।");
      return;
    }
    ensureStructuredSpecColumns_(ss);
    var numRows = imSheet.getLastRow() - 1;
    var coreCols = imSheet.getRange(2, 1, numRows, 17).getDisplayValues();
    var aqRange = imSheet.getRange(2, 43, numRows, 1);
    var aqVals = aqRange.getValues();
    var aqFormulas = aqRange.getFormulas();
    var defaultNote = "कारीगरी संबंधी शर्तें • हस्तनिर्मित";
    var updatedCount = 0;
    var alreadyFilledCount = 0;

    for (var i = 0; i < numRows; i++) {
      var sku = String(coreCols[i][0] || "").trim().toUpperCase();
      var name = String(coreCols[i][1] || "").trim();
      var status = String(coreCols[i][15] || "").trim().toLowerCase();
      var itemType = String(coreCols[i][16] || "").trim().toLowerCase();
      if (!sku || !name || status !== "active" || itemType !== "product") continue;

      if (aqFormulas[i][0]) {
        aqVals[i][0] = aqFormulas[i][0];
        alreadyFilledCount++;
      } else if (String(aqVals[i][0] || "").trim() === "") {
        aqVals[i][0] = defaultNote;
        updatedCount++;
      } else {
        alreadyFilledCount++;
      }
    }

    if (updatedCount > 0) {
      aqRange.setValues(aqVals);
      SpreadsheetApp.flush();
      logAuditEvent_(
        "PREFILL_WARRANTY_SPECS",
        "Item_Master",
        "AQ",
        "Pre-filled default warranty/tuning notes on " + updatedCount + " active Product row(s)"
      );
    }

    SpreadsheetApp.getUi().alert(
      "🛡️ वारंटी व ट्यूनिंग नोट्स (AQ) प्री-फ़िल पूर्ण!\n\n" +
      "• नई भरी गई सक्रिय Product पंक्तियां: " + updatedCount + "\n" +
      "• पहले से भरी हुई पंक्तियां (सुरक्षित रखी गईं): " + alreadyFilledCount
    );
  } catch (err) {
    logSystemError_("prefillDefaultWarrantySpecNotes", err, "Item_Master AQ Prefill");
    SpreadsheetApp.getUi().alert("❌ प्री-फ़िल करने में त्रुटि: " + err.message);
  } finally {
    lock.releaseLock();
  }
}

function applyRow2Formulas_(sheet, targetRow) {
  if (!sheet || targetRow < 2) return;
  var r = targetRow;
  var name = sheet.getName();
  if (sheet.getMaxRows() < r) {
    sheet.insertRowsAfter(sheet.getMaxRows(), (r - sheet.getMaxRows()) + 20);
  }
  if (name === "Sales_Register") {
    sheet.getRange("H" + r + ":I" + r).setFormulas([[
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,2,FALSE),""))',
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,3,FALSE),""))'
    ]]);
    sheet.getRange("M" + r + ":T" + r).setFormulas([[
      '=IF(G' + r + '="","",MAX(0,(N(J' + r + ')*N(K' + r + '))-N(L' + r + ')))',
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:E200,5,FALSE),""))',
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:L200,12,FALSE),0))',
      '=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))',
      '=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))',
      '=IF(G' + r + '="","",IF(F' + r + '<>"Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100),0),0))',
      '=IF(G' + r + '="","",P' + r + '+Q' + r + '+R' + r + ')',
      '=IF(G' + r + '="","",M' + r + '+S' + r + ')'
    ]]);
    sheet.getRange("V" + r + ":W" + r).setFormulas([[
      '=IF(G' + r + '="","",T' + r + '-N(U' + r + '))',
      '=IF(G' + r + '="","",IF(V' + r + '<=0,"Paid",IF(N(U' + r + ')>0,"Partial","Pending")))'
    ]]);
    sheet.getRange("Z" + r).setFormula('=IF(E' + r + '="","",IFERROR(INDEX(Customer_CRM!A2:A5000,MATCH(E' + r + ',Customer_CRM!D2:D5000,0)),"WALK-IN"))');
    sheet.getRange("AB" + r).setFormula('=IF(A' + r + '="","",EDATE(A' + r + ',6))');
  } else if (name === "Purchase_Register") {
    sheet.getRange("M" + r).setFormula('=IF(D' + r + '="","",N(J' + r + ')+N(K' + r + ')+N(L' + r + '))');
    sheet.getRange("O" + r + ":P" + r).setFormulas([[
      '=IF(D' + r + '="","",M' + r + '-N(N' + r + '))',
      '=IF(D' + r + '="","",IF(O' + r + '<=0,"Paid",IF(N(N' + r + ')>0,"Partial","Pending")))'
    ]]);
  } else if (name === "Expenses_Register") {
    sheet.getRange("H" + r).setFormula('=IF(F' + r + '="","",N(F' + r + ')+N(G' + r + '))');
  } else if (name === "Production_Register") {
    sheet.getRange("D" + r).setFormula('=IF(C' + r + '="","",IFERROR(VLOOKUP(C' + r + ',Item_Master!A2:B200,2,FALSE),""))');
    sheet.getRange("H" + r).setFormula('=IF(OR(B' + r + '="",G' + r + '=""),"",MAX(1,G' + r + '-B' + r + '))');
    sheet.getRange("L" + r).setFormula('=IF(OR(B' + r + '="",C' + r + '=""),"",IF(LEFT(C' + r + ',4)="VM-R","JOB-"&TEXT(B' + r + ',"YYMM")&"-"&TEXT(COUNTIF(C2:C' + r + ',C' + r + '),"000"),C' + r + '&"-"&IF(F' + r + '="","TDV",UPPER(LEFT(SUBSTITUTE(TRIM(F' + r + ')," ",""),4)))&"-INH-"&TEXT(B' + r + ',"YYMM")&"-"&TEXT(COUNTIF(C2:C' + r + ',C' + r + '),"000")))');
  } else if (name === "Customer_CRM") {
    sheet.getRange("L" + r).setFormula('=IF(D' + r + '="","",SUMIFS(Sales_Register!V2:V10000,Sales_Register!E2:E10000,D' + r + '))');
  } else if (name === "Supplier_Register") {
    sheet.getRange("J" + r).setFormula('=IF(A' + r + '="","",SUMIFS(Purchase_Register!O2:O10000,Purchase_Register!C2:C10000,A' + r + '))');
  } else if (name === "Orders_Payments") {
    sheet.getRange("O" + r).setFormula('=IF(L' + r + '="","",N(M' + r + ')-N(N' + r + '))');
  } else if (name === "Item_Master") {
    sheet.getRange("H" + r).setFormula('=N(F' + r + ')+N(G' + r + ')');
    sheet.getRange("K" + r).setFormula('=CEILING(H' + r + '*(1+(VALUE(SUBSTITUTE(TO_TEXT(I' + r + '),"%",""))/100)),IF(N(J' + r + ')>0,J' + r + ',10))');
    sheet.getRange("M" + r + ":O" + r).setFormulas([[
      '=ROUND(K' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(L' + r + '),"%",""))/100),0)',
      '=K' + r + '+M' + r + '',
      '=K' + r + '-H' + r + ''
    ]]);
    sheet.getRange("R" + r + ":S" + r).setFormulas([[
      '=IF(Q' + r + '="Service","N/A",IFERROR(VLOOKUP(A' + r + ',Inventory!A2:L200,12,FALSE),0))',
      '=IF(Q' + r + '="Service","कार्यशाला में सेवा उपलब्ध",IF(N(R' + r + ')>0,"स्टॉक में उपलब्ध: "&R' + r + '&" पीस","ऑर्डर पर निर्माण (बुकिंग चालू)"))'
    ]]);
    sheet.getRange("AG" + r + ":AH" + r).setFormulas([[
      '=IF(ISBLANK(T' + r + '), "", T' + r + ')',
      '=IF(ISBLANK(AF' + r + '), 1000, AF' + r + ')'
    ]]);
  } else if (name === "Inventory") {
    sheet.getRange("F" + r + ":G" + r).setFormulas([[
      '=SUMIFS(Purchase_Register!G2:G10000,Purchase_Register!D2:D10000,A' + r + ')',
      '=SUMIFS(Production_Register!E2:E10000,Production_Register!C2:C10000,A' + r + ',Production_Register!I2:I10000,"Completed")'
    ]]);
    sheet.getRange("I" + r).setFormula('=SUMIFS(Sales_Register!J2:J10000,Sales_Register!G2:G10000,A' + r + ')');
    sheet.getRange("L" + r + ":R" + r).setFormulas([[
      '=N(E' + r + ')+N(F' + r + ')+N(G' + r + ')+N(H' + r + ')-N(I' + r + ')-N(J' + r + ')',
      '=IFERROR(VLOOKUP(A' + r + ',Item_Master!A2:H200,8,FALSE),0)',
      '=L' + r + '*M' + r + '',
      '=IF(L' + r + '<=0,"OUT OF STOCK",IF(L' + r + '<=K' + r + ',"LOW STOCK - REORDER","OK"))',
      '=IF(A' + r + '="","",IF(OR(LEFT(A' + r + ',4)="VM-H",LEFT(A' + r + ',4)="VM-D",LEFT(A' + r + ',4)="VM-T"),"Individual Serial (एकल पीस सीरियल)","Batch ID (बैच ट्रैकिंग)"))',
      '=IF(A' + r + '="","",IF(L' + r + '<=0,"स्टॉक शून्य (0)",A' + r + '&"-"&IF(TRIM(S' + r + ')="","TDV",UPPER(SUBSTITUTE(TRIM(S' + r + ')," ","")))&"-"&IFERROR(INDEX(Purchase_Register!C2:C1000,MATCH(A' + r + ',Purchase_Register!D2:D1000,0)),"INH")&"-"&TEXT(TODAY(),"YYMM")&"-"&IF(OR(LEFT(A' + r + ',4)="VM-H",LEFT(A' + r + ',4)="VM-D",LEFT(A' + r + ',4)="VM-T"),IF(L' + r + '=1,"001","001 से "&TEXT(L' + r + ',"000")),"B01 (मात्रा: "&L' + r + '&")")))',
      '=IF(A' + r + '="","",IF(LEFT(A' + r + ',4)="VM-H","रीड-बोर्ड के नीचे या धोंकनी फ्रेम पर गुप्त "&IF(TRIM(S' + r + ')="","TDV",UPPER(TRIM(S' + r + ')))&" मार्क",IF(OR(LEFT(A' + r + ',4)="VM-D",LEFT(A' + r + ',4)="VM-T"),"पुड़े के अंदरूनी लकड़ी/धातु घेरे पर गुप्त "&IF(TRIM(S' + r + ')="","TDV",UPPER(TRIM(S' + r + ')))&" मार्क","पैकेजिंग व बैच टैग लेबल ("&IF(TRIM(S' + r + ')="","TDV",UPPER(TRIM(S' + r + ')))&")")))'
    ]]);
  }
}

function ensureStatementSyncFormulas_(ss) {
  var bankSheet = ss.getSheetByName("HDFC_Bank_Statement");
  var summarySheet = ss.getSheetByName("HDFC_Statement_Summary");
  var plSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
  if (bankSheet && bankSheet.getLastRow() >= 10) {
    var vals = bankSheet.getRange(1, 1, bankSheet.getLastRow(), 7).getDisplayValues();
    var lastBalRow = 159;
    for (var i = 0; i < vals.length; i++) {
      if (/total\s*statement/i.test(vals[i].join(" "))) {
        if (i > 6) lastBalRow = i;
        break;
      }
    }
    if (lastBalRow === 159 && vals.length > 10) {
      for (var j = vals.length - 1; j >= 6; j--) {
        if (String(vals[j][6] || "").trim() !== "" && !/reconciliation|audit/i.test(vals[j].join(" "))) {
          lastBalRow = j + 1;
          break;
        }
      }
    }
    bankSheet.getRange("D5:F5").setFormulas([[
      "=ROUND(A5+C5-B5,2)",
      "=G" + lastBalRow,
      "=ROUND(E5-D5,2)"
    ]]);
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

/**
 * Repairs formulas on all active Inventory rows and clears stale #ERROR! formula artifacts
 * in empty rows above the Prioritized Reorder Action Queue.
 */
function repairInventoryFormulasAndErrors() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var invSheet = ss.getSheetByName("Inventory");
  if (!invSheet) {
    SpreadsheetApp.getUi().alert("⚠️ 'Inventory' शीट नहीं मिली।");
    return;
  }
  var invInfo = getInventoryActiveRows_(invSheet, 19);
  var repairedCount = 0;
  invInfo.rows.forEach(function(entry) {
    applyRow2Formulas_(invSheet, entry.rowNum);
    repairedCount++;
  });

  var clearedErrorRows = 0;
  var blankStart = invInfo.lastActiveRow + 1;
  var blankEnd = invInfo.queueStartRow > 1 ? invInfo.queueStartRow - 1 : invSheet.getLastRow();
  if (blankEnd >= blankStart) {
    var maxCols = Math.min(invSheet.getMaxColumns(), 28);
    var blankRange = invSheet.getRange(blankStart, 1, blankEnd - blankStart + 1, maxCols);
    var dispVals = blankRange.getDisplayValues();
    for (var r = 0; r < dispVals.length; r++) {
      var hasSku = String(dispVals[r][0] || "").trim() !== "";
      var rowStr = dispVals[r].join(" ");
      if (!hasSku && /#ERROR!|#VALUE!|#REF!|#N\/A/i.test(rowStr)) {
        invSheet.getRange(blankStart + r, 1, 1, maxCols).clearContent();
        clearedErrorRows++;
      }
    }
  }

  SpreadsheetApp.flush();
  logAuditEvent_("INVENTORY_SELF_HEAL", "Inventory", "ROWS-" + repairedCount, "Repaired " + repairedCount + " SKU rows; cleared " + clearedErrorRows + " error rows");
  SpreadsheetApp.getUi().alert(
    "🧹 इन्वेंट्री फॉर्मूले एवं त्रुटि रिपेयर पूर्ण!\n\n" +
    "• सक्रिय SKU पंक्तियां सत्यापित/रिपेयर: " + repairedCount + "\n" +
    "• खाली पंक्तियों से हटाई गई #ERROR! त्रुटियां: " + clearedErrorRows
  );
}

// ============================================================================
// 6. PROTECTIONS & DROPDOWN CLEANUP
// ============================================================================
function getProtectedFormulaConfig_(ss) {
  var imMax = ss && ss.getSheetByName("Item_Master") ? Math.max(ss.getSheetByName("Item_Master").getLastRow(), 51) : 51;
  var invSheet = ss ? ss.getSheetByName("Inventory") : null;
  var invMax = invSheet ? Math.max(getInventoryActiveRows_(invSheet, 2).lastActiveRow, 32) : 32;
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
      "Orders_Payments": ["O2:O100"],
      "HDFC_Bank_Statement": ["D5:F6"],
      "HDFC_Statement_Summary": ["B17:B17"]
    }
  };
}

/**
 * Rebuilds warning-only protections on formula columns and read-only summary tabs.
 */
function protectAllFormulaColumns() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var count = applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("SELF_HEAL_AND_LOCK", "ALL_TABS", "LOCK-" + count, "Locked " + count + " formula tabs/ranges");
  SpreadsheetApp.getUi().alert("🔒 Self-Healing एवं सुरक्षा सक्रिय (v10.0):\n\n• कुल " + count + " ऑटोमैटिक टैब्स और फॉर्मूला रेंज लॉक कर दिए गए हैं।");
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

/**
 * Removes all editable sheet and range protections across the workbook.
 */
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

// ============================================================================
// 7. SERIAL NUMBER, STOCK MOVEMENT & BULK STOCK ENGINE
// ============================================================================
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
      "Movement_ID", "Date", "SKU_Code", "Item_Name", "Source_Type", "Movement_Type",
      "Qty", "Unit_Cost_₹", "Total_Value_₹", "Serial_Or_Ref_No", "Handled_By"
    ]);
  }
  return sh;
}

function buildItemSerialNumber_(sku, sellerOrOwner, supplierRef, dateObj, seqNum) {
  var cleanSku = String(sku || "ITEM").trim().toUpperCase().replace(/\s+/g, "");
  var seller = resolveSellerCode_(sellerOrOwner);
  var sup = normalizeSupplierTag_(supplierRef);
  var dt = dateObj || new Date();
  var yymm = Utilities.formatDate(dt, CONFIG.TIMEZONE, "yyMM");
  var seq = Number(seqNum) || 1;
  var seqStr = seq < 1000 ? ("000" + seq).slice(-3) : String(seq);
  return cleanSku + "-" + seller + "-" + sup + "-" + yymm + "-" + seqStr;
}

function appendStockMovementLog_(ss, sku, itemName, sourceType, movementType, qty, unitCost, serialOrRef, handledBy) {
  var qtyNum = Number(qty) || 0;
  if (!sku || qtyNum === 0) return;
  var mvSheet = ensureStockMovementSheet_(ss);
  var row = findFirstEmptyRow_(mvSheet, 1, 3);
  if (mvSheet.getMaxRows() < row + 5) mvSheet.insertRowsAfter(mvSheet.getMaxRows(), 20);
  var now = new Date();
  var dateStr = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
  var mvId = "MOV-" + Utilities.formatDate(now, CONFIG.TIMEZONE, "yyMMdd-HHmmss") + "-" + row;
  var costNum = Number(unitCost) || 0;
  var totVal = Math.round(qtyNum * costNum * 100) / 100;
  var actor = resolveSellerCode_(handledBy || CONFIG.DEFAULT_SELLER);
  mvSheet.getRange(row, 1, 1, 11).setValues([[
    mvId,
    dateStr,
    String(sku).trim().toUpperCase(),
    sanitizeBrandText_(itemName || sku),
    sanitizeBrandText_(sourceType || "In-House"),
    sanitizeBrandText_(movementType || "Stock_Reconciliation"),
    qtyNum,
    costNum,
    totVal,
    String(serialOrRef || "").trim(),
    actor
  ]]);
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
  var supCode = normalizeSupplierTag_(supplierInput || getLatestSupplierRefForSku_(ss, cleanSku));
  var now = new Date();
  var yymm = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyMM");
  var dateStr = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
  var prefix = cleanSku + "-" + sellerCode + "-" + supCode + "-" + yymm;
  var nextSeq = getNextSerialSeqForPrefix_(serialSheet, prefix);
  var createdList = [], rowsToAppend = [];
  for (var i = 0; i < qty; i++) {
    var seqNum = nextSeq + i;
    var seqStr = seqNum < 1000 ? ("000" + seqNum).slice(-3) : String(seqNum);
    var serialNo = prefix + "-" + seqStr;
    createdList.push(serialNo);
    rowsToAppend.push([
      serialNo,
      cleanSku,
      sanitizeBrandText_(itemName || cleanSku),
      sanitizeBrandText_(sourceType || (supCode === "INH" ? "In-House" : "Supplier")),
      sanitizeBrandText_(woodBatchNotes || (sellerCode + "/" + supCode)),
      sellerCode,
      dateStr,
      "Available",
      "", "", "",
      "Pending",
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
  var vals = serialSheet.getRange(2, 1, serialSheet.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0] || "").trim().toUpperCase() === cleanSer) {
      var r = i + 2;
      serialSheet.getRange(r, 8, 1, 4).setValues([[
        "Sold / Dispatched",
        customerOrOrderRef ? sanitizeBrandText_(customerOrOrderRef) : "",
        dispatchDateStr || "",
        warrantyTillStr || ""
      ]]);
      break;
    }
  }
}

/**
 * Generates missing serial numbers in Serial_No_Master based on Inventory closing stock
 * or for a specific SKU via interactive prompts.
 */
function generateSerialsFromStockReconciliation() {
  var ui = SpreadsheetApp.getUi();
  var modeResp = ui.prompt(
    "🔢 स्टॉक मिलान से सीरियल नंबर जनरेट करें",
    "मोड चुनें (1 या 2 लिखें):\n1 = Inventory की मात्रा के अनुसार नए सीरियल बनाएं\n2 = किसी एक SKU व पीस संख्या के लिए सीरियल बनाएं",
    ui.ButtonSet.OK_CANCEL
  );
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
      var ivActive = getInventoryActiveRows_(invSheet, 2);
      for (var r = 0; r < ivActive.rows.length; r++) {
        if (String(ivActive.rows[r].values[0] || "").trim().toUpperCase() === targetSku) {
          itemName = String(ivActive.rows[r].values[1] || targetSku).trim();
          break;
        }
      }
    }
    generatedAll = generatedAll.concat(appendGeneratedSerials_(ss, targetSku, itemName, sellerResp.getResponseText(), supResp.getResponseText(), addQty, "Manual_Reconciliation", "स्टॉक मिलान मैनुअल जनरेशन", ""));
  } else {
    var ivActiveAll = getInventoryActiveRows_(invSheet, 19);
    if (ivActiveAll.rows.length === 0) {
      ui.alert("⚠️ Inventory टैब में डेटा नहीं मिला।");
      return;
    }
    var supMap = buildSupplierBySkuMap_(ss);
    var existingSerials = serialSheet.getLastRow() >= 2 ? serialSheet.getRange(2, 1, serialSheet.getLastRow() - 1, 8).getDisplayValues() : [];
    var countBySku = {};
    var maxSeqByPrefix = {};
    for (var s = 0; s < existingSerials.length; s++) {
      var sCode = String(existingSerials[s][0] || "").trim().toUpperCase();
      var sSku = String(existingSerials[s][1] || "").trim().toUpperCase();
      var sStatus = String(existingSerials[s][7] || "Available").trim().toLowerCase();
      if (sCode && sSku && sStatus.indexOf("sold") === -1 && sStatus.indexOf("void") === -1) {
        countBySku[sSku] = (countBySku[sSku] || 0) + 1;
      }
      if (sCode) {
        var lastDash = sCode.lastIndexOf("-");
        if (lastDash > 0) {
          var pfx = sCode.slice(0, lastDash);
          var seqNum = Number(sCode.slice(lastDash + 1)) || 0;
          if (seqNum > (maxSeqByPrefix[pfx] || 0)) maxSeqByPrefix[pfx] = seqNum;
        }
      }
    }
    var now = new Date();
    var yymm = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyMM");
    var dateStr = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
    var batchRows = [];
    for (var i = 0; i < ivActiveAll.rows.length; i++) {
      var rowVals = ivActiveAll.rows[i].values;
      var sku = String(rowVals[0] || "").trim().toUpperCase();
      var name = sanitizeBrandText_(String(rowVals[1] || "").trim());
      var closingQty = Math.floor(Number(String(rowVals[11] || "0").replace(/[^\d.-]/g, "")) || 0);
      var sellerTag = rowVals.length >= 19 ? resolveSellerCode_(rowVals[18]) : CONFIG.DEFAULT_SELLER;
      var isSerialized = (sku.indexOf("VM-H") === 0 || sku.indexOf("VM-D") === 0 || sku.indexOf("VM-T") === 0);
      if (sku && isSerialized && closingQty > 0) {
        var deficit = closingQty - (countBySku[sku] || 0);
        if (deficit > 0) {
          var supCode = normalizeSupplierTag_(supMap[sku] || CONFIG.DEFAULT_SUPPLIER_TAG);
          var prefix = sku + "-" + sellerTag + "-" + supCode + "-" + yymm;
          var nextSeq = (maxSeqByPrefix[prefix] || 0) + 1;
          for (var d = 0; d < deficit; d++) {
            var seqVal = nextSeq + d;
            maxSeqByPrefix[prefix] = seqVal;
            var seqStr = seqVal < 1000 ? ("000" + seqVal).slice(-3) : String(seqVal);
            var serialNo = prefix + "-" + seqStr;
            generatedAll.push(serialNo);
            batchRows.push([
              serialNo,
              sku,
              name || sku,
              supCode === "INH" ? "In-House" : "Supplier",
              sellerTag + "/" + supCode,
              sellerTag,
              dateStr,
              "Available",
              "", "", "",
              "Pending",
              "स्टॉक मिलान के अनुसार जनरेट"
            ]);
          }
          countBySku[sku] = (countBySku[sku] || 0) + deficit;
        }
      }
    }
    if (batchRows.length > 0) {
      var startSerRow = findFirstEmptyRow_(serialSheet, 1, 2);
      if (serialSheet.getMaxRows() < startSerRow + batchRows.length + 5) {
        serialSheet.insertRowsAfter(serialSheet.getMaxRows(), batchRows.length + 20);
      }
      serialSheet.getRange(startSerRow, 1, batchRows.length, 13).setValues(batchRows);
    }
  }
  SpreadsheetApp.flush();
  logAuditEvent_("SERIAL_RECONCILE_GEN", "Serial_No_Master", "COUNT-" + generatedAll.length, "Generated " + generatedAll.length + " serial numbers");
  ui.alert(generatedAll.length === 0 ? "ℹ️ कोई नया सीरियल नंबर बनाने की आवश्यकता नहीं मिली।" : ("✅ कुल " + generatedAll.length + " नए सीरियल नंबर दर्ज हो गए!\n\n" + generatedAll.slice(0, 15).join("\n")));
}

/**
 * Opens a fast, self-contained modal dialog to view and bulk-update Opening Stock,
 * Reorder Level, and Stock Owner across all active Inventory SKUs.
 */
function openBulkStockEditor() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var invSheet = ss.getSheetByName("Inventory");
    if (!invSheet) {
      SpreadsheetApp.getUi().alert("⚠️ 'Inventory' शीट नहीं मिली।");
      return;
    }
    var invInfo = getInventoryActiveRows_(invSheet, 19);
    if (invInfo.rows.length === 0) {
      SpreadsheetApp.getUi().alert("⚠️ Inventory में कोई सक्रिय SKU नहीं मिला।");
      return;
    }
    var items = invInfo.rows.map(function(entry) {
      var r = entry.values;
      return {
        rowNum: entry.rowNum,
        sku: String(r[0] || "").trim().toUpperCase(),
        name: sanitizeBrandText_(String(r[1] || "").trim()),
        cat: String(r[2] || "").trim(),
        unit: String(r[3] || "pcs").trim(),
        opening: Number(String(r[4] || "0").replace(/[^\d.-]/g, "")) || 0,
        reorder: Number(String(r[10] || "0").replace(/[^\d.-]/g, "")) || 0,
        closing: Number(String(r[11] || "0").replace(/[^\d.-]/g, "")) || 0,
        status: String(r[14] || "").trim(),
        owner: r.length >= 19 ? resolveSellerCode_(r[18]) : CONFIG.DEFAULT_SELLER
      };
    });
    var html = HtmlService.createHtmlOutput(buildBulkStockEditorHtml_(items))
      .setWidth(780)
      .setHeight(560);
    SpreadsheetApp.getUi().showModalDialog(html, "📦 थोक ओपनिंग स्टॉक व री-ऑर्डर मैनेजर (Bulk Stock Editor)");
  } catch (err) {
    logSystemError_("openBulkStockEditor", err, "Bulk Stock Editor Open");
    SpreadsheetApp.getUi().alert("❌ थोक स्टॉक मैनेजर खोलने में त्रुटि: " + err.message);
  }
}

/**
 * Applies batched Opening Stock, Reorder Level, and Stock Owner updates to Inventory,
 * logs Stock_Movement entries, and optionally generates missing serial numbers in one pass.
 * @param {{updates: Array<{sku: string, opening: number, reorder: number, owner: string}>, autoGenerateSerials: boolean}} payload
 * @returns {string}
 */
function saveBulkStockUpdates(payload) {
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) {
    return "⚠️ सर्वर व्यस्त है, कृपया कुछ सेकंड बाद पुनः प्रयास करें।";
  }
  try {
    var updates = payload && Array.isArray(payload.updates) ? payload.updates : [];
    if (updates.length === 0) return "ℹ️ कोई परिवर्तन नहीं किया गया।";

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var invSheet = ss.getSheetByName("Inventory");
    if (!invSheet) return "❌ 'Inventory' शीट नहीं मिली।";

    var invInfo = getInventoryActiveRows_(invSheet, 19);
    var rowBySku = {};
    invInfo.rows.forEach(function(entry) {
      rowBySku[String(entry.values[0] || "").trim().toUpperCase()] = entry;
    });

    var supMap = buildSupplierBySkuMap_(ss);
    var now = new Date();
    var dateStr = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
    var yymm = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyMM");
    var mvRows = [];
    var changedItems = [];

    for (var i = 0; i < updates.length; i++) {
      var upd = updates[i];
      var sku = String(upd && upd.sku || "").trim().toUpperCase();
      var entry = rowBySku[sku];
      if (!entry) continue;

      var rNum = entry.rowNum;
      var oldVals = entry.values;
      var oldOpen = Number(String(oldVals[4] || "0").replace(/[^\d.-]/g, "")) || 0;
      var oldReorder = Number(String(oldVals[10] || "0").replace(/[^\d.-]/g, "")) || 0;
      var oldOwner = oldVals.length >= 19 ? resolveSellerCode_(oldVals[18]) : CONFIG.DEFAULT_SELLER;
      var unitCost = Number(String(oldVals[12] || "0").replace(/[^\d.-]/g, "")) || 0;
      var itemName = sanitizeBrandText_(String(oldVals[1] || sku).trim());

      var newOpen = Math.max(0, Number(upd.opening) || 0);
      var newReorder = Math.max(0, Number(upd.reorder) || 0);
      var newOwner = resolveSellerCode_(upd.owner || oldOwner);

      var openChanged = newOpen !== oldOpen;
      var reorderChanged = newReorder !== oldReorder;
      var ownerChanged = newOwner !== oldOwner;
      if (!openChanged && !reorderChanged && !ownerChanged) continue;

      if (!invSheet.getRange(rNum, 12).getFormula()) {
        applyRow2Formulas_(invSheet, rNum);
      }
      if (openChanged) invSheet.getRange(rNum, 5).setValue(newOpen);
      if (reorderChanged) invSheet.getRange(rNum, 11).setValue(newReorder);
      if (ownerChanged && 19 <= invSheet.getMaxColumns()) invSheet.getRange(rNum, 19).setValue(newOwner);

      var deltaOpen = newOpen - oldOpen;
      var supTag = supMap[sku] || CONFIG.DEFAULT_SUPPLIER_TAG;
      if (deltaOpen !== 0) {
        mvRows.push([
          "MOV-" + Utilities.formatDate(now, CONFIG.TIMEZONE, "yyMMdd-HHmmss") + "-" + rNum,
          dateStr,
          sku,
          itemName,
          supTag === "INH" ? "In-House" : "Supplier",
          deltaOpen > 0 ? "Opening_Stock_Add" : "Opening_Stock_Reduce",
          deltaOpen,
          unitCost,
          Math.round(deltaOpen * unitCost * 100) / 100,
          "BULK-OPEN-" + yymm,
          newOwner
        ]);
      }
      changedItems.push({ sku: sku, name: itemName, rNum: rNum, owner: newOwner, supTag: supTag, deltaOpen: deltaOpen });
    }

    if (changedItems.length === 0) return "ℹ️ किसी भी पंक्ति में मान नहीं बदला गया।";

    SpreadsheetApp.flush();

    if (mvRows.length > 0) {
      var mvSheet = ensureStockMovementSheet_(ss);
      var mvStart = findFirstEmptyRow_(mvSheet, 1, 3);
      if (mvSheet.getMaxRows() < mvStart + mvRows.length + 5) {
        mvSheet.insertRowsAfter(mvSheet.getMaxRows(), mvRows.length + 20);
      }
      mvSheet.getRange(mvStart, 1, mvRows.length, 11).setValues(mvRows);
    }

    var generatedSerialCount = 0;
    if (payload && payload.autoGenerateSerials === true) {
      var closingColVals = invInfo.lastActiveRow >= 2
        ? invSheet.getRange(2, 12, invInfo.lastActiveRow - 1, 1).getValues()
        : [];
      var serialSheet = ensureSerialNoMasterSheet_(ss);
      var existingSerials = serialSheet.getLastRow() >= 2 ? serialSheet.getRange(2, 1, serialSheet.getLastRow() - 1, 8).getDisplayValues() : [];
      var countBySku = {};
      var maxSeqByPrefix = {};
      for (var s = 0; s < existingSerials.length; s++) {
        var sCode = String(existingSerials[s][0] || "").trim().toUpperCase();
        var sSku = String(existingSerials[s][1] || "").trim().toUpperCase();
        var sSt = String(existingSerials[s][7] || "Available").trim().toLowerCase();
        if (sCode && sSku && sSt.indexOf("sold") === -1 && sSt.indexOf("void") === -1) {
          countBySku[sSku] = (countBySku[sSku] || 0) + 1;
        }
        if (sCode) {
          var dashIdx = sCode.lastIndexOf("-");
          if (dashIdx > 0) {
            var pfx = sCode.slice(0, dashIdx);
            var sq = Number(sCode.slice(dashIdx + 1)) || 0;
            if (sq > (maxSeqByPrefix[pfx] || 0)) maxSeqByPrefix[pfx] = sq;
          }
        }
      }
      var serialRows = [];
      for (var c = 0; c < changedItems.length; c++) {
        var ch = changedItems[c];
        var isSerialized = (ch.sku.indexOf("VM-H") === 0 || ch.sku.indexOf("VM-D") === 0 || ch.sku.indexOf("VM-T") === 0);
        if (!isSerialized) continue;
        var cIdx = ch.rNum - 2;
        var closingQty = (cIdx >= 0 && cIdx < closingColVals.length) ? Math.floor(Number(closingColVals[cIdx][0]) || 0) : 0;
        var deficit = closingQty - (countBySku[ch.sku] || 0);
        if (deficit > 0) {
          var prefix = ch.sku + "-" + ch.owner + "-" + ch.supTag + "-" + yymm;
          var nextSeq = (maxSeqByPrefix[prefix] || 0) + 1;
          for (var d = 0; d < deficit; d++) {
            var seqVal = nextSeq + d;
            maxSeqByPrefix[prefix] = seqVal;
            var seqStr = seqVal < 1000 ? ("000" + seqVal).slice(-3) : String(seqVal);
            serialRows.push([
              prefix + "-" + seqStr,
              ch.sku,
              ch.name,
              ch.supTag === "INH" ? "In-House" : "Supplier",
              ch.owner + "/" + ch.supTag,
              ch.owner,
              dateStr,
              "Available",
              "", "", "",
              "Pending",
              "थोक स्टॉक अपडेट के बाद स्वतः जनरेट"
            ]);
            generatedSerialCount++;
          }
          countBySku[ch.sku] = (countBySku[ch.sku] || 0) + deficit;
        }
      }
      if (serialRows.length > 0) {
        var serStart = findFirstEmptyRow_(serialSheet, 1, 2);
        if (serialSheet.getMaxRows() < serStart + serialRows.length + 5) {
          serialSheet.insertRowsAfter(serialSheet.getMaxRows(), serialRows.length + 20);
        }
        serialSheet.getRange(serStart, 1, serialRows.length, 13).setValues(serialRows);
      }
    }

    logAuditEvent_("BULK_STOCK_UPDATE", "Inventory", "ITEMS-" + changedItems.length, "Updated " + changedItems.length + " SKU(s); Serials: " + generatedSerialCount);
    return "✅ थोक स्टॉक अपडेट पूर्ण!\n• अपडेट किए गए SKU: " + changedItems.length + "\n• Stock_Movement लॉग: " + mvRows.length + "\n• नए जनरेट किए गए सीरियल: " + generatedSerialCount;
  } catch (err) {
    logSystemError_("saveBulkStockUpdates", err, "Bulk Stock Save");
    return "❌ सेव करने में त्रुटि: " + err.message;
  } finally {
    lock.releaseLock();
  }
}

function buildBulkStockEditorHtml_(items) {
  var itemsJson = JSON.stringify(items).replace(/<\/script/gi, "<\\/script");
  var html = [
    '<!DOCTYPE html>',
    '<html lang="hi"><head><meta charset="utf-8">',
    '<style>',
    '  * { box-sizing: border-box; font-family: "Segoe UI", Roboto, Arial, sans-serif; }',
    '  body { margin: 0; padding: 12px; background: #f8fafc; color: #1e293b; font-size: 12.5px; }',
    '  .toolbar { display: flex; gap: 8px; align-items: center; margin-bottom: 10px; flex-wrap: wrap; }',
    '  .toolbar input[type="text"] { flex: 1; min-width: 220px; padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 6px; }',
    '  .toolbar select { padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; }',
    '  .table-wrap { max-height: 360px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; }',
    '  table { width: 100%; border-collapse: collapse; font-size: 12px; }',
    '  th { position: sticky; top: 0; background: #1e3a8a; color: #fff; text-align: left; padding: 8px 6px; font-weight: 600; z-index: 1; }',
    '  td { padding: 6px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }',
    '  tr.changed { background: #eff6ff; }',
    '  input[type="number"] { width: 72px; padding: 4px 6px; border: 1px solid #cbd5e1; border-radius: 4px; text-align: right; }',
    '  select.own-sel { padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }',
    '  .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10.5px; font-weight: 700; }',
    '  .b-ok { background: #dcfce7; color: #166534; }',
    '  .b-low { background: #fef9c3; color: #854d0e; }',
    '  .b-out { background: #fee2e2; color: #991b1b; }',
    '  .footer { margin-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }',
    '  .btn { padding: 8px 16px; border: none; border-radius: 6px; background: #1d4ed8; color: #fff; font-weight: 700; cursor: pointer; font-size: 12.5px; }',
    '  .btn:hover { background: #1e40af; }',
    '  .btn:disabled { background: #94a3b8; cursor: not-allowed; }',
    '  .status { margin-top: 8px; padding: 8px; border-radius: 6px; display: none; white-space: pre-wrap; font-size: 12px; }',
    '  .s-ok { display: block; background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46; }',
    '  .s-err { display: block; background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; }',
    '</style></head><body>',
    '<div class="toolbar">',
    '  <input type="text" id="filterText" placeholder="🔍 SKU या आइटम नाम से खोजें..." oninput="renderRows()">',
    '  <select id="filterStatus" onchange="renderRows()">',
    '    <option value="ALL">सभी स्थिति (All)</option>',
    '    <option value="OUT">OUT OF STOCK</option>',
    '    <option value="LOW">LOW STOCK - REORDER</option>',
    '    <option value="OK">OK</option>',
    '  </select>',
    '  <span id="changedCount" style="font-weight:600;color:#1d4ed8;">0 बदलाव</span>',
    '</div>',
    '<div class="table-wrap"><table>',
    '  <thead><tr><th>SKU</th><th>आइटम नाम</th><th>Closing</th><th>स्थिति</th><th>Opening Stock</th><th>Reorder Lvl</th><th>Owner</th></tr></thead>',
    '  <tbody id="tblBody"></tbody>',
    '</table></div>',
    '<div class="footer">',
    '  <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="autoSerialChk" checked> बढ़े हुए सीरियल आइटम (VM-H/D/T) के लिए ऑटो सीरियल बनाएं</label>',
    '  <button class="btn" id="saveBtn" onclick="saveAll()">💾 सभी बदलाव सेव करें</button>',
    '</div>',
    '<div id="statusMsg" class="status"></div>',
    '<script>',
    'var ITEMS = ' + itemsJson + ';',
    'var EDITS = {};',
    'function esc(s) { return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }',
    'function onFieldEdit(sku, field, val) {',
    '  var orig = ITEMS.find(function(x) { return x.sku === sku; });',
    '  if (!orig) return;',
    '  if (!EDITS[sku]) EDITS[sku] = { sku: sku, opening: orig.opening, reorder: orig.reorder, owner: orig.owner };',
    '  EDITS[sku][field] = (field === "owner") ? val : Math.max(0, Number(val) || 0);',
    '  if (EDITS[sku].opening === orig.opening && EDITS[sku].reorder === orig.reorder && EDITS[sku].owner === orig.owner) delete EDITS[sku];',
    '  document.getElementById("changedCount").textContent = Object.keys(EDITS).length + " बदलाव";',
    '  var tr = document.getElementById("row_" + sku);',
    '  if (tr) tr.className = EDITS[sku] ? "changed" : "";',
    '}',
    'function renderRows() {',
    '  var q = document.getElementById("filterText").value.trim().toLowerCase();',
    '  var stF = document.getElementById("filterStatus").value;',
    '  var html = "";',
    '  ITEMS.forEach(function(it) {',
    '    if (q && (it.sku + " " + it.name + " " + it.cat).toLowerCase().indexOf(q) === -1) return;',
    '    if (stF === "OUT" && it.status !== "OUT OF STOCK") return;',
    '    if (stF === "LOW" && it.status !== "LOW STOCK - REORDER") return;',
    '    if (stF === "OK" && it.status !== "OK") return;',
    '    var cur = EDITS[it.sku] || it;',
    '    var cls = it.status === "OUT OF STOCK" ? "b-out" : (it.status === "LOW STOCK - REORDER" ? "b-low" : "b-ok");',
    '    html += "<tr id=\'row_" + esc(it.sku) + "\' class=\'" + (EDITS[it.sku] ? "changed" : "") + "\'>" +',
    '      "<td><b>" + esc(it.sku) + "</b></td>" +',
    '      "<td>" + esc(it.name) + "</td>" +',
    '      "<td style=\'text-align:right;font-weight:700;\'>" + it.closing + " " + esc(it.unit) + "</td>" +',
    '      "<td><span class=\'badge " + cls + "\'>" + esc(it.status) + "</span></td>" +',
    '      "<td><input type=\'number\' min=\'0\' value=\'" + cur.opening + "\' onchange=\'onFieldEdit(\\"" + esc(it.sku) + "\\",\\"opening\\",this.value)\'></td>" +',
    '      "<td><input type=\'number\' min=\'0\' value=\'" + cur.reorder + "\' onchange=\'onFieldEdit(\\"" + esc(it.sku) + "\\",\\"reorder\\",this.value)\'></td>" +',
    '      "<td><select class=\'own-sel\' onchange=\'onFieldEdit(\\"" + esc(it.sku) + "\\",\\"owner\\",this.value)\'>" +',
    '      ["TDV","HCV","AV"].map(function(o){ return "<option value=\'" + o + "\'" + (cur.owner === o ? " selected" : "") + ">" + o + "</option>"; }).join("") +',
    '      "</select></td></tr>";',
    '  });',
    '  document.getElementById("tblBody").innerHTML = html || "<tr><td colspan=\'7\' style=\'text-align:center;padding:16px;\'>कोई मेल खाने वाला आइटम नहीं मिला।</td></tr>";',
    '}',
    'function saveAll() {',
    '  var list = Object.keys(EDITS).map(function(k) { return EDITS[k]; });',
    '  if (list.length === 0) { showMsg("ℹ️ कोई बदलाव नहीं किया गया है।", true); return; }',
    '  var btn = document.getElementById("saveBtn"); btn.disabled = true;',
    '  showMsg("⏳ " + list.length + " SKU सेव हो रहे हैं...", false);',
    '  google.script.run.withSuccessHandler(function(res) {',
    '    btn.disabled = false;',
    '    var isErr = String(res).indexOf("❌") === 0 || String(res).indexOf("⚠️") === 0;',
    '    showMsg(res, isErr);',
    '    if (!isErr) {',
    '      list.forEach(function(u) { var it = ITEMS.find(function(x){ return x.sku === u.sku; }); if (it) { it.opening = u.opening; it.reorder = u.reorder; it.owner = u.owner; } });',
    '      EDITS = {}; document.getElementById("changedCount").textContent = "0 बदलाव"; renderRows();',
    '    }',
    '  }).withFailureHandler(function(err) {',
    '    btn.disabled = false; showMsg("❌ त्रुटि: " + err.message, true);',
    '  }).saveBulkStockUpdates({ updates: list, autoGenerateSerials: document.getElementById("autoSerialChk").checked });',
    '}',
    'function showMsg(msg, isErr) {',
    '  var el = document.getElementById("statusMsg"); el.textContent = msg; el.className = "status " + (isErr ? "s-err" : "s-ok");',
    '}',
    'renderRows();',
    '<' + '/script></body></html>'
  ];
  return html.join("\n");
}

// ============================================================================
// 8. ADMIN TOOLS, BACKUPS & FINANCIAL SNAPSHOTS
// ============================================================================
/**
 * Prompts for opening cash and HDFC bank balances and updates Profit_Loss_Cash_Flow formulas.
 */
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
  cfSheet.getRange("H14:J14").setFormulas([["=I14+J14", "=I9", "=J9"]]);
  applyProtectionsInternal_(ss);
  SpreadsheetApp.flush();
  logAuditEvent_("OPENING_BALANCE_SET", "Profit_Loss_Cash_Flow", "OPEN-" + totalOpen, "Cash: ₹" + openCash + " | HDFC: ₹" + openBank);
  ui.alert("✅ प्रारंभिक शेष सफलतापूर्वक अपडेट हो गया!\n\n• प्रारंभिक तिजोरी नकद: ₹" + openCash.toLocaleString("en-IN") + "\n• प्रारंभिक HDFC बैंक: ₹" + openBank.toLocaleString("en-IN"));
}

/**
 * Synchronizes HDFC bank statement formulas with HDFC_Statement_Summary and Profit_Loss_Cash_Flow.
 * @param {boolean} [suppressAlert=false] - Suppresses the UI alert dialog when running headless.
 * @returns {{status: string, liveBalance?: number, calculatedBalance?: number, variance?: number, summaryStatus?: string, plNovBalance?: number}}
 */
function syncHdfcBankReconciliation(suppressAlert) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var bankSheet = ss.getSheetByName("HDFC_Bank_Statement");
  var summarySheet = ss.getSheetByName("HDFC_Statement_Summary");
  var plSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
  if (!bankSheet || !summarySheet || !plSheet) {
    console.warn("syncHdfcBankReconciliation: missing required sheets");
    if (!suppressAlert) {
      SpreadsheetApp.getUi().alert("⚠️ आवश्यक टैब्स (HDFC_Bank_Statement / HDFC_Statement_Summary / Profit_Loss_Cash_Flow) नहीं मिले।");
    }
    return { status: "missing_sheets" };
  }
  ensureStatementSyncFormulas_(ss);
  SpreadsheetApp.flush();
  var liveBal = Number(bankSheet.getRange("E5").getValue()) || 0;
  var calcBal = Number(bankSheet.getRange("D5").getValue()) || 0;
  var variance = Math.round((liveBal - calcBal) * 100) / 100;
  var summaryStatus = String(summarySheet.getRange("B17").getValue() || "");
  var plNovBal = Number(plSheet.getRange("J9").getValue()) || 0;
  logAuditEvent_("HDFC_STATEMENT_SYNC", "HDFC_Statement_Summary", "SYNC-HDFC", "Live: ₹" + liveBal + " | Calc: ₹" + calcBal + " | Var: ₹" + variance + " | PL_Nov: ₹" + plNovBal);
  if (!suppressAlert) {
    SpreadsheetApp.getUi().alert(
      "🔄 HDFC स्टेटमेंट व कैश-फ़्लो सिंक पूर्ण!\n\n" +
      "• लाइव बैंक बैलेंस (HDFC_Bank_Statement E5): ₹" + liveBal.toLocaleString("en-IN") + "\n" +
      "• गणना किया गया बैलेंस (D5): ₹" + calcBal.toLocaleString("en-IN") + "\n" +
      "• मिलान अंतर (Variance): ₹" + variance.toLocaleString("en-IN") + "\n" +
      "• सारांश स्थिति (HDFC_Statement_Summary B17): " + (summaryStatus || "VERIFIED & BALANCED") + "\n" +
      "• P&L कैश फ़्लो नवंबर बैंक (J9): ₹" + plNovBal.toLocaleString("en-IN")
    );
  }
  return {
    status: "ok",
    liveBalance: liveBal,
    calculatedBalance: calcBal,
    variance: variance,
    summaryStatus: summaryStatus,
    plNovBalance: plNovBal
  };
}

/**
 * Displays a diagnostic alert summarizing required tabs, secrets, protections, and active triggers.
 */
function checkProtectionStatus() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sProt = ss.getProtections(SpreadsheetApp.ProtectionType.SHEET).length;
  var rProt = ss.getProtections(SpreadsheetApp.ProtectionType.RANGE).length;
  var requiredTabs = [
    "Dashboard", "Item_Master", "Website_Catalog", "Sales_Register", "Audit_Logs",
    "Purchase_Register", "Expenses_Register", "Inventory", "Production_Register",
    "Customer_CRM", "Supplier_Register", "Orders_Payments", "Profit_Loss_Cash_Flow",
    "Zoho_Import", "HDFC_Bank_Statement", "HDFC_Statement_Summary",
    "Cash_Bank_Liquidity", "Owner_Settlement_Summary", "Workshop_Repair_Register"
  ];
  var missing = requiredTabs.filter(function(t) { return !ss.getSheetByName(t); });
  var hasFormTrigger = false, hasBackupTrigger = false, hasGateTrigger = false;
  try {
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      var fn = triggers[i].getHandlerFunction();
      if (fn === "onFormSubmit") hasFormTrigger = true;
      if (fn === "createDailyBackup") hasBackupTrigger = true;
      if (fn === "enforceWorkflowGates") hasGateTrigger = true;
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
    "🛡️ विश्वकर्मा म्यूज़िकल्स - सिस्टम एवं सुरक्षा स्टेटस (v10.0):\n\n" +
    "• मुख्य V3/V4 टैब्स जांच: " + (missing.length === 0 ? "✅ सभी 19 मुख्य टैब्स उपलब्ध हैं" : "⚠️ अनुपस्थित: " + missing.join(", ")) + "\n" +
    "• भुगतान सुरक्षा नियम: ✅ PAYMENT_REVIEW सक्रिय (HDFC/UPI VERIFIED होने तक होल्ड)\n" +
    "• ScriptProperties जाँच: " + secretSummary + "\n" +
    "• लॉक किए गए पूर्ण टैब्स: " + sProt + " | फॉर्मूला रेंज: " + rProt + "\n" +
    "• ऑनलाइन ऑर्डर ट्रिगर (onFormSubmit): " + (hasFormTrigger ? "✅ सक्रिय" : "⚠️ निष्क्रिय") + "\n" +
    "• वर्कफ़्लो लॉक ट्रिगर (enforceWorkflowGates): " + (hasGateTrigger ? "✅ सक्रिय" : "⚠️ निष्क्रिय") + "\n" +
    "• डेली रात 11 बजे बैकअप ट्रिगर (createDailyBackup): " + (hasBackupTrigger ? "✅ सक्रिय" : "⚠️ निष्क्रिय") + "\n" +
    "• आधिकारिक ईमेल: " + CONFIG.OWNER_EMAIL
  );
}

/**
 * Recreates the core installable triggers (onFormSubmit, enforceWorkflowGates, createDailyBackup).
 */
// ⚠️ Deletes existing onFormSubmit, enforceWorkflowGates, and createDailyBackup triggers before recreating them - verify you don't need any custom trigger schedules.
function repairAllSystemTriggers() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var targetHandlers = { "onFormSubmit": true, "enforceWorkflowGates": true, "createDailyBackup": true };
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (targetHandlers[t.getHandlerFunction()]) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("onFormSubmit").forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger("enforceWorkflowGates").forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger("createDailyBackup").timeBased().everyDays(1).atHour(23).create();
  logAuditEvent_("ALL_TRIGGERS_REPAIRED", "SYSTEM", "TRIGGERS_3", "Activated onFormSubmit, enforceWorkflowGates, and daily 23:00 backup trigger");
  SpreadsheetApp.getUi().alert(
    "⚡ सभी सिस्टम ऑटो-ट्रिगर सक्रिय हो गए हैं!\n\n" +
    "• onFormSubmit: ऑनलाइन ऑर्डर स्वचालन सक्रिय\n" +
    "• enforceWorkflowGates: ऑर्डर व कार्यशाला गेट सुरक्षा सक्रिय\n" +
    "• createDailyBackup: प्रतिदिन रात 11 बजे ऑटो-बैकअप सक्रिय"
  );
}

/**
 * Displays an alert listing all OUT OF STOCK and LOW STOCK - REORDER SKUs from Inventory.
 */
function showLowStockReorderReport() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var invSheet = ss.getSheetByName("Inventory");
  var invInfo = getInventoryActiveRows_(invSheet, 19);
  if (invInfo.rows.length === 0) {
    SpreadsheetApp.getUi().alert("⚠️ Inventory टैब में डेटा नहीं मिला।");
    return;
  }
  var outOfStock = [], lowStock = [];
  for (var i = 0; i < invInfo.rows.length; i++) {
    var r = invInfo.rows[i].values;
    var sku = String(r[0] || "").trim().toUpperCase();
    var name = sanitizeBrandText_(String(r[1] || "").trim());
    var status = String(r[14] || "").trim().toUpperCase();
    if (!sku || sku.indexOf("VM-") !== 0 || !name) continue;
    if (status !== "OUT OF STOCK" && status !== "LOW STOCK - REORDER") continue;
    var reorderLvl = String(r[10] || "1").trim();
    var closing = String(r[11] || "0").trim();
    var owner = r.length >= 19 ? resolveSellerCode_(r[18]) : CONFIG.DEFAULT_SELLER;
    var line = "• " + sku + " (" + owner + "): " + name + " [स्टॉक: " + closing + " / न्यूनतम: " + reorderLvl + "]";
    if (status === "OUT OF STOCK") outOfStock.push(line);
    else lowStock.push(line);
  }
  var totalAlerts = outOfStock.length + lowStock.length;
  if (totalAlerts === 0) {
    SpreadsheetApp.getUi().alert("✅ सभी वस्तुएं पर्याप्त स्टॉक में हैं (0 कम स्टॉक अलर्ट)।");
    return;
  }
  var msg = "⚠️ कम स्टॉक एवं री-ऑर्डर प्राथमिकता रिपोर्ट (कुल: " + totalAlerts + ")\n" +
    "============================================\n";
  if (outOfStock.length > 0) {
    msg += "🔴 स्टॉक समाप्त (OUT OF STOCK - " + outOfStock.length + "):\n" + outOfStock.slice(0, 10).join("\n") + "\n";
    if (outOfStock.length > 10) msg += "...और " + (outOfStock.length - 10) + " अन्य (Inventory टैब देखें)\n";
    msg += "\n";
  }
  if (lowStock.length > 0) {
    msg += "🟡 कम स्टॉक (LOW STOCK - " + lowStock.length + "):\n" + lowStock.slice(0, 10).join("\n") + "\n";
    if (lowStock.length > 10) msg += "...और " + (lowStock.length - 10) + " अन्य (Inventory टैब देखें)\n";
  }
  SpreadsheetApp.getUi().alert(msg);
}

/**
 * Displays a summary alert of active, ready, and delivered repair jobs from Workshop_Repair_Register.
 */
function showWorkshopRepairSummary() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var repSheet = ss.getSheetByName("Workshop_Repair_Register");
  if (!repSheet) {
    SpreadsheetApp.getUi().alert("⚠️ Workshop_Repair_Register टैब नहीं मिला।");
    return;
  }
  if (repSheet.getLastRow() < 2) {
    SpreadsheetApp.getUi().alert("🛠️ कार्यशाला मरम्मत सारांश:\n\n• वर्तमान में कोई सक्रिय या लंबित रिपेयर जॉब दर्ज नहीं है।");
    return;
  }
  var repCols = resolveHeaderMap_(repSheet, {
    job: { candidates: ["Job ID"], fallback: 1 },
    owner: { candidates: ["Owner / Craftsman Tag"], fallback: 3 },
    cust: { candidates: ["Customer Name"], fallback: 4 },
    inst: { candidates: ["Instrument Name & SKU"], fallback: 7 },
    prom: { candidates: ["Promised Completion Date"], fallback: 12 },
    stat: { candidates: ["Work Status"], fallback: 13 },
    bal: { candidates: ["Final Balance Due"], fallback: 17 }
  }, 17);
  var colJob = repCols.job - 1;
  var colOwner = repCols.owner - 1;
  var colCust = repCols.cust - 1;
  var colInst = repCols.inst - 1;
  var colProm = repCols.prom - 1;
  var colStat = repCols.stat - 1;
  var colBal = repCols.bal - 1;
  var rows = repSheet.getRange(2, 1, repSheet.getLastRow() - 1, Math.max(repSheet.getLastColumn(), 17)).getDisplayValues();
  var activeList = [], readyList = [], deliveredDues = [], deliveredCount = 0, totalDue = 0;
  for (var i = 0; i < rows.length; i++) {
    var jid = String(rows[i][colJob] || "").trim();
    if (!jid) continue;
    var cust = sanitizeBrandText_(String(rows[i][colCust] || "").trim());
    var inst = sanitizeBrandText_(String(rows[i][colInst] || "").trim());
    var owner = String(rows[i][colOwner] || "").trim();
    var prom = String(rows[i][colProm] || "").trim();
    var stat = String(rows[i][colStat] || "Received").trim();
    var bal = Number(String(rows[i][colBal] || "0").replace(/[^\d.-]/g, "")) || 0;
    if (/delivered/i.test(stat)) {
      deliveredCount++;
      if (bal > 0) {
        totalDue += bal;
        deliveredDues.push("• " + jid + " | " + cust + " (बकाया: ₹" + bal.toLocaleString("en-IN") + ")");
      }
    } else if (/ready/i.test(stat)) {
      readyList.push("• " + jid + " (" + owner + ") | " + cust + " - " + inst + (bal > 0 ? " [शेष: ₹" + bal + "]" : ""));
    } else {
      activeList.push("• " + jid + " (" + owner + ") | " + cust + " [" + stat + (prom ? ", वादा: " + prom : "") + "]");
    }
  }
  var msg = "🛠️ कार्यशाला रिपेयर एवं ट्यूनिंग सारांश\n============================================\n" +
    "• प्रक्रियाधीन कार्य (Active WIP): " + activeList.length + "\n" +
    "• डिलीवरी के लिए तैयार (Ready): " + readyList.length + "\n" +
    "• पूर्ण व सुपुर्द कार्य (Delivered): " + deliveredCount + "\n" +
    "• डिलीवर जॉब्स बकाया: ₹" + totalDue.toLocaleString("en-IN") + "\n";
  if (activeList.length > 0) msg += "\n🔧 सक्रिय जॉब्स:\n" + activeList.slice(0, 6).join("\n") + "\n";
  if (readyList.length > 0) msg += "\n✅ तैयार जॉब्स:\n" + readyList.slice(0, 6).join("\n") + "\n";
  if (deliveredDues.length > 0) msg += "\n⚠️ बकाया वसूली:\n" + deliveredDues.slice(0, 5).join("\n");
  SpreadsheetApp.getUi().alert(msg);
}

/**
 * Displays an alert summarizing customer receivables and supplier/owner payables.
 */
function showReceivablesAndPayablesSummary() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sSheet = ss.getSheetByName("Sales_Register");
  var oSheet = ss.getSheetByName("Orders_Payments");
  var spSheet = ss.getSheetByName("Supplier_Register");
  var ownSheet = ss.getSheetByName("Owner_Settlement_Summary");
  var salesDue = 0, salesDueList = [];
  if (sSheet && sSheet.getLastRow() >= 2) {
    var sRows = sSheet.getRange(2, 1, sSheet.getLastRow() - 1, 22).getValues();
    for (var i = 0; i < sRows.length; i++) {
      var bal = Number(sRows[i][21]) || 0;
      if (bal > 0) {
        salesDue += bal;
        salesDueList.push("• " + (sRows[i][1] || "Bill") + " | " + sanitizeBrandText_(sRows[i][3] || "") + ": ₹" + bal.toLocaleString("en-IN"));
      }
    }
  }
  var orderDue = 0, reviewOrders = 0;
  if (oSheet && oSheet.getLastRow() >= 2) {
    var ordCols = resolveHeaderMap_(oSheet, {
      oid: { candidates: ["Order ID"], fallback: 12 },
      bal: { candidates: ["Balance Due"], fallback: 15 },
      pay: { candidates: ["Payment Status"], fallback: 16 }
    }, 18);
    var cOid = ordCols.oid - 1;
    var cBal = ordCols.bal - 1;
    var cPay = ordCols.pay - 1;
    var oRows = oSheet.getRange(2, 1, oSheet.getLastRow() - 1, Math.max(oSheet.getLastColumn(), 18)).getValues();
    for (var j = 0; j < oRows.length; j++) {
      if (!String(oRows[j][cOid] || "").trim()) continue;
      orderDue += Number(oRows[j][cBal]) || 0;
      if (String(oRows[j][cPay] || "").trim().toUpperCase() === "PAYMENT_REVIEW") reviewOrders++;
    }
  }
  var supPayable = 0, supPayList = [];
  if (spSheet && spSheet.getLastRow() >= 2) {
    var spRows = spSheet.getRange(2, 1, spSheet.getLastRow() - 1, 10).getValues();
    for (var k = 0; k < spRows.length; k++) {
      var pay = Number(spRows[k][9]) || 0;
      if (pay > 0) {
        supPayable += pay;
        supPayList.push("• " + sanitizeBrandText_(spRows[k][1] || spRows[k][0]) + ": ₹" + pay.toLocaleString("en-IN"));
      }
    }
  }
  var ownerPayable = 0;
  if (ownSheet && ownSheet.getLastRow() >= 12) {
    var ownRows = ownSheet.getRange(10, 1, 3, 12).getValues();
    for (var m = 0; m < ownRows.length; m++) {
      ownerPayable += Number(ownRows[m][11]) || 0;
    }
  }
  var msg = "💳 ग्राहक लेनदारी एवं सप्लायर देनदारी सारांश\n============================================\n" +
    "1️⃣ ग्राहकों से लेनदारी (Receivables):\n" +
    "• बिक्री रजिस्टर बकाया: ₹" + salesDue.toLocaleString("en-IN") + " (" + salesDueList.length + " बिल)\n" +
    "• ऑनलाइन ऑर्डर बकाया: ₹" + orderDue.toLocaleString("en-IN") + " (PAYMENT_REVIEW: " + reviewOrders + ")\n\n" +
    "2️⃣ देनदारी एवं निपटान (Payables):\n" +
    "• सप्लायरों को देय: ₹" + supPayable.toLocaleString("en-IN") + " (" + supPayList.length + " सप्लायर)\n" +
    "• शिल्पी / पार्टनर निपटान देय: ₹" + ownerPayable.toLocaleString("en-IN") + "\n";
  if (salesDueList.length > 0) msg += "\n📌 प्रमुख ग्राहक बकाया:\n" + salesDueList.slice(0, 5).join("\n") + "\n";
  if (supPayList.length > 0) msg += "\n📌 सप्लायर बकाया:\n" + supPayList.slice(0, 5).join("\n");
  SpreadsheetApp.getUi().alert(msg);
}

/**
 * Read-only daily business digest: summarizes low-stock alerts, pending PAYMENT_REVIEW orders,
 * active workshop repair jobs, and open system errors, emailing the summary to CONFIG.OWNER_EMAIL.
 * @returns {{status: string, lowStockCount: number, pendingOrderCount: number, activeRepairCount: number, openErrorCount: number}}
 */
function sendDailyBusinessDigest() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("No active spreadsheet available for daily business digest.");
  }
  var dateStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd-MMM-yyyy");
  console.log("Generating read-only daily business digest for " + dateStr + "...");

  // 1. Read-only scan: Low-stock & out-of-stock alerts from Inventory
  var outOfStock = [], lowStock = [];
  var invSheet = ss.getSheetByName("Inventory");
  var invInfo = getInventoryActiveRows_(invSheet, 19);
  for (var i = 0; i < invInfo.rows.length; i++) {
    var invRow = invInfo.rows[i].values;
    var sku = String(invRow[0] || "").trim().toUpperCase();
    var itemName = sanitizeBrandText_(String(invRow[1] || "").trim());
    var stockStatus = String(invRow[14] || "").trim().toUpperCase();
    if (!sku || sku.indexOf("VM-") !== 0 || !itemName) continue;
    if (stockStatus !== "OUT OF STOCK" && stockStatus !== "LOW STOCK - REORDER") continue;
    var minLvl = String(invRow[10] || "1").trim();
    var closingQty = String(invRow[11] || "0").trim();
    var ownerTag = invRow.length >= 19 ? resolveSellerCode_(invRow[18]) : CONFIG.DEFAULT_SELLER;
    var stockLine = "• " + sku + " (" + ownerTag + "): " + itemName + " [स्टॉक: " + closingQty + " / न्यूनतम: " + minLvl + "]";
    if (stockStatus === "OUT OF STOCK") outOfStock.push(stockLine);
    else lowStock.push(stockLine);
  }
  var totalLowStock = outOfStock.length + lowStock.length;

  // 2. Read-only scan: Pending PAYMENT_REVIEW orders from Orders_Payments
  var pendingOrders = [];
  var ordSheet = ss.getSheetByName("Orders_Payments");
  if (ordSheet && ordSheet.getLastRow() >= 2) {
    var ordCols = resolveHeaderMap_(ordSheet, {
      oid: { candidates: ["Order ID"], fallback: 12 },
      tot: { candidates: ["Total Amount"], fallback: 13 },
      pay: { candidates: ["Payment Status"], fallback: 16 }
    }, 16);
    var cOid = ordCols.oid - 1;
    var cTot = ordCols.tot - 1;
    var cPay = ordCols.pay - 1;
    var ordRows = ordSheet.getRange(2, 1, ordSheet.getLastRow() - 1, Math.max(ordSheet.getLastColumn(), 16)).getDisplayValues();
    for (var j = 0; j < ordRows.length; j++) {
      var oid = String(ordRows[j][cOid] || "").trim();
      var payStat = String(ordRows[j][cPay] || "").trim().toUpperCase();
      if (!oid || payStat !== "PAYMENT_REVIEW") continue;
      var custName = sanitizeBrandText_(String(ordRows[j][1] || "").trim());
      var custMob = String(ordRows[j][2] || "").trim();
      var totAmt = Number(String(ordRows[j][cTot] || "0").replace(/[^\d.-]/g, "")) || 0;
      pendingOrders.push("• " + oid + " | " + custName + (custMob ? " (" + custMob + ")" : "") + " | ₹" + totAmt.toLocaleString("en-IN"));
    }
  }

  // 3. Read-only scan: Active workshop repair jobs from Workshop_Repair_Register
  var activeRepairs = [];
  var repSheet = ss.getSheetByName("Workshop_Repair_Register");
  if (repSheet && repSheet.getLastRow() >= 2) {
    var repCols = resolveHeaderMap_(repSheet, {
      job: { candidates: ["Job ID"], fallback: 1 },
      owner: { candidates: ["Owner / Craftsman Tag"], fallback: 3 },
      cust: { candidates: ["Customer Name"], fallback: 4 },
      inst: { candidates: ["Instrument Name & SKU"], fallback: 7 },
      prom: { candidates: ["Promised Completion Date"], fallback: 12 },
      stat: { candidates: ["Work Status"], fallback: 13 },
      bal: { candidates: ["Final Balance Due"], fallback: 17 }
    }, 17);
    var rJob = repCols.job - 1;
    var rOwner = repCols.owner - 1;
    var rCust = repCols.cust - 1;
    var rInst = repCols.inst - 1;
    var rProm = repCols.prom - 1;
    var rStat = repCols.stat - 1;
    var rBal = repCols.bal - 1;
    var repRows = repSheet.getRange(2, 1, repSheet.getLastRow() - 1, Math.max(repSheet.getLastColumn(), 17)).getDisplayValues();
    for (var k = 0; k < repRows.length; k++) {
      var jobId = String(repRows[k][rJob] || "").trim();
      if (!jobId) continue;
      var workStat = String(repRows[k][rStat] || "Received").trim();
      if (/delivered/i.test(workStat)) continue;
      var rCustName = sanitizeBrandText_(String(repRows[k][rCust] || "").trim());
      var rInstName = sanitizeBrandText_(String(repRows[k][rInst] || "").trim());
      var rOwnerTag = String(repRows[k][rOwner] || "").trim();
      var rPromDate = String(repRows[k][rProm] || "").trim();
      var rBalDue = Number(String(repRows[k][rBal] || "0").replace(/[^\d.-]/g, "")) || 0;
      activeRepairs.push(
        "• " + jobId + (rOwnerTag ? " (" + rOwnerTag + ")" : "") + " | " + rCustName +
        (rInstName ? " - " + rInstName : "") + " [" + workStat +
        (rPromDate ? ", वादा: " + rPromDate : "") + "]" +
        (rBalDue > 0 ? " (शेष: ₹" + rBalDue.toLocaleString("en-IN") + ")" : "")
      );
    }
  }

  // 4. Read-only scan: Open system errors from Error_Command_Center
  var openErrorCount = 0;
  var errSheet = ss.getSheetByName(CONFIG.ERROR_LOG_SHEET);
  if (errSheet && errSheet.getLastRow() >= 2) {
    var errStatuses = errSheet.getRange(2, 6, errSheet.getLastRow() - 1, 1).getDisplayValues();
    for (var eIdx = 0; eIdx < errStatuses.length; eIdx++) {
      if (/^open$/i.test(String(errStatuses[eIdx][0] || "").trim())) openErrorCount++;
    }
  }

  var subject = "📊 विश्वकर्मा म्यूज़िकल्स - दैनिक व्यापार सारांश (" + dateStr + ") | Stock: " +
    totalLowStock + " | Review: " + pendingOrders.length + " | Repairs: " + activeRepairs.length +
    (openErrorCount > 0 ? " | Errors: " + openErrorCount : "");

  var body = "नमस्ते तुलसी दास जी,\n\n" +
    CONFIG.BUSINESS_NAME + " का दैनिक व्यापार सारांश (" + dateStr + "):\n" +
    "============================================\n\n" +
    "1️⃣ कम स्टॉक एवं री-ऑर्डर अलर्ट (कुल: " + totalLowStock + ")\n" +
    (outOfStock.length > 0
      ? "🔴 स्टॉक समाप्त (" + outOfStock.length + "):\n" + outOfStock.slice(0, 15).join("\n") +
        (outOfStock.length > 15 ? "\n...और " + (outOfStock.length - 15) + " अन्य (Inventory देखें)" : "") + "\n\n"
      : "") +
    (lowStock.length > 0
      ? "🟡 कम स्टॉक (" + lowStock.length + "):\n" + lowStock.slice(0, 15).join("\n") +
        (lowStock.length > 15 ? "\n...और " + (lowStock.length - 15) + " अन्य (Inventory देखें)" : "") + "\n\n"
      : "") +
    (totalLowStock === 0 ? "✅ सभी वस्तुएं पर्याप्त स्टॉक में हैं।\n\n" : "") +
    "2️⃣ लंबित PAYMENT_REVIEW ऑर्डर (कुल: " + pendingOrders.length + ")\n" +
    (pendingOrders.length > 0
      ? pendingOrders.slice(0, 15).join("\n") +
        (pendingOrders.length > 15 ? "\n...और " + (pendingOrders.length - 15) + " अन्य (Orders_Payments देखें)" : "") + "\n\n"
      : "✅ कोई भी PAYMENT_REVIEW ऑर्डर लंबित नहीं है।\n\n") +
    "3️⃣ सक्रिय कार्यशाला रिपेयर जॉब्स (कुल: " + activeRepairs.length + ")\n" +
    (activeRepairs.length > 0
      ? activeRepairs.slice(0, 15).join("\n") +
        (activeRepairs.length > 15 ? "\n...और " + (activeRepairs.length - 15) + " अन्य (Workshop_Repair_Register देखें)" : "") + "\n\n"
      : "✅ वर्तमान में कोई सक्रिय रिपेयर जॉब लंबित नहीं है।\n\n") +
    "4️⃣ सिस्टम त्रुटि केंद्र (Error_Command_Center): " +
    (openErrorCount > 0 ? ("⚠️ " + openErrorCount + " Open त्रुटि(यां) — Logs Viewer में जाँचें।\n\n") : "✅ 0 Open त्रुटियां।\n\n") +
    "सादर,\nविश्वकर्मा ERP सिस्टम (Read-Only Digest)";

  GmailApp.sendEmail(CONFIG.OWNER_EMAIL, subject, body);
  console.log("Daily business digest sent to " + CONFIG.OWNER_EMAIL +
    " (LowStock=" + totalLowStock + ", PendingOrders=" + pendingOrders.length +
    ", ActiveRepairs=" + activeRepairs.length + ", OpenErrors=" + openErrorCount + ")");

  return {
    status: "ok",
    lowStockCount: totalLowStock,
    pendingOrderCount: pendingOrders.length,
    activeRepairCount: activeRepairs.length,
    openErrorCount: openErrorCount
  };
}

/**
 * Menu wrapper that sends the read-only daily business digest email and displays a confirmation dialog.
 */
function sendDailyBusinessDigestWithAlert() {
  try {
    var summary = sendDailyBusinessDigest();
    SpreadsheetApp.getUi().alert(
      "📧 दैनिक व्यापार सारांश ईमेल भेज दिया गया!\n\n" +
      "• प्राप्तकर्ता: " + CONFIG.OWNER_EMAIL + "\n" +
      "• कम स्टॉक अलर्ट: " + summary.lowStockCount + "\n" +
      "• PAYMENT_REVIEW ऑर्डर: " + summary.pendingOrderCount + "\n" +
      "• सक्रिय रिपेयर जॉब्स: " + summary.activeRepairCount + "\n" +
      "• Open सिस्टम त्रुटियां: " + summary.openErrorCount
    );
  } catch (err) {
    console.error("sendDailyBusinessDigestWithAlert failed:", err);
    SpreadsheetApp.getUi().alert("❌ दैनिक सारांश ईमेल भेजने में त्रुटि: " + err.message);
  }
}

/**
 * Schedules sendDailyBusinessDigest() to run automatically every morning at the chosen hour (0-23).
 * Defaults to 9 AM if no valid hour is provided.
 * @param {number} [hour=9] - Hour of day in 24-hour format (0-23) in the script timezone.
 */
// ⚠️ Deletes existing sendDailyBusinessDigest triggers to avoid duplicate runs -
// verify you don't need any of them (e.g., one on another schedule).
function setupDailyBusinessDigestTrigger(hour) {
  var targetHour = (typeof hour === "number" && isFinite(hour) && hour >= 0 && hour <= 23)
    ? Math.floor(hour)
    : 9;
  var handler = "sendDailyBusinessDigest";
  ScriptApp.getProjectTriggers()
    .filter(function(t) { return t.getHandlerFunction() === handler; })
    .forEach(function(t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger(handler)
    .timeBased()
    .everyDays(1)
    .atHour(targetHour)
    .create();

  console.log("Scheduled " + handler + " daily at " + targetHour + ":00 (" + CONFIG.TIMEZONE + ")");
  logAuditEvent_("DAILY_DIGEST_TRIGGER_SET", "SYSTEM", "DIGEST_HR_" + targetHour, "Scheduled daily digest at " + targetHour + ":00");
}

/**
 * Prompts the user for a morning hour (0-23) and schedules the daily business digest trigger.
 */
function promptAndSetDailyDigestHour() {
  var ui = SpreadsheetApp.getUi();
  var resp = ui.prompt(
    "⏰ दैनिक व्यापार सारांश ईमेल समय सेट करें",
    "कृपया वह घंटा दर्ज करें (0 से 23 के बीच, 24-घंटे के प्रारूप में) जब आप प्रतिदिन ईमेल प्राप्त करना चाहते हैं (जैसे सुबह 9 बजे के लिए 9):",
    ui.ButtonSet.OK_CANCEL
  );
  if (resp.getSelectedButton() !== ui.Button.OK) return;
  var raw = String(resp.getResponseText() || "").trim();
  if (!/^\d{1,2}$/.test(raw)) {
    ui.alert("⚠️ कृपया 0 से 23 के बीच एक मान्य पूर्ण संख्या दर्ज करें।");
    return;
  }
  var hour = Number(raw);
  if (hour < 0 || hour > 23) {
    ui.alert("⚠️ समय 0 से 23 के बीच होना चाहिए।");
    return;
  }
  try {
    setupDailyBusinessDigestTrigger(hour);
    ui.alert("✅ दैनिक व्यापार सारांश ट्रिगर अपडेट हो गया!\n\n• नया समय: प्रतिदिन " + hour + ":00 (" + CONFIG.TIMEZONE + ")\n• प्राप्तकर्ता: " + CONFIG.OWNER_EMAIL);
  } catch (err) {
    console.error("promptAndSetDailyDigestHour failed:", err);
    ui.alert("❌ ट्रिगर सेट करने में त्रुटि: " + err.message);
  }
}

/**
 * Removes all scheduled triggers for sendDailyBusinessDigest() to pause automatic daily digest emails.
 */
function disableDailyBusinessDigestTrigger() {
  var ui = SpreadsheetApp.getUi();
  try {
    var handler = "sendDailyBusinessDigest";
    var matching = ScriptApp.getProjectTriggers().filter(function(t) {
      return t.getHandlerFunction() === handler;
    });
    if (matching.length === 0) {
      ui.alert("ℹ️ वर्तमान में कोई सक्रिय दैनिक व्यापार सारांश ट्रिगर नहीं मिला।");
      return;
    }
    matching.forEach(function(t) { ScriptApp.deleteTrigger(t); });
    console.log("Removed " + matching.length + " trigger(s) for " + handler);
    logAuditEvent_("DAILY_DIGEST_TRIGGER_DISABLED", "SYSTEM", "DIGEST_OFF", "Removed " + matching.length + " daily digest trigger(s)");
    ui.alert("🔕 दैनिक व्यापार सारांश ईमेल रोक दिए गए हैं!\n\n• हटाए गए ट्रिगर: " + matching.length + "\n• आवश्यकता होने पर आप मेनू से इसे पुनः सक्रिय कर सकते हैं।");
  } catch (err) {
    console.error("disableDailyBusinessDigestTrigger failed:", err);
    ui.alert("❌ दैनिक सारांश ट्रिगर हटाने में त्रुटि: " + err.message);
  }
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

function pruneOldBackupsInternal_(backupFolder, maxKeep) {
  try {
    var autoFiles = [];
    var files = backupFolder.getFiles();
    while (files.hasNext()) {
      var f = files.next();
      if (String(f.getName() || "").indexOf("Vishwakarma_Musicals_AutoBackup_") === 0) {
        autoFiles.push({ file: f, created: f.getDateCreated().getTime() });
      }
    }
    if (autoFiles.length > maxKeep) {
      autoFiles.sort(function(a, b) { return b.created - a.created; });
      for (var i = maxKeep; i < autoFiles.length; i++) {
        autoFiles[i].file.setTrashed(true);
      }
    }
  } catch (e) {
    Logger.log("Backup retention note: " + e.toString());
  }
}

/**
 * Creates a flattened, values-only backup snapshot of the workbook and linked form in 01_Workbook_Backups.
 */
function exportCleanMigrationSnapshot() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var dateStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd_HHmm");
  var exportName = "Vishwakarma_Musicals_ERP_Backup_" + dateStr;
  var file = DriveApp.getFileById(ss.getId());
  var backupFolder = getOrCreateStrictBackupFolder_(ss);
  var copyFile = file.makeCopy(exportName, backupFolder);
  var copySs = SpreadsheetApp.openById(copyFile.getId());
  copySs.getSheets().forEach(function(sheet) {
    if (sheet.getType() !== SpreadsheetApp.SheetType.GRID) return;
    var range = sheet.getDataRange();
    if (range.getNumRows() > 0 && range.getNumColumns() > 0) {
      range.copyTo(range, { contentsOnly: true });
    }
  });
  try {
    var formUrl = ss.getFormUrl();
    if (formUrl) {
      var formObj = FormApp.openByUrl(formUrl);
      DriveApp.getFileById(formObj.getId()).makeCopy("OrderForm_Backup_" + dateStr, backupFolder);
    }
  } catch (formErr) {
    Logger.log("Order form backup note: " + formErr.toString());
  }
  logAuditEvent_("MIGRATION_EXPORT", "01_Workbook_Backups", exportName, "Saved snapshot inside 01_Workbook_Backups");
  SpreadsheetApp.getUi().alert("🚀 क्लीन बैकअप तैयार है!\n\nस्थान: 01_Workbook_Backups\nफ़ाइल: " + exportName);
}

/**
 * Scheduled daily job that creates a values-only backup in 01_Workbook_Backups and prunes old snapshots.
 */
function createDailyBackup() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var dateStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd");
    var backupName = "Vishwakarma_Musicals_AutoBackup_" + dateStr;
    var file = DriveApp.getFileById(ss.getId());
    var backupFolder = getOrCreateStrictBackupFolder_(ss);
    var copyFile = file.makeCopy(backupName, backupFolder);
    var copySs = SpreadsheetApp.openById(copyFile.getId());
    copySs.getSheets().forEach(function(sheet) {
      if (sheet.getType() !== SpreadsheetApp.SheetType.GRID) return;
      var range = sheet.getDataRange();
      if (range.getNumRows() > 0 && range.getNumColumns() > 0) {
        range.copyTo(range, { contentsOnly: true });
      }
    });
    try {
      var formUrl = ss.getFormUrl();
      if (formUrl) {
        var formObj = FormApp.openByUrl(formUrl);
        DriveApp.getFileById(formObj.getId()).makeCopy("OrderForm_AutoBackup_" + dateStr, backupFolder);
      }
    } catch (formErr) {
      Logger.log("Daily form backup note: " + formErr.toString());
    }
    pruneOldBackupsInternal_(backupFolder, CONFIG.MAX_AUTO_BACKUPS || 30);
    logAuditEvent_("DAILY_BACKUP_CREATED", CONFIG.BACKUP_FOLDER_NAME, backupName, "Saved inside 01_Workbook_Backups");
  } catch (err) {
    logSystemError_("createDailyBackup", err, "Daily backup failed");
    try {
      GmailApp.sendEmail(
        CONFIG.OWNER_EMAIL,
        "⚠️ विश्वकर्मा ERP - दैनिक बैकअप विफल",
        "नमस्ते तुलसी दास जी,\n\nआज का स्वचालित दैनिक बैकअप (createDailyBackup) विफल हो गया:\n" +
        (err && err.message ? err.message : String(err)) +
        "\n\nकृपया मेनू से मैनुअल बैकअप (01_Workbook_Backups) बनाएं और Error_Command_Center की जाँच करें।"
      );
    } catch (mailErr) {
      console.error("Backup failure alert email failed:", mailErr);
    }
  }
}

/**
 * Calculates live GST, ITC, sales, purchases, expenses, stock valuation, and liquidity summary.
 */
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
      if (gstRate > 0 || gstTot > 0) taxableSales += taxVal;
      else exemptSales += taxVal;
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
  var invActive = getInventoryActiveRows_(iSheet, 14);
  invActive.rows.forEach(function(entry) {
    stockValuation += Number(String(entry.values[13] || "0").replace(/[^\d.-]/g, "")) || 0;
  });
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
    "📊 विश्वकर्मा म्यूज़िकल्स - लाइव GST एवं वित्तीय सारांश (v10.0)\n" +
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

// ============================================================================
// 9. ZOHO OAUTH & DELHIVERY COURIER API
// ============================================================================
function getDelhiveryRate(pickupPin, deliveryPin, weightGrams) {
  var cleanPickup = String(pickupPin || CONFIG.PICKUP_PINCODE || "488441").replace(/\D/g, "").slice(0, 6);
  var cleanDelivery = String(deliveryPin || "").replace(/\D/g, "").slice(0, 6);
  var wt = Math.max(500, Number(weightGrams) || 5000);
  var slabs = CONFIG.COURIER_SLABS || { LOCAL_PICKUP: 0, HEAVY_8KG_PLUS: 850, MEDIUM_4KG_TO_8KG: 550, LIGHT_UNDER_4KG: 180 };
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
      "&cgm=" + encodeURIComponent(String(wt)) + "&pt=Pre-paid";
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

/**
 * Performs an on-demand Delhivery AWB tracking lookup for Sidebar Panel 6 without background polling.
 * Requires DELHIVERY_API_TOKEN in ScriptProperties and DELHIVERY_TRACKING_API_URL configured.
 * @param {string} awbNumber - Delhivery waybill / AWB number.
 * @returns {{ok: boolean, awb: string, status?: string, location?: string, remarks?: string, docsUrl?: string, message: string}}
 */
function lookupDelhiveryAwbStatus(awbNumber) {
  var cleanAwb = String(awbNumber || "").trim().replace(/[^A-Za-z0-9-]/g, "");
  var docsUrl = DELHIVERY_TRACKING_DOC_BASE + DELHIVERY_TRACKING_DOC_ENDPOINT;
  if (!cleanAwb) {
    return { ok: false, awb: "", docsUrl: docsUrl, message: "⚠️ कृपया मान्य Delhivery AWB / ट्रैकिंग नंबर दर्ज करें।" };
  }
  var secrets = getRuntimeSecrets_();
  if (!secrets.DELHIVERY_API_TOKEN) {
    return { ok: false, awb: cleanAwb, docsUrl: docsUrl, message: "⚠️ ScriptProperties में DELHIVERY_API_TOKEN उपलब्ध नहीं है।" };
  }
  if (!DELHIVERY_TRACKING_API_URL || DELHIVERY_TRACKING_API_URL === "INSERT_DELHIVERY_TRACKING_API_URL_HERE" || !/^https:\/\//i.test(DELHIVERY_TRACKING_API_URL)) {
    return {
      ok: false,
      awb: cleanAwb,
      docsUrl: docsUrl,
      message: "⚠️ Code.gs में DELHIVERY_TRACKING_API_URL कॉन्फ़िगर करना शेष है। संदर्भ: " + docsUrl
    };
  }

  var url = DELHIVERY_TRACKING_API_URL +
    (DELHIVERY_TRACKING_API_URL.indexOf("?") === -1 ? "?" : "&") +
    "waybill=" + encodeURIComponent(cleanAwb);
  var options = {
    method: "get",
    headers: {
      "Authorization": "Token " + secrets.DELHIVERY_API_TOKEN,
      "Content-Type": "application/json"
    },
    muteHttpExceptions: true
  };

  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var resp = UrlFetchApp.fetch(url, options);
      var code = resp.getResponseCode();
      var rawBody = resp.getContentText();

      if (code === 200) {
        var parsed = JSON.parse(rawBody);
        var shipment = (parsed && Array.isArray(parsed.ShipmentData) && parsed.ShipmentData.length > 0 && parsed.ShipmentData[0].Shipment)
          ? parsed.ShipmentData[0].Shipment
          : parsed;
        var stObj = shipment && shipment.Status ? shipment.Status : {};
        var statusText = String(stObj.Status || shipment.status || "Status Available").trim();
        var locText = String(stObj.StatusLocation || shipment.location || "").trim();
        var remText = String(stObj.Instructions || shipment.remarks || "").trim();
        console.log("Delhivery AWB lookup succeeded for " + cleanAwb + " (" + statusText + ")");
        return {
          ok: true,
          awb: cleanAwb,
          status: statusText,
          location: locText,
          remarks: remText,
          docsUrl: docsUrl,
          message: "🚚 AWB " + cleanAwb + ": " + statusText +
            (locText ? " | स्थान: " + locText : "") +
            (remText ? " | विवरण: " + remText : "")
        };
      }
      if (code === 429) {
        var retryAfter = Number(resp.getHeaders()["Retry-After"] || (attempt * 2)) || (attempt * 2);
        console.warn("Delhivery rate limited (429) for AWB " + cleanAwb + ", retrying in " + retryAfter + "s");
        Utilities.sleep(retryAfter * 1000);
        continue;
      }
      if (code >= 400 && code < 500) {
        console.error("Delhivery client error " + code + " for AWB " + cleanAwb + ": " + rawBody);
        return { ok: false, awb: cleanAwb, docsUrl: docsUrl, message: "❌ Delhivery API त्रुटि (" + code + "): ट्रैकिंग जानकारी प्राप्त नहीं हो सकी।" };
      }
      console.warn("Delhivery server error " + code + " on attempt " + attempt + ": " + rawBody);
      Utilities.sleep(Math.pow(2, attempt) * 1000);
    } catch (err) {
      console.error("Delhivery AWB lookup error on attempt " + attempt + ":", err);
      if (attempt === 3) {
        logSystemError_("lookupDelhiveryAwbStatus", err, "AWB: " + cleanAwb);
        return { ok: false, awb: cleanAwb, docsUrl: docsUrl, message: "❌ Delhivery कनेक्शन त्रुटि: " + err.message };
      }
      Utilities.sleep(Math.pow(2, attempt) * 1000);
    }
  }
  return { ok: false, awb: cleanAwb, docsUrl: docsUrl, message: "❌ Delhivery ट्रैकिंग सर्वर से प्रतिक्रिया नहीं मिली।" };
}

/**
 * Read-only test helper to verify Delhivery AWB tracking configuration in the execution log.
 * @param {string} [sampleAwb] - Optional AWB number to test.
 * @returns {Object} Tracking lookup response object.
 */
function testDelhiveryTrackingLookup(sampleAwb) {
  var awb = String(sampleAwb || "").trim();
  if (!awb) {
    console.log("Provide a live Delhivery AWB number to testDelhiveryTrackingLookup('YOUR_AWB') to verify live tracking.");
    return { ok: false, message: "No sample AWB provided." };
  }
  var res = lookupDelhiveryAwbStatus(awb);
  console.log("Delhivery tracking test result: " + JSON.stringify(res));
  return res;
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
          return {
            name: sanitizeBrandText_(li.sku + " - " + li.name),
            hsn_or_sac: li.hsn_or_sac,
            rate: li.rate,
            quantity: li.quantity
          };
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
    logSystemError_("createZohoEstimate", e, referenceNo);
    return "Zoho कनेक्शन त्रुटि";
  }
}

// ============================================================================
// 10. ONLINE ORDER AUTOMATION & PAYMENT VERIFICATION
// ============================================================================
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
    var qty = hasExplicitItems
      ? Number(quantityBySku[sku] || 0)
      : (sku && textUpper.indexOf(sku) !== -1 ? legacyQty : 0);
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
    lineItems.push({
      sku: sku,
      name: itemName,
      hsn_or_sac: hsnCode,
      rate: taxableUnit,
      gst_rate: gstRateStr,
      final_price: finalPrice,
      quantity: qty
    });
  }
  return {
    firstSku: firstSku,
    taxablePrice: totalTaxable,
    gstAmount: totalGst,
    finalPrice: totalFinalPrice,
    weight: totalWeight > 0 ? totalWeight : 5000,
    hsnList: matchedHsns,
    lineItems: lineItems
  };
}

function getOrderItemsFromRowValues_(rowValues, fallbackQty) {
  var skuText = String(rowValues[5] || "").trim();
  var detailText = String(rowValues[6] || rowValues[8] || "").trim();
  var skus = skuText.split(/\s*,\s*/).filter(function(sku) { return sku; });
  var details = detailText.split(/\s*[|,]\s*/).filter(function(detail) { return detail; });
  var items = skus.map(function(sku, index) {
    var match = details[index] ? details[index].match(/\s+x\s+(\d+)\s*$/i) : null;
    return {
      sku: String(sku).trim().toUpperCase(),
      qty: match ? Number(match[1]) : (skus.length === 1 ? Math.max(1, Number(fallbackQty) || 1) : 1)
    };
  });
  if (items.length === 0 && skuText) {
    items.push({ sku: skuText.toUpperCase(), qty: Math.max(1, Number(fallbackQty) || 1) });
  }
  return items;
}

/**
 * Syncs a VERIFIED and Dispatched/Delivered order from Orders_Payments into Sales_Register
 * (deduplicated by Order ID) so Inventory!I (Sales Out) deducts stock automatically.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string[]} rowDisp
 * @param {string} orderId
 * @param {string} sellerCode
 * @param {string} dispSerial
 * @param {number} advancePaidNum
 * @returns {string}
 */
function syncVerifiedOrderToSalesRegister_(ss, rowDisp, orderId, sellerCode, dispSerial, advancePaidNum) {
  var cleanOid = String(orderId || "").trim().toUpperCase();
  if (!cleanOid) return "अमान्य Order ID";
  var sSheet = ss.getSheetByName("Sales_Register");
  var itemSheet = ss.getSheetByName("Item_Master");
  if (!sSheet || !itemSheet) return "Sales_Register या Item_Master नहीं मिला";

  if (sSheet.getLastRow() >= 2) {
    var existingOids = sSheet.getRange(2, 3, sSheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = 0; i < existingOids.length; i++) {
      if (String(existingOids[i][0] || "").trim().toUpperCase() === cleanOid) {
        return "पहले से Sales_Register में दर्ज";
      }
    }
  }

  var rowItems = getOrderItemsFromRowValues_(rowDisp, 1);
  if (rowItems.length === 0) return "कोई मान्य SKU नहीं मिला";
  var itemInfo = getProductPriceAndWeight(itemSheet, rowItems.map(function(it) { return it.sku; }).join(","), 1, rowItems);
  if (!itemInfo.lineItems || itemInfo.lineItems.length === 0) return "Item_Master में SKU मेल नहीं खाया";

  var custName = preventFormulaInjection_(String(rowDisp[1] || "").trim());
  var mobile = String(rowDisp[2] || "").replace(/\D/g, "").slice(-10);
  var address = String(rowDisp[3] || "").trim();
  var pin = String(rowDisp[4] || "").replace(/\D/g, "");
  var rawMode = String(rowDisp[7] || "").trim();
  var payMode = /cash/i.test(rawMode) ? "Cash" : (/bank|neft|rtgs|imps/i.test(rawMode) ? "Bank" : "UPI");
  var isHomeState = /madhya\s*pradesh|\bmp\b|म\.?\s*प्र\.?|मध्य\s*प्रदेश/i.test(address) || /^(45|46|47|48)/.test(pin);
  var placeOfSupply = isHomeState ? CONFIG.HOME_STATE : "Outside Madhya Pradesh";
  var todayStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd");
  var remainingPaid = Math.max(0, Number(advancePaidNum) || 0);
  var postedCount = 0;

  for (var j = 0; j < itemInfo.lineItems.length; j++) {
    var li = itemInfo.lineItems[j];
    var r = findFirstEmptyRow_(sSheet, 1, 7);
    var invNo = itemInfo.lineItems.length > 1 ? ("INV-" + cleanOid + "-" + (j + 1)) : ("INV-" + cleanOid);
    var allocPaid = (j === itemInfo.lineItems.length - 1)
      ? remainingPaid
      : Math.min(remainingPaid, li.final_price);
    remainingPaid = Math.max(0, remainingPaid - allocPaid);
    var supTag = getLatestSupplierRefForSku_(ss, li.sku);
    var serialVal = (j === 0 && dispSerial)
      ? preventFormulaInjection_(dispSerial)
      : buildItemSerialNumber_(li.sku, sellerCode, supTag, new Date(), r - 1);

    var saleRow = [
      todayStr,
      invNo,
      cleanOid,
      custName,
      mobile,
      placeOfSupply,
      li.sku,
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,2,FALSE),""))',
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,3,FALSE),""))',
      li.quantity,
      li.rate,
      0,
      '=IF(G' + r + '="","",MAX(0,(N(J' + r + ')*N(K' + r + '))-N(L' + r + ')))',
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:E200,5,FALSE),""))',
      '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:L200,12,FALSE),0))',
      '=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))',
      '=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))',
      '=IF(G' + r + '="","",IF(F' + r + '<>"Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100),0),0))',
      '=IF(G' + r + '="","",P' + r + '+Q' + r + '+R' + r + ')',
      '=IF(G' + r + '="","",M' + r + '+S' + r + ')',
      allocPaid,
      '=IF(G' + r + '="","",T' + r + '-N(U' + r + '))',
      '=IF(G' + r + '="","",IF(V' + r + '<=0,"Paid",IF(N(U' + r + ')>0,"Partial","Pending")))',
      payMode,
      "",
      '=IF(E' + r + '="","",IFERROR(INDEX(Customer_CRM!A2:A5000,MATCH(E' + r + ',Customer_CRM!D2:D5000,0)),"WALK-IN"))',
      serialVal,
      '=IF(A' + r + '="","",EDATE(A' + r + ',6))'
    ];
    if (29 <= sSheet.getMaxColumns()) saleRow.push(sellerCode);
    sSheet.getRange(r, 1, 1, saleRow.length).setValues([saleRow]);
    appendStockMovementLog_(ss, li.sku, li.name, supTag === "INH" ? "In-House" : "Supplier", "Order_Sale_Out", -li.quantity, li.rate, serialVal, sellerCode);
    postedCount++;
  }
  logAuditEvent_("ORDER_TO_SALES_SYNC", "Sales_Register", cleanOid, "Posted " + postedCount + " SKU row(s) from verified order");
  return "Sales_Register में " + postedCount + " पंक्ति(यां) दर्ज (स्टॉक अपडेटेड)";
}

/**
 * Processes new online orders from Google Form or doPost(), calculates pricing and courier charges,
 * enforces PAYMENT_REVIEW status, and sends an owner notification email.
 * @param {Object} [e] - Form submit event or synthetic order payload.
 */
function onFormSubmit(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var orderSheet = ss.getSheetByName("Orders_Payments");
    var itemSheet = ss.getSheetByName("Item_Master");
    if (!orderSheet || !itemSheet) return;
    var lastRow = (e && e.range) ? e.range.getRow() : Math.max(orderSheet.getLastRow(), 2);
    applyRow2Formulas_(orderSheet, lastRow);
    var ordCols = resolveHeaderMap_(orderSheet, {
      oid: { candidates: ["Order ID"], fallback: 12 },
      total: { candidates: ["Total Amount"], fallback: 13 },
      advance: { candidates: ["Advance Paid"], fallback: 14 },
      payStat: { candidates: ["Payment Status"], fallback: 16 },
      fulfill: { candidates: ["Fulfillment Status"], fallback: 17 },
      retStat: { candidates: ["Return Status"], fallback: 18 },
      refund: { candidates: ["Refund Amount"], fallback: 21 }
    }, 21);
    var maxCols = Math.max(orderSheet.getLastColumn(), ordCols.oid, ordCols.total, ordCols.advance, ordCols.payStat, ordCols.fulfill, ordCols.retStat, ordCols.refund);
    var rowRange = orderSheet.getRange(lastRow, 1, 1, maxCols);
    var rowData = rowRange.getValues()[0];
    var rowFormulas = rowRange.getFormulas()[0];
    var customerName = preventFormulaInjection_(String(rowData[1] || "").trim());
    var mobile = String(rowData[2] || "").trim();
    var address = preventFormulaInjection_(String(rowData[3] || "").trim());
    var deliveryPin = String(rowData[4] || "").trim();
    var skuFromCol = String(rowData[5] || "").trim();
    var qtyDetails = preventFormulaInjection_(String(rowData[6] || "").trim());
    var qtyMatch = qtyDetails.match(/\b(\d+)\b/);
    var qtyVal = (e && Array.isArray(e.items) && e.items.length > 0)
      ? e.items.reduce(function(sum, it) { return sum + (Number(it && it.qty) || 1); }, 0)
      : (qtyMatch ? Math.max(1, Math.min(CONFIG.MAX_ORDER_QTY_PER_SKU || 25, Number(qtyMatch[1]) || 1)) : 1);
    var selectedItem = preventFormulaInjection_(qtyDetails || skuFromCol);
    var paymentMode = String(rowData[7] || "").trim();
    var notes = preventFormulaInjection_(String(rowData[8] || "").trim());
    var customerCat = String(rowData[9] || "").trim();
    var yearStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy");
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

    var writeRow = [];
    for (var cIdx = 0; cIdx < maxCols; cIdx++) {
      writeRow.push(rowFormulas[cIdx] ? rowFormulas[cIdx] : rowData[cIdx]);
    }
    if (itemInfo.lineItems.length > 0) {
      writeRow[5] = skuSummary;
      writeRow[6] = qtyDetails || itemInfo.lineItems.map(function(li) { return li.name + " x " + li.quantity; }).join(" | ");
      skuFromCol = skuSummary;
      selectedItem = itemSummary;
      qtyDetails = writeRow[6];
    } else if (!skuFromCol && itemInfo.firstSku) {
      writeRow[5] = itemInfo.firstSku;
    }
    var courierCharge = getDelhiveryRate(CONFIG.PICKUP_PINCODE, deliveryPin, weightGrams);
    var totalAmount = basePrice + courierCharge;
    var existingPayStatus = String(rowData[ordCols.payStat - 1] || "").trim();
    var hdfcUpiConfirmed = (e && e.hdfcUpiVerified === true) || (existingPayStatus.toUpperCase() === "VERIFIED");
    var payState = resolvePaymentVerificationState_(existingPayStatus, hdfcUpiConfirmed);
    writeRow[ordCols.oid - 1] = orderId;
    writeRow[ordCols.total - 1] = totalAmount;
    writeRow[ordCols.advance - 1] = payState.isVerified ? totalAmount : 0;
    writeRow[ordCols.payStat - 1] = payState.orderPaymentStatus;
    writeRow[ordCols.fulfill - 1] = payState.fulfillmentStatus;
    writeRow[ordCols.retStat - 1] = "None";
    writeRow[ordCols.refund - 1] = 0;
    rowRange.setValues([writeRow]);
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
    logSystemError_("onFormSubmit", err, "Order automation error");
  }
}

/**
 * Prompts for an Order ID and HDFC/UPI UTR reference to mark a PAYMENT_REVIEW order as VERIFIED.
 */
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
  var ordCols = resolveHeaderMap_(orderSheet, {
    oid: { candidates: ["Order ID"], fallback: 12 },
    total: { candidates: ["Total Amount"], fallback: 13 },
    advance: { candidates: ["Advance Paid"], fallback: 14 },
    payStat: { candidates: ["Payment Status"], fallback: 16 },
    fulfill: { candidates: ["Fulfillment Status"], fallback: 17 },
    remarks: { candidates: ["Delivery Date & Remarks", "Remarks"], fallback: 24 }
  }, 24);
  var maxR = orderSheet.getLastRow();
  var orderIds = orderSheet.getRange(2, ordCols.oid, maxR - 1, 1).getDisplayValues();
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
  var maxTargetCols = Math.max(orderSheet.getLastColumn(), ordCols.oid, ordCols.total, ordCols.advance, ordCols.payStat, ordCols.fulfill, ordCols.remarks);
  var rowRange = orderSheet.getRange(targetRow, 1, 1, maxTargetCols);
  var rowVals = rowRange.getValues()[0];
  var rowDisp = rowRange.getDisplayValues()[0];
  var rowFormulas = rowRange.getFormulas()[0];

  var verifiedState = resolvePaymentVerificationState_("VERIFIED", true);
  var totalAmt = Number(rowVals[ordCols.total - 1]) || 0;
  var custName = String(rowDisp[1] || "");
  var selectedItem = String(rowDisp[6] || "");
  var qtyVal = 1;
  var courierCharge = getDelhiveryRate(CONFIG.PICKUP_PINCODE, String(rowDisp[4] || ""), 5000);

  var writeRow = [];
  for (var cIdx = 0; cIdx < maxTargetCols; cIdx++) {
    writeRow.push(rowFormulas[cIdx] ? rowFormulas[cIdx] : rowVals[cIdx]);
  }
  writeRow[ordCols.advance - 1] = totalAmt;
  writeRow[ordCols.payStat - 1] = verifiedState.orderPaymentStatus;
  writeRow[ordCols.fulfill - 1] = verifiedState.fulfillmentStatus;
  writeRow[ordCols.remarks - 1] = preventFormulaInjection_("HDFC/UPI Verified: " + bankRef);
  rowRange.setValues([writeRow]);

  var zohoMsg = "Item_Master नहीं मिला";
  if (itemSheet) {
    var rowItems = getOrderItemsFromRowValues_(rowDisp, qtyVal);
    var itemInfo = getProductPriceAndWeight(itemSheet, rowItems.map(function(item) { return item.sku; }).join(","), 1, rowItems);
    zohoMsg = createZohoEstimate(custName, selectedItem, itemInfo, courierCharge, targetOid, true);
  }
  SpreadsheetApp.flush();
  logAuditEvent_("PAYMENT_VERIFIED", "Orders_Payments", targetOid, "Ref: " + bankRef + " | Zoho: " + zohoMsg);
  ui.alert("✅ ऑर्डर " + targetOid + " सत्यापित हो गया!\n\n• स्थिति: VERIFIED (READY_FOR_PROCESSING)\n• संदर्भ: " + bankRef + "\n• Zoho कोटेशन: " + zohoMsg);
}

// ============================================================================
// 11. WORKFLOW GATES
// ============================================================================
/**
 * Installable onEdit trigger handler that blocks premature status transitions across
 * Orders_Payments, Workshop_Repair_Register, and Production_Register.
 * @param {GoogleAppsScript.Events.SheetsOnEdit} e
 */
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
    var ordCols = resolveHeaderMap_(sheet, {
      oid: { candidates: ["Order ID"], fallback: 12 },
      bal: { candidates: ["Balance Due"], fallback: 15 },
      pay: { candidates: ["Payment Status"], fallback: 16 },
      ful: { candidates: ["Fulfillment Status"], fallback: 17 },
      trk: { candidates: ["Courier Tracking"], fallback: 23 },
      rem: { candidates: ["Delivery Date & Remarks", "Remarks"], fallback: 24 },
      ser: { candidates: ["Dispatched Serial"], fallback: 25 }
    }, 31);
    var cIdxOid = ordCols.oid - 1;
    var cIdxBal = ordCols.bal - 1;
    var cIdxPay = ordCols.pay - 1;
    var cIdxFul = ordCols.ful;
    var cIdxTrk = ordCols.trk - 1;
    var cIdxRem = ordCols.rem - 1;
    var cIdxSer = ordCols.ser - 1;
    var o = sheet.getRange(row, 1, 1, Math.max(sheet.getLastColumn(), 31)).getValues()[0];
    recordId = String(o[cIdxOid] || ("Row-" + row));
    var payStatus = String(o[cIdxPay] || "").trim().toUpperCase();
    var balDue = Number(o[cIdxBal]) || 0;
    var awbNo = String(o[cIdxTrk] || "").trim();
    var delDate = String(o[cIdxRem] || "").trim();
    var serialNo = String(o[cIdxSer] || "").trim();
    if (col === cIdxFul && /dispatch|ship|ready_for_processing|deliver|complet/i.test(newVal)) {
      if (payStatus !== "VERIFIED") {
        blockReason = "बिना HDFC बैंक/UPI भुगतान सत्यापन (Payment Status = VERIFIED) के ऑर्डर आगे नहीं बढ़ाया जा सकता; इसे PAYMENT_REVIEW में रखें।";
      } else if (/dispatch|ship/i.test(newVal) && (balDue > 0 || !serialNo || !awbNo)) {
        blockReason = "पूर्ण भुगतान (Balance Due <= 0), सीरियल नंबर और Delhivery AWB के बिना ऑर्डर Dispatched नहीं हो सकता।";
      } else if (/deliver|complet/i.test(newVal) && (balDue > 0 || !serialNo || !awbNo || !delDate)) {
        blockReason = "डिलीवरी पूर्ण करने से पहले पूर्ण भुगतान, सीरियल नंबर, Delhivery AWB और डिलीवरी विवरण दर्ज होना अनिवार्य है।";
      }
    }
  } else if (sheetName === "Workshop_Repair_Register") {
    var repCols = resolveHeaderMap_(sheet, {
      job: { candidates: ["Job ID"], fallback: 1 },
      stat: { candidates: ["Work Status"], fallback: 13 },
      bal: { candidates: ["Final Balance Due"], fallback: 17 },
      qc: { candidates: ["QC_Status_TDV", "QC Status"], fallback: 25 }
    }, 25);
    var rRow = sheet.getRange(row, 1, 1, Math.max(sheet.getLastColumn(), 25)).getValues()[0];
    recordId = String(rRow[repCols.job - 1] || ("Row-" + row));
    if (col === repCols.stat && /deliver/i.test(newVal)) {
      var qcStatus = String(rRow[repCols.qc - 1] || "").trim();
      var qcPassed = qcStatus !== "" && !/pending|fail|reject|hold|no\b/i.test(qcStatus) && /pass|ok|yes|approv|verif|done/i.test(qcStatus);
      var repBalRaw = String(rRow[repCols.bal - 1] == null ? "" : rRow[repCols.bal - 1]).replace(/[₹,\s]/g, "");
      var repBalDue = Number(repBalRaw) || 0;
      if (!qcPassed || repBalDue > 0) {
        blockReason = "बिना TDV गुणवत्ता जाँच (QC_Status_TDV = Passed) और शून्य बकाया (Final Balance Due <= 0) के रिपेयर जॉब को Delivered नहीं किया जा सकता।";
      }
    }
  } else if (sheetName === "Production_Register") {
    var prodCols = resolveHeaderMap_(sheet, {
      job: { candidates: ["Batch / Job ID", "Job ID"], fallback: 1 },
      stat: { candidates: ["Work Status"], fallback: 9 },
      qc: { candidates: ["Quality Check"], fallback: 10 }
    }, 10);
    var pRow = sheet.getRange(row, 1, 1, Math.max(sheet.getLastColumn(), 10)).getValues()[0];
    recordId = String(pRow[prodCols.job - 1] || ("Row-" + row));
    if (col === prodCols.stat && /complet/i.test(newVal)) {
      var prodQc = String(pRow[prodCols.qc - 1] || "").trim().toLowerCase();
      if (prodQc !== "passed") {
        blockReason = "बिना गुणवत्ता जाँच (Quality Check = Passed) के उत्पादन बैच को Completed नहीं किया जा सकता।";
      }
    }
  }
  if (blockReason !== "") {
    e.range.setValue(e.oldValue !== undefined ? e.oldValue : "");
    logGateBlock_(e.source, sheetName, recordId, blockReason);
    try {
      SpreadsheetApp.getUi().alert("⛔ वर्कफ़्लो लॉक (पिछला चरण अधूरा है)", blockReason, SpreadsheetApp.getUi().ButtonSet.OK);
    } catch (err) {
      e.source.toast(blockReason, "⛔ वर्कफ़्लो लॉक", 8);
    }
  }
}

// ============================================================================
// 12. WEBHOOK & CUSTOMER STATUS API (doGet / doPost)
// ============================================================================
/**
 * Web App GET endpoint serving active Website_Catalog items or safe customer status lookups.
 * @param {GoogleAppsScript.Events.DoGet} e
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (String(params.action || "").trim() === "statusLookup") {
      return handleSafeCustomerStatusLookup_(params);
    }
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var webSheet = ss.getSheetByName("Website_Catalog");
    if (!webSheet || webSheet.getLastRow() < 2) {
      return jsonStatusResponse_({ status: "ok", items: [] });
    }
    var rows = webSheet.getDataRange().getDisplayValues();
    var headers = rows[0];
    var items = [];
    for (var i = 1; i < rows.length; i++) {
      var obj = {};
      for (var c = 0; c < headers.length; c++) {
        obj[headers[c]] = sanitizeBrandText_(rows[i][c]);
      }
      var skuVal = obj["SKU Code"] || obj["SKU"] || "";
      var stVal = String(obj["Product_Status"] || obj["Status"] || "active").trim().toLowerCase();
      if (skuVal && stVal === "active") items.push(obj);
    }
    return jsonStatusResponse_({ status: "ok", items: items });
  } catch (err) {
    logSystemError_("doGet", err, "Web catalog/status GET");
    return jsonStatusResponse_({ status: "error", message: "अनुरोध प्रोसेस करने में त्रुटि हुई। कृपया बाद में पुनः प्रयास करें।" });
  }
}

function handleSafeCustomerStatusLookup_(params) {
  var rawId = String(params.lookupId || params.id || "").trim().toUpperCase();
  var rawLast4 = String(params.mobileLast4 || params.mobile || "").replace(/\D/g, "").slice(-4);
  if (!rawId || rawLast4.length !== 4) {
    return jsonStatusResponse_({ found: false, message: "दिए गए ID और मोबाइल के अंतिम 4 अंकों से कोई रिकॉर्ड मेल नहीं खाया। सहायता के लिए +91 97550 88022 पर कॉल करें।" });
  }
  var cache = CacheService.getScriptCache();
  var failKey = "STATUS_FAIL_" + rawId.replace(/[^A-Z0-9_-]/g, "").slice(0, 40);
  var failCount = Number(cache.get(failKey) || "0") || 0;
  if (failCount >= 10) {
    return jsonStatusResponse_({ found: false, message: "बहुत अधिक असफल प्रयास। कृपया 10 मिनट बाद पुनः प्रयास करें या +91 97550 88022 पर कॉल करें।" });
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var repairData = lookupRepairRecord_(ss, rawId, rawLast4);
  if (repairData) {
    cache.remove(failKey);
    return jsonStatusResponse_({ found: true, recordType: "repair", data: repairData });
  }
  var orderData = lookupOrderRecord_(ss, rawId, rawLast4);
  if (orderData) {
    cache.remove(failKey);
    return jsonStatusResponse_({ found: true, recordType: "order", data: orderData });
  }
  var invoiceData = lookupInvoiceRecord_(ss, rawId, rawLast4);
  if (invoiceData) {
    cache.remove(failKey);
    return jsonStatusResponse_({ found: true, recordType: "invoice", data: invoiceData });
  }
  cache.put(failKey, String(failCount + 1), 600);
  return jsonStatusResponse_({ found: false, message: "दिए गए ID और मोबाइल के अंतिम 4 अंकों से कोई रिकॉर्ड मेल नहीं खाया। सहायता के लिए +91 97550 88022 पर कॉल करें।" });
}

function lookupRepairRecord_(ss, targetId, targetLast4) {
  var sheet = ss.getSheetByName("Workshop_Repair_Register");
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function(h) { return String(h || "").trim(); });
  var idxJob = findStatusHeaderIndex_(headers, ["Job ID"]),
      idxMob = findStatusHeaderIndex_(headers, ["Mobile Number"]),
      idxInst = findStatusHeaderIndex_(headers, ["Instrument Name & SKU"]),
      idxEst = findStatusHeaderIndex_(headers, ["Estimated Cost (₹)"]),
      idxAdv = findStatusHeaderIndex_(headers, ["Advance Paid (₹)"]),
      idxPromised = findStatusHeaderIndex_(headers, ["Promised Completion Date"]),
      idxStatus = findStatusHeaderIndex_(headers, ["Work Status"]),
      idxDeliv = findStatusHeaderIndex_(headers, ["Delivered Date"]),
      idxBal = findStatusHeaderIndex_(headers, ["Final Balance Due (₹)"]);
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var jobId = String(row[idxJob] || "").trim().toUpperCase();
    if (jobId && jobId === targetId && last4Digits_(row[idxMob]) === targetLast4) {
      return {
        id: jobId,
        instrument: sanitizeBrandText_(idxInst >= 0 ? String(row[idxInst] || "").trim() : ""),
        workStatus: idxStatus >= 0 ? String(row[idxStatus] || "Received").trim() : "Received",
        promisedDate: idxPromised >= 0 ? formatStatusDate_(row[idxPromised]) : "",
        deliveredDate: idxDeliv >= 0 ? formatStatusDate_(row[idxDeliv]) : "",
        estimatedCost: idxEst >= 0 ? String(row[idxEst] || "0").trim() : "0",
        advancePaid: idxAdv >= 0 ? String(row[idxAdv] || "0").trim() : "0",
        balanceDue: idxBal >= 0 ? String(row[idxBal] || "₹0").trim() : "₹0",
        policyNote: "मरम्मत व ट्यूनिंग के लिए अमानगंज कार्यशाला में स्वयं आना अनिवार्य है।"
      };
    }
  }
  return null;
}

function lookupOrderRecord_(ss, targetId, targetLast4) {
  var sheet = ss.getSheetByName("Orders_Payments");
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function(h) { return String(h || "").trim(); });
  var idxOrd = findStatusHeaderIndex_(headers, ["Order ID"]),
      idxMob = findOrderMobileIndex_(headers),
      idxItems = findOrderItemSummaryIndex_(headers),
      idxTot = findStatusHeaderIndex_(headers, ["Total Amount (₹)", "Total Amount"]),
      idxBal = findStatusHeaderIndex_(headers, ["Balance Due (₹)", "Balance Due"]),
      idxPay = findStatusHeaderIndex_(headers, ["Payment Status"]),
      idxFulfill = findStatusHeaderIndex_(headers, ["Fulfillment Status"]),
      idxRet = findStatusHeaderIndex_(headers, ["Return Status"]),
      idxRefAmt = findStatusHeaderIndex_(headers, ["Refund Amount (₹)", "Refund Amount"]),
      idxRefMode = findStatusHeaderIndex_(headers, ["Refund Mode & Ref ID", "Refund Mode"]),
      idxTrk = findStatusHeaderIndex_(headers, ["Courier Tracking No", "Courier Tracking"]),
      idxDelivRem = findStatusHeaderIndex_(headers, ["Delivery Date & Remarks", "Remarks"]),
      idxDispSerial = findStatusHeaderIndex_(headers, ["Dispatched Serial / Job No", "Dispatched Serial"]);
  if (idxRefMode < 0 && headers.length > 21) idxRefMode = 21;
  if (idxTrk < 0 && headers.length > 22) idxTrk = 22;
  if (idxDelivRem < 0 && headers.length > 23) idxDelivRem = 23;
  if (idxDispSerial < 0 && headers.length > 24) idxDispSerial = 24;
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var oid = String(row[idxOrd] || "").trim().toUpperCase();
    if (oid && oid === targetId && last4Digits_(row[idxMob]) === targetLast4) {
      return {
        id: oid,
        itemsSummary: sanitizeBrandText_(idxItems >= 0 ? String(row[idxItems] || "").trim() : ""),
        totalAmount: idxTot >= 0 ? String(row[idxTot] || "0").trim() : "0",
        balanceDue: idxBal >= 0 ? String(row[idxBal] || "0").trim() : "0",
        paymentStatus: idxPay >= 0 ? String(row[idxPay] || "PAYMENT_REVIEW").trim() : "PAYMENT_REVIEW",
        fulfillmentStatus: idxFulfill >= 0 ? String(row[idxFulfill] || "PAYMENT_REVIEW").trim() : "PAYMENT_REVIEW",
        returnStatus: idxRet >= 0 ? String(row[idxRet] || "None").trim() : "None",
        refundAmount: idxRefAmt >= 0 ? String(row[idxRefAmt] || "0").trim() : "0",
        refundRef: sanitizeBrandText_(idxRefMode >= 0 ? String(row[idxRefMode] || "").trim() : ""),
        courierTrackingNo: idxTrk >= 0 ? String(row[idxTrk] || "").trim() : "",
        deliveryRemarks: sanitizeBrandText_(idxDelivRem >= 0 ? String(row[idxDelivRem] || "").trim() : ""),
        dispatchedSerialNo: idxDispSerial >= 0 ? String(row[idxDispSerial] || "").trim() : "",
        policyNote: "कूरियर शिपिंग केवल नए वाद्य यंत्रों की खरीद पर लागू है।"
      };
    }
  }
  return null;
}

function lookupInvoiceRecord_(ss, targetId, targetLast4) {
  var sheet = ss.getSheetByName("Sales_Register");
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function(h) { return String(h || "").trim(); });
  var idxInv = findStatusHeaderIndex_(headers, ["Invoice No"]),
      idxMob = findStatusHeaderIndex_(headers, ["Mobile"]),
      idxProd = findStatusHeaderIndex_(headers, ["Product / Service"]),
      idxTot = findStatusHeaderIndex_(headers, ["Total Amount (₹)"]),
      idxBal = findStatusHeaderIndex_(headers, ["Balance Due (₹)"]),
      idxPay = findStatusHeaderIndex_(headers, ["Payment Status"]);
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var inv = String(row[idxInv] || "").trim().toUpperCase();
    if (inv && inv === targetId && last4Digits_(row[idxMob]) === targetLast4) {
      return {
        id: inv,
        itemsSummary: sanitizeBrandText_(idxProd >= 0 ? String(row[idxProd] || "").trim() : ""),
        totalAmount: idxTot >= 0 ? String(row[idxTot] || "0").trim() : "0",
        balanceDue: idxBal >= 0 ? String(row[idxBal] || "0").trim() : "0",
        paymentStatus: idxPay >= 0 ? String(row[idxPay] || "").trim() : "",
        fulfillmentStatus: "Completed / Billed",
        returnStatus: "Check with Workshop",
        refundAmount: "0",
        refundRef: "",
        courierTrackingNo: "",
        deliveryRemarks: "",
        policyNote: "सहायता के लिए +91 97550 88022 पर कॉल करें।"
      };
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
    return Utilities.formatDate(val, CONFIG.TIMEZONE, "yyyy-MM-dd");
  }
  return String(val).trim();
}

function jsonStatusResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function normalizeWebOrderItems_(payload, itemSheet) {
  var rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0 && payload.sku) {
    rawItems = [{ sku: payload.sku, name: payload.selectedItem || payload.sku, qty: payload.qty || 1 }];
  }
  if (rawItems.length === 0) throw new Error("कार्ट में कोई मान्य वाद्य यंत्र नहीं मिला");
  var bySku = {};
  rawItems.forEach(function(item) {
    var sku = String(item && item.sku || "").trim().toUpperCase();
    var qty = Number(item && item.qty || 0);
    if (!/^[A-Z0-9._-]+$/.test(sku)) throw new Error("अमान्य SKU Code");
    if (!Number.isFinite(qty) || qty < 1 || qty > (CONFIG.MAX_ORDER_QTY_PER_SKU || 25) || Math.floor(qty) !== qty) {
      throw new Error("अमान्य मात्रा");
    }
    bySku[sku] = (bySku[sku] || 0) + qty;
    if (bySku[sku] > (CONFIG.MAX_ORDER_QTY_PER_SKU || 25)) {
      throw new Error("किसी SKU की अधिकतम मात्रा सीमा पार हो गई");
    }
  });
  var normalized = Object.keys(bySku).map(function(sku) { return { sku: sku, qty: bySku[sku] }; });
  var info = getProductPriceAndWeight(itemSheet, normalized.map(function(item) { return item.sku; }).join(","), 1, normalized);
  if (info.lineItems.length !== normalized.length) {
    throw new Error("कैटलॉग में एक या अधिक SKU उपलब्ध नहीं हैं");
  }
  return normalized;
}

/**
 * Web App POST endpoint accepting idempotent website orders into Orders_Payments.
 * @param {GoogleAppsScript.Events.DoPost} e
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doPost(e) {
  var lock = LockService.getDocumentLock();
  var lockAcquired = false;
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("अमान्य या खाली अनुरोध डेटा");
    }
    lockAcquired = lock.tryLock(10000);
    if (!lockAcquired) {
      throw new Error("सर्वर व्यस्त है, कृपया कुछ सेकंड बाद पुनः प्रयास करें");
    }
    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var orderSheet = ss.getSheetByName("Orders_Payments");
    var itemSheet = ss.getSheetByName("Item_Master");
    if (!orderSheet || !itemSheet) throw new Error("Orders_Payments या Item_Master शीट उपलब्ध नहीं है");
    var idempotencyKey = String(payload.idempotencyKey || "").trim().replace(/[^A-Za-z0-9._:-]/g, "").slice(0, 120);
    if (!idempotencyKey) idempotencyKey = "legacy-" + Utilities.getUuid();
    var cache = CacheService.getScriptCache();
    var idemKey = "WEB_ORD_IDEM_" + idempotencyKey;
    var cached = cache.get(idemKey);
    if (cached) return jsonStatusResponse_(JSON.parse(cached));
    var customerName = preventFormulaInjection_(String(payload.customerName || "").trim().slice(0, 150));
    var mobile = String(payload.phone || payload.mobile || "").replace(/\D/g, "");
    var address = preventFormulaInjection_(String(payload.address || "").trim().slice(0, 400));
    var deliveryPin = String(payload.pincode || "").replace(/\D/g, "");
    if (!customerName || !/^\d{10}$/.test(mobile) || !/^\d{6}$/.test(deliveryPin) || !address) {
      throw new Error("ग्राहक नाम, 10 अंकों का मोबाइल, 6 अंकों का पिनकोड और पता आवश्यक है");
    }
    var mobThrottleKey = "WEB_ORD_THROTTLE_" + mobile;
    if (cache.get(mobThrottleKey)) {
      throw new Error("कृपया कुछ क्षण प्रतीक्षा करें; इस मोबाइल नंबर से एक ऑर्डर अभी-अभी प्राप्त हुआ है।");
    }
    var normalizedItems = normalizeWebOrderItems_(payload, itemSheet);
    var itemInfo = getProductPriceAndWeight(itemSheet, normalizedItems.map(function(item) { return item.sku; }).join(","), 1, normalizedItems);
    var skuSummary = itemInfo.lineItems.map(function(li) { return li.sku; }).join(", ");
    var qtyDetails = itemInfo.lineItems.map(function(li) { return li.name + " x " + li.quantity; }).join(" | ");
    var row = findFirstEmptyRow_(orderSheet, 1, 2);
    applyRow2Formulas_(orderSheet, row);
    var ts = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss");
    var paymentMode = preventFormulaInjection_(String(payload.paymentMode || "UPI / Bank Transfer").trim().slice(0, 60));
    var notes = preventFormulaInjection_(String(payload.notes || "").trim().slice(0, 300));
    var customerCat = preventFormulaInjection_(String(payload.customerCategory || "Individual").trim().slice(0, 60));
    orderSheet.getRange(row, 1, 1, 11).setValues([[
      ts, customerName, mobile, address, deliveryPin, skuSummary, qtyDetails,
      paymentMode, notes, customerCat, "Website Direct"
    ]]);
    onFormSubmit({ range: orderSheet.getRange(row, 1), items: normalizedItems, hdfcUpiVerified: false });
    SpreadsheetApp.flush();
    var ordCols = resolveHeaderMap_(orderSheet, {
      oid: { candidates: ["Order ID"], fallback: 12 },
      total: { candidates: ["Total Amount"], fallback: 13 },
      payStat: { candidates: ["Payment Status"], fallback: 16 }
    }, 16);
    var maxOrdReadCol = Math.max(ordCols.oid, ordCols.total, ordCols.payStat);
    var ordRowDisp = orderSheet.getRange(row, 1, 1, maxOrdReadCol).getDisplayValues()[0];
    var result = {
      status: "ok",
      orderId: ordRowDisp[ordCols.oid - 1],
      grandTotal: ordRowDisp[ordCols.total - 1],
      paymentStatus: ordRowDisp[ordCols.payStat - 1],
      message: "ऑर्डर दर्ज है। भुगतान सत्यापन के बाद ही तैयारी या डिस्पैच होगा।"
    };
    cache.put(idemKey, JSON.stringify(result), 21600);
    cache.put(mobThrottleKey, "1", 60);
    return jsonStatusResponse_(result);
  } catch (err) {
    logSystemError_("doPost", err, "Web order POST");
    return jsonStatusResponse_({ status: "error", message: String(err && err.message || "ऑर्डर दर्ज करने में त्रुटि हुई") });
  } finally {
    if (lockAcquired) lock.releaseLock();
  }
}

// ============================================================================
// 13. HDFC GMAIL AUTO-RECONCILIATION (OPTIMIZED SINGLE-PASS)
// ============================================================================
/**
 * Read-only diagnostic comparing HDFC_Bank_Statement, HDFC_Statement_Summary,
 * Cash_Bank_Liquidity, and Profit_Loss_Cash_Flow without modifying any cells.
 */
function diagnoseHdfcVarianceReadOnly() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var bankSheet = ss.getSheetByName("HDFC_Bank_Statement");
  var summarySheet = ss.getSheetByName("HDFC_Statement_Summary");
  var liqSheet = ss.getSheetByName("Cash_Bank_Liquidity");
  var plSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");

  var readNum = function(sh, a1) {
    if (!sh) return null;
    var raw = String(sh.getRange(a1).getDisplayValue() || "").replace(/[₹,\s]/g, "");
    var n = Number(raw);
    return isNaN(n) ? null : n;
  };
  var fmt = function(n) {
    return n === null ? "N/A" : ("₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  };

  var stmtCalc = readNum(bankSheet, "D5");
  var stmtLive = readNum(bankSheet, "E5");
  var stmtVar = readNum(bankSheet, "F5");
  var sumBal = readNum(summarySheet, "B16");
  var sumStat = summarySheet ? String(summarySheet.getRange("B17").getDisplayValue() || "") : "N/A";
  var liqStated = readNum(liqSheet, "B10");
  var liqBank = readNum(liqSheet, "C10");
  var liqVar = readNum(liqSheet, "D10");
  var plNovBank = readNum(plSheet, "J9");

  var notes = [];
  if (liqVar !== null && Math.abs(liqVar) > 0.01) {
    notes.push("• Cash_Bank_Liquidity!B10 (" + fmt(liqStated) + ") और C10 (" + fmt(liqBank) + ") के बीच " + fmt(liqVar) + " का अंतर है।");
  }
  if (stmtVar !== null && Math.abs(stmtVar) > 0.01) {
    notes.push("• HDFC_Bank_Statement D5 (" + fmt(stmtCalc) + ") बनाम E5 (" + fmt(stmtLive) + ") अंतर: " + fmt(stmtVar));
  }
  if (notes.length === 0) {
    notes.push("• जांचे गए मुख्य सेलों में कोई अंतर नहीं मिला।");
  }

  SpreadsheetApp.getUi().alert(
    "🔎 HDFC बैंक अंतर जांच (Read-Only Variance Diagnostic)\n" +
    "============================================\n" +
    "• HDFC_Bank_Statement D5 (Calc): " + fmt(stmtCalc) + "\n" +
    "• HDFC_Bank_Statement E5 (Live): " + fmt(stmtLive) + "\n" +
    "• HDFC_Bank_Statement F5 (Var): " + fmt(stmtVar) + "\n" +
    "• HDFC_Statement_Summary B16/B17: " + fmt(sumBal) + " (" + sumStat + ")\n" +
    "• Cash_Bank_Liquidity B10 (Stated): " + fmt(liqStated) + "\n" +
    "• Cash_Bank_Liquidity C10 (Stmt): " + fmt(liqBank) + " | D10: " + fmt(liqVar) + "\n" +
    "• Profit_Loss_Cash_Flow J9: " + fmt(plNovBank) + "\n\n" +
    "📌 निष्कर्ष:\n" + notes.join("\n")
  );
}

/**
 * Menu wrapper that runs syncHdfcGmailToMasterSheet in read-only dry-run mode
 * and shows which transactions would be imported without writing to the sheet.
 */
function previewHdfcGmailSyncDryRun() {
  var res = syncHdfcGmailToMasterSheet({ dryRun: true });
  if (!res || res.status === "locked") {
    SpreadsheetApp.getUi().alert("⚠️ बैंक सिंक लॉक व्यस्त है; कृपया कुछ सेकंड बाद पुनः प्रयास करें।");
    return;
  }
  if (res.status === "error") {
    SpreadsheetApp.getUi().alert("❌ HDFC Gmail ड्राई-रन प्रीव्यू में त्रुटि आई। कृपया Error_Command_Center देखें।");
    return;
  }
  var items = res.previewItems || [];
  if (items.length === 0) {
    SpreadsheetApp.getUi().alert(
      "🔍 HDFC Gmail सिंक प्रीव्यू (Dry-Run)\n\n" +
      "• पिछले 14 दिनों में कोई नया अन-रिकन्सिल्ड HDFC लेनदेन नहीं मिला।\n" +
      "• वर्तमान अंतिम स्टेटमेंट बैलेंस: ₹" + (res.latestBalance || 0).toLocaleString("en-IN")
    );
    return;
  }
  var lines = items.slice(0, 15).map(function(it) {
    return "• " + it.date + " | Ref: " + it.refNo + " | Dr: ₹" + it.dr + " | Cr: ₹" + it.cr + " | Bal: ₹" + it.bal;
  });
  SpreadsheetApp.getUi().alert(
    "🔍 HDFC Gmail सिंक प्रीव्यू (Dry-Run — कोई डेटा लिखा नहीं गया)\n" +
    "============================================\n" +
    "• संभावित नए लेनदेन: " + items.length + "\n" +
    "• अनुमानित नया बैलेंस: ₹" + (res.latestBalance || 0).toLocaleString("en-IN") + "\n\n" +
    lines.join("\n") +
    (items.length > 15 ? "\n...और " + (items.length - 15) + " अन्य लेनदेन" : "")
  );
}

/**
 * Menu wrapper that runs manual Gmail + HDFC bank reconciliation and shows a summary alert.
 */
function runManualBankReconciliationWithAlert() {
  var res = runManualBankReconciliation();
  if (!res || res.status !== "COMPLETED") {
    SpreadsheetApp.getUi().alert("⚠️ बैंक सिंक अभी नहीं चल सका (" + (res && res.message ? res.message : "Locked") + ")। कृपया कुछ सेकंड बाद पुनः प्रयास करें।");
    return;
  }
  var sync = res.syncResult || {};
  var recon = res.reconciliation || {};
  SpreadsheetApp.getUi().alert(
    "🏦 HDFC Gmail एवं बैंक कैश-फ़्लो सिंक पूर्ण!\n\n" +
    "• Gmail से नए लेनदेन: " + (sync.reconciledCount || 0) + "\n" +
    "• लाइव बैंक बैलेंस (E5): ₹" + (recon.liveBalance || 0).toLocaleString("en-IN") + "\n" +
    "• स्टेटमेंट बैलेंस (D5): ₹" + (recon.calculatedBalance || 0).toLocaleString("en-IN") + "\n" +
    "• मिलान अंतर (Variance): ₹" + (recon.variance || 0).toLocaleString("en-IN") + "\n" +
    "• सारांश स्थिति: " + (recon.summaryStatus || "CHECK") + "\n" +
    "• P&L नवंबर बैंक शेष (J9): ₹" + (recon.plNovBalance || 0).toLocaleString("en-IN")
  );
}

/**
 * Parses recent HDFC Bank alert emails from Gmail and appends new transactions to HDFC_Bank_Statement.
 * Supports `dryRun: true` to preview pending transactions without modifying the workbook.
 * @param {{skipLock?: boolean, skipFlush?: boolean, dryRun?: boolean}} [options]
 * @returns {{status: string, reconciledCount: number, latestBalance: number, previewItems?: Array<Object>}}
 */
function syncHdfcGmailToMasterSheet(options) {
  var opts = options || {};
  var isDryRun = opts.dryRun === true;
  var lock = opts.skipLock ? null : LockService.getScriptLock();
  if (lock && !lock.tryLock(10000)) {
    console.warn("syncHdfcGmailToMasterSheet: script lock busy");
    return { status: "locked", reconciledCount: 0, latestBalance: 0 };
  }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var stmtSheet = ss.getSheetByName("HDFC_Bank_Statement");
    var auditSheet = ss.getSheetByName(CONFIG.AUDIT_LOG_SHEET);
    var existingRefs = {};
    var lastBal = 26382.30;
    var totalRow = -1;
    if (stmtSheet && stmtSheet.getLastRow() >= 2) {
      var sVals = stmtSheet.getRange(1, 1, stmtSheet.getLastRow(), Math.max(stmtSheet.getLastColumn(), 8)).getDisplayValues();
      for (var r = 0; r < sVals.length; r++) {
        var joined = sVals[r].join(" ");
        if (totalRow === -1 && /total\s*statement/i.test(joined)) {
          totalRow = r + 1;
        }
        if (/total\s*statement|reconciliation\s*summary|audit\s*trail/i.test(joined)) continue;
        var refInRow = String(sVals[r][2] || "").trim();
        if (refInRow) existingRefs[refInRow] = true;
        if (r >= 1) {
          var parsedBal = Number(String(sVals[r][6] || "").replace(/[₹,\s]/g, ""));
          if (!isNaN(parsedBal) && parsedBal > 0) lastBal = parsedBal;
        }
      }
    }
    var threads = GmailApp.search('from:alerts@hdfcbank.bank.in ("2917" OR "debited" OR "credited") newer_than:14d', 0, 50);
    var messagesByThread = threads.length > 0 ? GmailApp.getMessagesForThreads(threads) : [];
    var reconciledCount = 0;
    var rowsToInsert = [];
    var auditRowsToAppend = [];
    var previewItems = [];
    var startMs = Date.now();
    for (var t = threads.length - 1; t >= 0; t--) {
      if (Date.now() - startMs > 240000) break;
      var msgs = messagesByThread[t] || [];
      for (var m = 0; m < msgs.length; m++) {
        var plain = String(msgs[m].getPlainBody() || "").replace(/\s+/g, " ").trim();
        if (plain.indexOf("2917") === -1) continue;
        var refMatch = plain.match(/UPI(?:\s+transaction)?\s+Reference\s+No\.?:?\s*([A-Za-z0-9]+)/i);
        var refNo = refMatch ? String(refMatch[1]).trim() : "";
        if (!refNo || existingRefs[refNo]) continue;
        var dr = 0, cr = 0, dt = "", party = "";
        var drMatch = plain.match(/Rs\.?\s*([0-9,]+(?:\.[0-9]{1,2})?)\s+is\s+debited\s+from\s+your\s+account\s+ending\s+2917\s+towards\s+(.+?)\s+on\s+(\d{2}-\d{2}-\d{2,4})/i);
        var crMatch = plain.match(/Rs\.?\s*([0-9,]+(?:\.[0-9]{1,2})?)\s+has\s+been\s+successfully\s+credited\s+to\s+your\s+HDFC\s+Bank\s+account\s+ending\s+in\s+2917/i);
        if (drMatch) {
          dr = Number(String(drMatch[1]).replace(/,/g, "")) || 0;
          party = String(drMatch[2] || "").trim();
          dt = String(drMatch[3] || "").replace(/-/g, "/");
        } else if (crMatch) {
          cr = Number(String(crMatch[1]).replace(/,/g, "")) || 0;
          var dtC = plain.match(/on\s+(\d{2}-\d{2}-\d{2,4})|Date:\s*(\d{2}-\d{2}-\d{2,4})/i);
          var sndC = plain.match(/(?:by\s+Info:|Sender:)\s*(.+?)\s*(?:\.\s*Your\s+UPI|c\.\s*UPI|Need\s+Help|$)/i);
          dt = ((dtC ? (dtC[1] || dtC[2]) : "") || Utilities.formatDate(msgs[m].getDate(), CONFIG.TIMEZONE, "dd/MM/yy")).replace(/-/g, "/");
          party = sndC ? sndC[1].trim() : "HDFC Credit";
        } else {
          continue;
        }
        lastBal = Number((lastBal + cr - dr).toFixed(2));
        rowsToInsert.push([
          dt,
          "HDFC-2917-" + party + "-REF-" + refNo,
          refNo,
          dt,
          dr,
          cr,
          lastBal,
          "UPI / Bank Reconciled"
        ]);
        previewItems.push({ date: dt, party: party, refNo: refNo, dr: dr, cr: cr, bal: lastBal });
        existingRefs[refNo] = true;
        reconciledCount++;
        if (auditSheet && !isDryRun) {
          auditRowsToAppend.push([
            "HDFC-REC-" + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyMMdd-HHmmss") + "-" + reconciledCount,
            new Date().toISOString(),
            CONFIG.OWNER_EMAIL,
            "GMAIL_RECONCILED",
            "HDFC_Bank_Statement",
            refNo,
            "Dr:" + dr + " | Cr:" + cr + " | Bal:" + lastBal
          ]);
        }
      }
    }
    if (isDryRun) {
      console.log("HDFC Gmail Dry-Run: " + reconciledCount + " transaction(s) found; projected balance ₹" + lastBal);
      return { status: "dry_run", reconciledCount: reconciledCount, latestBalance: lastBal, previewItems: previewItems };
    }
    if (stmtSheet && rowsToInsert.length > 0) {
      var insertRow = totalRow > 1 ? totalRow : (stmtSheet.getLastRow() + 1);
      if (totalRow > 1) {
        stmtSheet.insertRowsBefore(totalRow, rowsToInsert.length);
      }
      stmtSheet.getRange(insertRow, 1, rowsToInsert.length, 8).setValues(rowsToInsert);
      if (!opts.skipFlush) {
        ensureStatementSyncFormulas_(ss);
        SpreadsheetApp.flush();
      }
    }
    if (auditSheet && auditRowsToAppend.length > 0) {
      var auditStartRow = auditSheet.getLastRow() + 1;
      auditSheet.getRange(auditStartRow, 1, auditRowsToAppend.length, 7).setValues(auditRowsToAppend);
    }
    return { status: "ok", reconciledCount: reconciledCount, latestBalance: lastBal };
  } catch (err) {
    console.error("syncHdfcGmailToMasterSheet error:", err);
    logSystemError_("syncHdfcGmailToMasterSheet", err, "HDFC Gmail Sync");
    return { status: "error", reconciledCount: 0, latestBalance: 0 };
  } finally {
    if (lock) lock.releaseLock();
  }
}

/**
 * Executes HDFC Gmail sync and statement reconciliation under a single script lock.
 * @returns {{status: string, message?: string, syncResult?: Object, reconciliation?: Object}}
 */
function runManualBankReconciliation() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    console.warn("runManualBankReconciliation: lock busy");
    return { status: "SKIPPED_LOCK_BUSY", message: "Another job is already running." };
  }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      console.warn("runManualBankReconciliation: no active spreadsheet");
      return { status: "SKIPPED_NO_SPREADSHEET", message: "No active spreadsheet context." };
    }
    var res = syncHdfcGmailToMasterSheet({ skipLock: true, skipFlush: true });
    var reconRes = syncHdfcBankReconciliation(true);
    return { status: "COMPLETED", syncResult: res, reconciliation: reconRes };
  } catch (err) {
    console.error("runManualBankReconciliation error:", err);
    logSystemError_("runManualBankReconciliation", err, "Manual bank reconciliation");
    throw err;
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// 14. SMART SIDEBAR LOADER (FAST CACHED SINGLE-PASS)
// ============================================================================
/**
 * Loads workbook lookup data in a single pass and opens the 13-panel ERP sidebar.
 */
function openDataEntrySidebar() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var itemSheet = ss.getSheetByName("Item_Master");
    var invSheet = ss.getSheetByName("Inventory");
    var supSheet = ss.getSheetByName("Supplier_Register");
    var ordSheet = ss.getSheetByName("Orders_Payments");
    var crmSheet = ss.getSheetByName("Customer_CRM");
    var saleSheet = ss.getSheetByName("Sales_Register");
    var repSheet = ss.getSheetByName("Workshop_Repair_Register");
    var serSheet = ss.getSheetByName("Serial_No_Master");

    var supBySkuMap = buildSupplierBySkuMap_(ss);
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
    var invActive = getInventoryActiveRows_(invSheet, 20);
    invActive.rows.forEach(function(entry) {
      var r = entry.values;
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
      var supTag = supBySkuMap[sku.toUpperCase()] || CONFIG.DEFAULT_SUPPLIER_TAG;
      var serCnt = serialCountBySku[sku.toUpperCase()] || 0;
      var itemObj = {
        sku: sku,
        name: name,
        label: sku + " | " + name + " [स्टॉक: " + closingNum + " | सीरियल: " + serCnt + "]",
        cat: cat,
        unit: unit,
        opening: openingVal,
        minLevel: minLvl,
        closing: closing,
        closingNum: closingNum,
        unitVal: unitVal,
        alert: alert,
        trackType: trackType,
        activeSerials: activeSerials,
        hiddenMark: hiddenMark,
        ownerTag: ownerTag,
        supplierTag: supTag,
        serialCount: serCnt
      };
      invSerialMap[sku] = itemObj;
      invItems.push(itemObj);
      if (closingNum <= minLvl || /low|out/i.test(alert)) lowStockItems.push(itemObj);
    });

    var masterItems = [];
    if (itemSheet && itemSheet.getLastRow() >= 2) {
      var imReadCols = Math.min(Math.max(itemSheet.getLastColumn(), 19), 43);
      itemSheet.getRange(2, 1, itemSheet.getLastRow() - 1, imReadCols).getDisplayValues().forEach(function(r) {
        var sku = String(r[0]).trim();
        var name = sanitizeBrandText_(String(r[1]).trim());
        var cat = sanitizeBrandText_(String(r[2] || "").trim());
        var hsn = String(r[4]).trim();
        var baseRate = String(r[10]).replace(/[^\d.]/g, "");
        var gstRate = String(r[11]).trim();
        var finalPrice = String(r[13]).replace(/[^\d.]/g, "");
        var type = String(r[16]).trim().toLowerCase();
        var stock = sanitizeBrandText_(String(r[17]).trim());
        var sInfo = invSerialMap[sku] || {
          activeSerials: "",
          hiddenMark: "",
          ownerTag: CONFIG.DEFAULT_SELLER,
          supplierTag: supBySkuMap[sku.toUpperCase()] || CONFIG.DEFAULT_SUPPLIER_TAG
        };
        if (sku && name && (type.indexOf("product") !== -1 || type.indexOf("service") !== -1)) {
          masterItems.push({
            sku: sku,
            name: name,
            cat: cat,
            label: sku + " | " + name,
            rate: baseRate || "0",
            gst: gstRate || "0%",
            finalPrice: finalPrice || baseRate || "0",
            hsn: hsn,
            stock: stock,
            activeSerials: sInfo.activeSerials,
            hiddenMark: sInfo.hiddenMark,
            ownerTag: sInfo.ownerTag,
            supplierTag: sInfo.supplierTag,
            keyFeatures: r.length >= 24 ? sanitizeBrandText_(String(r[23] || "").trim()) : "",
            specifications: r.length >= 25 ? sanitizeBrandText_(String(r[24] || "").trim()) : "",
            weightGrams: r.length >= 32 ? String(r[31] || "").replace(/[^\d.]/g, "") : "",
            specWoodBody: r.length >= 36 ? sanitizeBrandText_(String(r[35] || "").trim()) : "",
            specHarmoniumReeds: r.length >= 37 ? sanitizeBrandText_(String(r[36] || "").trim()) : "",
            specHarmoniumStoppers: r.length >= 38 ? sanitizeBrandText_(String(r[37] || "").trim()) : "",
            specHarmoniumBellows: r.length >= 39 ? sanitizeBrandText_(String(r[38] || "").trim()) : "",
            specPercussionHeads: r.length >= 40 ? sanitizeBrandText_(String(r[39] || "").trim()) : "",
            specMetalHardware: r.length >= 41 ? sanitizeBrandText_(String(r[40] || "").trim()) : "",
            specAccessoriesIncluded: r.length >= 42 ? sanitizeBrandText_(String(r[41] || "").trim()) : "",
            specWarrantyNotes: r.length >= 43 ? sanitizeBrandText_(String(r[42] || "").trim()) : ""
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
          suppliers.push({
            id: sid,
            name: sname,
            code: normalizeSupplierTag_(sid),
            contact: contact,
            city: city,
            material: mat,
            payable: payable || "0",
            gstin: gstin,
            label: sid + " | " + sname + " (" + city + ")"
          });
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
          customerMap[mob || cname] = {
            id: cid || "CRM",
            name: cname,
            mobile: mob,
            cityState: city || CONFIG.HOME_STATE,
            type: ctype || "Individual",
            gstin: "",
            balanceDue: 0,
            invoices: []
          };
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
          salesRecords.push({
            date: dt, invoiceNo: invNo, customer: cname, mobile: mob,
            sku: sku, product: prod, total: tot, balance: bal,
            status: status, serialNo: serialNo, warrantyTill: warrantyTill
          });
          var key = mob || cname;
          if (!customerMap[key]) {
            customerMap[key] = {
              id: "SALE", name: cname, mobile: mob,
              cityState: st || CONFIG.HOME_STATE, type: "Customer",
              gstin: gstin, balanceDue: 0, invoices: []
            };
          }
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
      var maxOrdCols = Math.max(ordSheet.getLastColumn(), 27);
      var ordData = ordSheet.getRange(1, 1, ordSheet.getLastRow(), maxOrdCols).getDisplayValues();
      var ordHdrLower = ordData[0].map(function(h) { return String(h || "").trim().toLowerCase(); });
      var cIdxOid = resolveHeaderIndexFromRow_(ordHdrLower, ["Order ID"], 12) - 1;
      var cIdxCust = 1, cIdxMob = 2, cIdxSku = 5;
      var cIdxTot = resolveHeaderIndexFromRow_(ordHdrLower, ["Total Amount"], 13) - 1;
      var cIdxAdv = resolveHeaderIndexFromRow_(ordHdrLower, ["Advance Paid"], 14) - 1;
      var cIdxBal = resolveHeaderIndexFromRow_(ordHdrLower, ["Balance Due"], 15) - 1;
      var cIdxPay = resolveHeaderIndexFromRow_(ordHdrLower, ["Payment Status"], 16) - 1;
      var cIdxFul = resolveHeaderIndexFromRow_(ordHdrLower, ["Fulfillment Status"], 17) - 1;
      var cIdxRet = resolveHeaderIndexFromRow_(ordHdrLower, ["Return Status"], 18) - 1;
      var cIdxRef = resolveHeaderIndexFromRow_(ordHdrLower, ["Refund Amount"], 21) - 1;
      var cIdxTrk = resolveHeaderIndexFromRow_(ordHdrLower, ["Courier Tracking"], 23) - 1;
      var cIdxRem = resolveHeaderIndexFromRow_(ordHdrLower, ["Delivery Date & Remarks", "Remarks"], 24) - 1;
      var cIdxSer = resolveHeaderIndexFromRow_(ordHdrLower, ["Dispatched Serial"], 25) - 1;
      for (var oi = 1; oi < ordData.length; oi++) {
        var r = ordData[oi];
        var oid = String(r[cIdxOid] || "").trim();
        if (oid) {
          var cname = sanitizeBrandText_(String(r[cIdxCust] || "").trim());
          var mob = String(r[cIdxMob] || "").trim();
          var pStat = String(r[cIdxPay] || "").trim();
          orders.push({
            id: oid, customer: cname, mobile: mob,
            sku: String(r[cIdxSku] || "").trim(),
            total: String(r[cIdxTot] || "0").trim(),
            advance: String(r[cIdxAdv] || "0").trim(),
            balance: String(r[cIdxBal] || "0").trim(),
            payStatus: pStat,
            fulfillStatus: String(r[cIdxFul] || "").trim(),
            returnStatus: String(r[cIdxRet] || "None").trim(),
            refundAmount: String(r[cIdxRef] || "0").trim(),
            tracking: String(r[cIdxTrk] || "").trim(),
            remarks: sanitizeBrandText_(String(r[cIdxRem] || "").trim()),
            dispatchedSerial: String(r[cIdxSer] || "").trim(),
            label: oid + " | " + cname + " (" + mob + ") [" + (pStat || "PAYMENT_REVIEW") + "]"
          });
        }
      }
    }

    var repairJobs = [];
    if (repSheet && repSheet.getLastRow() >= 2) {
      var rpRows = repSheet.getDataRange().getDisplayValues();
      var rpHdr = rpRows[0];
      var rpIdx = function(colName) {
        for (var c = 0; c < rpHdr.length; c++) {
          if (String(rpHdr[c] || "").trim().toLowerCase() === colName.toLowerCase()) return c;
        }
        return -1;
      };
      var iJob = rpIdx("Job ID"), iCust = rpIdx("Customer Name"), iMob = rpIdx("Mobile Number"),
          iInst = rpIdx("Instrument Name & SKU"), iWork = rpIdx("Repair / Tuning Work Required"),
          iEst = rpIdx("Estimated Cost (₹)"), iAdv = rpIdx("Advance Paid (₹)"),
          iProm = rpIdx("Promised Completion Date"), iStat = rpIdx("Work Status"), iDel = rpIdx("Delivered Date");
      for (var r = 1; r < rpRows.length; r++) {
        var row = rpRows[r];
        var jid = iJob >= 0 ? String(row[iJob] || "").trim() : "";
        if (!jid) continue;
        var cName = iCust >= 0 ? sanitizeBrandText_(String(row[iCust] || "").trim()) : "";
        repairJobs.push({
          jobId: jid,
          customerName: cName,
          mobile: iMob >= 0 ? String(row[iMob] || "").trim() : "",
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
      masterItems: masterItems,
      invItems: invItems,
      lowStockItems: lowStockItems,
      suppliers: suppliers,
      customers: customers,
      orders: orders,
      salesRecords: salesRecords,
      repairJobs: repairJobs
    };
    var html = HtmlService.createHtmlOutput(buildSidebarHtml_(bundle))
      .setTitle("🎵 विश्वकर्मा म्यूज़िकल्स - स्मार्ट ERP पैनल (v10.0)")
      .setWidth(410);
    SpreadsheetApp.getUi().showSidebar(html);
  } catch (err) {
    logSystemError_("openDataEntrySidebar", err, "Sidebar Load Failed");
    SpreadsheetApp.getUi().alert("❌ साइडबार लोड करने में त्रुटि: " + err.message);
  }
}

// ============================================================================
// 15. SIDEBAR SAVE ENGINE (ALL 12 TRANSACTION TYPES)
// ============================================================================
/**
 * Saves a sidebar form entry (SALE, PURCHASE, EXPENSE, PRODUCTION, CRM, ORDER_UPDATE,
 * SUPPLIER, CASHFLOW, NEW_ITEM, REPAIR_JOB, STOCK_SYNC, or UPDATE_ITEM_SPECS) under a document lock.
 * @param {Object} payload - Form fields including `entryType`.
 * @returns {string} Status message for the sidebar UI.
 */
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
      var ivActive = getInventoryActiveRows_(invSheet, 19);
      var targetEntry = null;
      for (var i = 0; i < ivActive.rows.length; i++) {
        if (String(ivActive.rows[i].values[0] || "").trim().toUpperCase() === targetSku) {
          targetEntry = ivActive.rows[i];
          break;
        }
      }
      if (!targetEntry) return "❌ Inventory में SKU '" + targetSku + "' नहीं मिला।";
      var targetRow = targetEntry.rowNum;
      var rowVals = targetEntry.values;
      var itemName = sanitizeBrandText_(String(rowVals[1] || targetSku).trim());
      var oldOwner = rowVals.length >= 19 ? resolveSellerCode_(rowVals[18]) : CONFIG.DEFAULT_SELLER;
      var sellerCode = resolveSellerCode_(payload.sellerCode || oldOwner);
      var supCode = normalizeSupplierTag_(payload.supplierCode || getLatestSupplierRefForSku_(ss, targetSku));
      var unitCost = Number(String(rowVals[12] || "0").replace(/[^\d.-]/g, "")) || 0;
      var oldClosing = Number(String(rowVals[11] || "0").replace(/[^\d.-]/g, "")) || 0;
      var oldOpen = Number(String(rowVals[4] || "0").replace(/[^\d.-]/g, "")) || 0;
      var oldReorder = Number(String(rowVals[10] || "0").replace(/[^\d.-]/g, "")) || 0;
      var modified = false;

      if (!invSheet.getRange(targetRow, 12).getFormula()) {
        applyRow2Formulas_(invSheet, targetRow);
        modified = true;
      }
      if (payload.newOpeningStock !== undefined && String(payload.newOpeningStock).trim() !== "") {
        var newOpen = Math.max(0, Number(payload.newOpeningStock) || 0);
        if (newOpen !== oldOpen) {
          invSheet.getRange(targetRow, 5).setValue(newOpen);
          modified = true;
        }
      }
      if (payload.reorderLevel !== undefined && String(payload.reorderLevel).trim() !== "") {
        var newReorder = Math.max(0, Number(payload.reorderLevel) || 0);
        if (newReorder !== oldReorder) {
          invSheet.getRange(targetRow, 11).setValue(newReorder);
          modified = true;
        }
      }
      if (sellerCode !== oldOwner && 19 <= invSheet.getMaxColumns()) {
        invSheet.getRange(targetRow, 19).setValue(sellerCode);
        modified = true;
      }
      if (modified) SpreadsheetApp.flush();

      var newClosing = Number(invSheet.getRange(targetRow, 12).getValue()) || 0;
      var deltaQty = newClosing - oldClosing;
      var genCount = Math.max(0, Math.floor(Number(payload.generateQty || 0) || 0));
      var autoGenFromDelta = String(payload.autoFromDelta || "yes") === "yes";
      if (genCount === 0 && autoGenFromDelta && deltaQty > 0) genCount = deltaQty;
      var createdSerials = genCount > 0
        ? appendGeneratedSerials_(ss, targetSku, itemName, sellerCode, supCode, genCount, "Stock_Sync", payload.notes || ("स्टॉक मिलान (Closing: " + newClosing + ")"), payload.woodBatchNotes || "")
        : [];
      if (deltaQty !== 0) {
        appendStockMovementLog_(ss, targetSku, itemName, supCode === "INH" ? "In-House" : "Supplier", deltaQty > 0 ? "Reconciliation_In" : "Reconciliation_Out", deltaQty, unitCost, createdSerials.join(", "), sellerCode);
      }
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
      var rColIndex = function(names) {
        for (var a = 0; a < names.length; a++) {
          for (var b = 0; b < rHdr.length; b++) {
            if (rHdr[b].toLowerCase() === names[a].toLowerCase()) return b;
          }
        }
        return -1;
      };
      var idxJob = rColIndex(["Job ID"]);
      if (idxJob === -1) return "❌ Workshop_Repair_Register में 'Job ID' कॉलम नहीं मिला।";
      var targetRow = -1;
      for (var i = 1; i < rData.length; i++) {
        if (String(rData[i][idxJob] || "").trim().toUpperCase() === cleanJobId) {
          targetRow = i + 1;
          break;
        }
      }
      if (targetRow === -1) targetRow = findFirstEmptyRow_(rSheet, 1, 2);
      var maxRepCols = Math.max(rHdr.length, 17);
      var repRange = rSheet.getRange(targetRow, 1, 1, maxRepCols);
      var repVals = repRange.getValues()[0];
      var repFormulas = repRange.getFormulas()[0];
      var writeRepRow = [];
      for (var rc = 0; rc < maxRepCols; rc++) {
        writeRepRow.push(repFormulas[rc] ? repFormulas[rc] : repVals[rc]);
      }
      var setRepairCell = function(colNames, val) {
        if (val === undefined || val === null || String(val).trim() === "") return;
        var cIdx = rColIndex(colNames);
        if (cIdx >= 0 && !repFormulas[cIdx]) {
          writeRepRow[cIdx] = typeof val === "number" ? val : preventFormulaInjection_(String(val).trim());
        }
      };
      setRepairCell(["Job ID"], cleanJobId);
      setRepairCell(["Received Date"], payload.receivedDate || Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd"));
      setRepairCell(["Customer Name"], payload.customerName);
      setRepairCell(["Mobile Number"], payload.mobile);
      setRepairCell(["Address / Village"], payload.address);
      setRepairCell(["Instrument Name & SKU"], payload.instrumentSku);
      setRepairCell(["Repair / Tuning Work Required"], payload.workRequired);
      if (payload.estimatedCost !== "" && payload.estimatedCost !== undefined) setRepairCell(["Estimated Cost (₹)"], Math.max(0, Number(payload.estimatedCost) || 0));
      if (payload.advancePaid !== "" && payload.advancePaid !== undefined) setRepairCell(["Advance Paid (₹)"], Math.max(0, Number(payload.advancePaid) || 0));
      setRepairCell(["Promised Completion Date"], payload.promisedDate);
      setRepairCell(["Work Status"], payload.workStatus || "Received");
      setRepairCell(["Delivered Date"], payload.deliveredDate);
      if (payload.finalPaymentReceived !== "" && payload.finalPaymentReceived !== undefined) setRepairCell(["Final Payment Received (₹)"], Math.max(0, Number(payload.finalPaymentReceived) || 0));
      if (payload.finalBalanceDue !== "" && payload.finalBalanceDue !== undefined) setRepairCell(["Final Balance Due (₹)"], Math.max(0, Number(payload.finalBalanceDue) || 0));
      repRange.setValues([writeRepRow]);
      rSheet.setActiveSelection("A" + targetRow);
      logAuditEvent_("REPAIR_JOB_SAVE", "Workshop_Repair_Register", cleanJobId, "Status: " + (payload.workStatus || "Received"));
      var repDraft = "";
      if (/ready/i.test(String(payload.workStatus || ""))) {
        repDraft = "\n\n📋 ग्राहक संदेश ड्राफ्ट:\nनमस्ते " + (payload.customerName || "जी") + ", आपका वाद्ययंत्र (" + (payload.instrumentSku || cleanJobId) + ") विश्वकर्मा म्यूज़िकल्स कार्यशाला (हरदौल मंदिर के पास, अमानगंज) में मरम्मत/ट्यूनिंग के बाद तैयार है। जॉब ID: " + cleanJobId + " | संपर्क: " + CONFIG.PHONE_DISPLAY;
      }
      return "✅ रिपेयर जॉब " + cleanJobId + " (पंक्ति " + targetRow + ") सेव/अपडेट हो गई!" + repDraft;
    }
    if (type === "SALE") {
      var sSheet = ss.getSheetByName("Sales_Register");
      if (!sSheet) return "❌ शीट 'Sales_Register' नहीं मिली।";
      var row = findFirstEmptyRow_(sSheet, 1, 7);
      var r = row;
      var sellerCode = resolveSellerCode_(payload.sellerCode || payload.stockOwner || CONFIG.DEFAULT_SELLER);
      var supTag = getLatestSupplierRefForSku_(ss, payload.sku);
      var saleDateObj = payload.date ? new Date(payload.date + "T00:00:00") : new Date();
      var soldQty = Math.max(1, Number(payload.qty) || 1);
      var unitPrice = Math.max(0, Number(payload.unitPrice) || 0);
      var discount = Math.max(0, Number(payload.discount) || 0);
      var amtRec = Math.max(0, Number(payload.amountReceived) || 0);
      var finalSerial = preventFormulaInjection_(String(payload.serialNo || "").trim()) || buildItemSerialNumber_(payload.sku, sellerCode, supTag, saleDateObj, row - 1);
      var saleRow = [
        payload.date,
        preventFormulaInjection_(payload.invoiceNo),
        preventFormulaInjection_(payload.orderId || ""),
        preventFormulaInjection_(payload.customerName),
        payload.mobile,
        preventFormulaInjection_(payload.state),
        preventFormulaInjection_(payload.sku),
        '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,2,FALSE),""))',
        '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:C200,3,FALSE),""))',
        soldQty,
        unitPrice,
        discount,
        '=IF(G' + r + '="","",MAX(0,(N(J' + r + ')*N(K' + r + '))-N(L' + r + ')))',
        '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:E200,5,FALSE),""))',
        '=IF(G' + r + '="","",IFERROR(VLOOKUP(G' + r + ',Item_Master!A2:L200,12,FALSE),0))',
        '=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))',
        '=IF(G' + r + '="","",IF(F' + r + '="Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100)/2,0),0))',
        '=IF(G' + r + '="","",IF(F' + r + '<>"Madhya Pradesh",ROUND(M' + r + '*(VALUE(SUBSTITUTE(TO_TEXT(O' + r + '),"%",""))/100),0),0))',
        '=IF(G' + r + '="","",P' + r + '+Q' + r + '+R' + r + ')',
        '=IF(G' + r + '="","",M' + r + '+S' + r + ')',
        amtRec,
        '=IF(G' + r + '="","",T' + r + '-N(U' + r + '))',
        '=IF(G' + r + '="","",IF(V' + r + '<=0,"Paid",IF(N(U' + r + ')>0,"Partial","Pending")))',
        payload.paymentMode,
        preventFormulaInjection_(payload.gstin || ""),
        '=IF(E' + r + '="","",IFERROR(INDEX(Customer_CRM!A2:A5000,MATCH(E' + r + ',Customer_CRM!D2:D5000,0)),"WALK-IN"))',
        finalSerial,
        '=IF(A' + r + '="","",EDATE(A' + r + ',6))'
      ];
      if (29 <= sSheet.getMaxColumns()) saleRow.push(sellerCode);
      sSheet.getRange(row, 1, 1, saleRow.length).setValues([saleRow]);
      SpreadsheetApp.flush();
      var savedRowDisp = sSheet.getRange(row, 1, 1, 28).getDisplayValues()[0];
      var totalBill = savedRowDisp[19];
      var balDue = savedRowDisp[21];
      var warrantyDate = savedRowDisp[27];
      var savedSerial = savedRowDisp[26] || finalSerial;
      var itemDesc = savedRowDisp[7] || payload.sku;
      markSerialSoldOrDispatched_(ss, savedSerial, payload.invoiceNo + " (" + payload.customerName + ")", payload.date, warrantyDate);
      appendStockMovementLog_(ss, payload.sku, itemDesc, supTag === "INH" ? "In-House" : "Supplier", "Sale_Out", -soldQty, unitPrice, savedSerial, sellerCode);
      sSheet.setActiveSelection("A" + row);
      logAuditEvent_("SALE_CREATE", "Sales_Register", payload.invoiceNo, payload.customerName + " | SKU: " + payload.sku + " | Serial: " + savedSerial);
      return "✅ बिक्री पंक्ति " + row + " में सेव हो गई!\n• कुल बिल: ₹" + (totalBill || "0") + " | शेष बकाया: ₹" + (balDue || "0") + "\n• सीरियल: " + savedSerial;
    }
    if (type === "PURCHASE") {
      var pSheet = ss.getSheetByName("Purchase_Register");
      if (!pSheet) return "❌ शीट 'Purchase_Register' नहीं मिली।";
      var row = findFirstEmptyRow_(pSheet, 1, 4);
      var r = row;
      var cleanSupId = normalizeSupplierTag_(payload.supplierId || payload.supplierName);
      var purQty = Math.max(1, Number(payload.qty) || 1);
      var purTaxable = Math.max(0, Number(payload.taxable) || 0);
      var purGst = Math.max(0, Number(payload.gst) || 0);
      var purTrp = Math.max(0, Number(payload.transport) || 0);
      var purPaid = Math.max(0, Number(payload.amountPaid) || 0);
      pSheet.getRange(row, 1, 1, 19).setValues([[
        payload.date,
        preventFormulaInjection_(payload.billNo),
        cleanSupId,
        preventFormulaInjection_(payload.sku),
        preventFormulaInjection_(payload.supplierName),
        preventFormulaInjection_(payload.itemName),
        purQty,
        preventFormulaInjection_(payload.unit),
        preventFormulaInjection_(payload.category),
        purTaxable,
        purGst,
        purTrp,
        '=IF(D' + r + '="","",N(J' + r + ')+N(K' + r + ')+N(L' + r + '))',
        purPaid,
        '=IF(D' + r + '="","",M' + r + '-N(N' + r + '))',
        '=IF(D' + r + '="","",IF(O' + r + '<=0,"Paid",IF(N(N' + r + ')>0,"Partial","Pending")))',
        preventFormulaInjection_(payload.gstin || ""),
        payload.paymentMode || "Bank",
        payload.itcEligibility || "Exempt"
      ]]);
      var totalCostNum = Math.round((purTaxable + purGst + purTrp) * 100) / 100;
      var totalCost = String(totalCostNum);
      var unitCostPur = purQty > 0 ? Math.round((purTaxable / purQty) * 100) / 100 : 0;
      appendStockMovementLog_(ss, payload.sku, payload.itemName, "Supplier", "Purchase_In", purQty, unitCostPur, payload.billNo, CONFIG.DEFAULT_SELLER);
      pSheet.setActiveSelection("A" + row);
      logAuditEvent_("PURCHASE_CREATE", "Purchase_Register", payload.billNo, payload.supplierName + " | Total: " + totalCost);
      return "✅ खरीद पंक्ति " + row + " में सेव हो गई! कुल खरीद लागत: ₹" + (totalCost || "0");
    }
    if (type === "EXPENSE") {
      var eSheet = ss.getSheetByName("Expenses_Register");
      if (!eSheet) return "❌ शीट 'Expenses_Register' नहीं मिली।";
      var row = findFirstEmptyRow_(eSheet, 1, 6);
      var expAmt = Math.max(0, Number(payload.amount) || 0);
      var expGst = Math.max(0, Number(payload.gst) || 0);
      eSheet.getRange(row, 1, 1, 11).setValues([[
        payload.date,
        preventFormulaInjection_(payload.voucher),
        payload.category,
        preventFormulaInjection_(payload.description),
        preventFormulaInjection_(payload.paidTo),
        expAmt,
        expGst,
        '=IF(F' + row + '="","",N(F' + row + ')+N(G' + row + '))',
        payload.paymentMode,
        preventFormulaInjection_(payload.notes || ""),
        payload.itcEligibility || "None"
      ]]);
      var totalExp = String(Math.round((expAmt + expGst) * 100) / 100);
      eSheet.setActiveSelection("A" + row);
      logAuditEvent_("EXPENSE_CREATE", "Expenses_Register", payload.voucher, payload.category + " | Total: " + totalExp);
      return "✅ खर्च पंक्ति " + row + " में सेव हो गया! कुल खर्च: ₹" + (totalExp || "0");
    }
    if (type === "PRODUCTION") {
      var prSheet = ss.getSheetByName("Production_Register");
      if (!prSheet) return "❌ शीट 'Production_Register' नहीं मिली।";
      var row = findFirstEmptyRow_(prSheet, 1, 3);
      var sellerCode = resolveSellerCode_(payload.assignedTo || payload.sellerCode);
      var supTag = getLatestSupplierRefForSku_(ss, payload.sku);
      var prodDateObj = payload.date ? new Date(payload.date + "T00:00:00") : new Date();
      var prodQty = Math.max(1, Number(payload.qty) || 1);
      var cleanProdSku = String(payload.sku || "").trim().toUpperCase();
      var genSerial = cleanProdSku.indexOf("VM-R") === 0
        ? ("JOB-" + Utilities.formatDate(prodDateObj, CONFIG.TIMEZONE, "yyMM") + "-" + ("000" + (row - 1)).slice(-3))
        : buildItemSerialNumber_(payload.sku, sellerCode, supTag, prodDateObj, row - 1);
      prSheet.getRange(row, 1, 1, 13).setValues([[
        preventFormulaInjection_(payload.jobId),
        payload.date,
        preventFormulaInjection_(payload.sku),
        '=IF(C' + row + '="","",IFERROR(VLOOKUP(C' + row + ',Item_Master!A2:B200,2,FALSE),""))',
        prodQty,
        preventFormulaInjection_(payload.assignedTo),
        payload.completionDate || "",
        '=IF(OR(B' + row + '="",G' + row + '=""),"",MAX(1,G' + row + '-B' + row + '))',
        payload.workStatus,
        payload.qualityCheck,
        preventFormulaInjection_(payload.notes || ""),
        genSerial,
        payload.hiddenMark ? preventFormulaInjection_(String(payload.hiddenMark).trim()) : ""
      ]]);
      if (String(payload.workStatus || "").toLowerCase() === "completed" && cleanProdSku.indexOf("VM-R") !== 0) {
        var prodName = lookupItemNameBySku_(ss, cleanProdSku) || payload.sku;
        appendGeneratedSerials_(ss, payload.sku, prodName, sellerCode, supTag, prodQty, "In-House_Production", "उत्पादन पूर्ण: " + payload.jobId, payload.hiddenMark || "");
        appendStockMovementLog_(ss, payload.sku, prodName, "In-House", "Production_In", prodQty, 0, genSerial, sellerCode);
      }
      prSheet.setActiveSelection("A" + row);
      logAuditEvent_("PRODUCTION_CREATE", "Production_Register", genSerial || payload.jobId, payload.sku + " | Status: " + payload.workStatus);
      return "✅ उत्पादन / मरम्मत कार्य पंक्ति " + row + " में सेव हो गया!\n• सीरियल / जॉब नं.: " + genSerial;
    }
    if (type === "CRM") {
      var cSheet = ss.getSheetByName("Customer_CRM");
      if (!cSheet) return "❌ शीट 'Customer_CRM' नहीं मिली।";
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
      var custId = payload.customerId || ("CUST-00" + (row - 1));
      cSheet.getRange(row, 1, 1, 12).setValues([[
        preventFormulaInjection_(custId),
        payload.date,
        preventFormulaInjection_(payload.customerName),
        cleanMob,
        preventFormulaInjection_(payload.cityState),
        payload.customerType,
        preventFormulaInjection_(payload.interestedItem),
        Math.max(0, Number(payload.quotedPrice) || 0),
        payload.inquiryStatus,
        payload.followUpDate || "",
        preventFormulaInjection_(payload.notes || ""),
        '=IF(D' + row + '="","",SUMIFS(Sales_Register!V2:V10000,Sales_Register!E2:E10000,D' + row + '))'
      ]]);
      cSheet.setActiveSelection("A" + row);
      logAuditEvent_("CRM_CREATE", "Customer_CRM", custId, payload.customerName + " (" + cleanMob + ")");
      return "✅ ग्राहक पूछताछ (" + custId + ") पंक्ति " + row + " में सेव हो गई!";
    }
    if (type === "ORDER_UPDATE") {
      var oSheet = ss.getSheetByName("Orders_Payments");
      if (!oSheet || oSheet.getLastRow() < 2) return "❌ अभी Orders_Payments में कोई ऑनलाइन ऑर्डर मौजूद नहीं है।";
      var lastOrdCol = Math.max(oSheet.getLastColumn(), 27);
      var ordHeaders = oSheet.getRange(1, 1, 1, lastOrdCol).getDisplayValues()[0].map(function(h) {
        return String(h || "").trim().toLowerCase();
      });
      var colOrderId = resolveHeaderIndexFromRow_(ordHeaders, ["Order ID"], 12);
      var colAdvance = resolveHeaderIndexFromRow_(ordHeaders, ["Advance Paid"], 14);
      var colPayStat = resolveHeaderIndexFromRow_(ordHeaders, ["Payment Status"], 16);
      var colFulfill = resolveHeaderIndexFromRow_(ordHeaders, ["Fulfillment Status"], 17);
      var colReturn = resolveHeaderIndexFromRow_(ordHeaders, ["Return Status"], 18);
      var colRetReason = resolveHeaderIndexFromRow_(ordHeaders, ["Return Reason"], 20);
      var colRefund = resolveHeaderIndexFromRow_(ordHeaders, ["Refund Amount"], 21);
      var colRefMode = resolveHeaderIndexFromRow_(ordHeaders, ["Refund Mode"], 22);
      var colTrk = resolveHeaderIndexFromRow_(ordHeaders, ["Courier Tracking"], 23);
      var colRem = resolveHeaderIndexFromRow_(ordHeaders, ["Delivery Date & Remarks", "Remarks"], 24);
      var colSer = resolveHeaderIndexFromRow_(ordHeaders, ["Dispatched Serial"], 25);
      var maxR = Math.max(oSheet.getLastRow(), 2);
      var orderIds = oSheet.getRange(2, colOrderId, maxR - 1, 1).getDisplayValues();
      var targetRow = -1;
      for (var i = 0; i < orderIds.length; i++) {
        if (String(orderIds[i][0]).trim().toUpperCase() === String(payload.orderId).trim().toUpperCase()) {
          targetRow = i + 2;
          break;
        }
      }
      if (targetRow === -1) return "❌ ऑर्डर आईडी '" + payload.orderId + "' नहीं मिली।";
      var maxTargetCols = Math.max(lastOrdCol, colOrderId, colAdvance, colPayStat, colFulfill, colReturn, colRetReason, colRefund, colRefMode, colTrk, colRem, colSer);
      var rowRange = oSheet.getRange(targetRow, 1, 1, maxTargetCols);
      var rowVals = rowRange.getValues()[0];
      var rowFormulas = rowRange.getFormulas()[0];
      var writeRow = [];
      for (var cIdx = 0; cIdx < maxTargetCols; cIdx++) {
        writeRow.push(rowFormulas[cIdx] ? rowFormulas[cIdx] : rowVals[cIdx]);
      }
      var currentPayStat = String(rowVals[colPayStat - 1] || "PAYMENT_REVIEW").trim();
      var requestedPayStat = String(payload.paymentStatus || "").trim();
      var isVerifiedNow = (requestedPayStat.toUpperCase() === "VERIFIED") || (currentPayStat.toUpperCase() === "VERIFIED");
      if (payload.advancePaid !== "") writeRow[colAdvance - 1] = Math.max(0, Number(payload.advancePaid) || 0);
      if (requestedPayStat) writeRow[colPayStat - 1] = isVerifiedNow ? "VERIFIED" : "PAYMENT_REVIEW";
      else if (!currentPayStat) writeRow[colPayStat - 1] = "PAYMENT_REVIEW";
      if (payload.fulfillmentStatus) writeRow[colFulfill - 1] = isVerifiedNow ? payload.fulfillmentStatus : "PAYMENT_REVIEW";
      if (payload.returnStatus) writeRow[colReturn - 1] = payload.returnStatus;
      if (payload.returnReason) writeRow[colRetReason - 1] = preventFormulaInjection_(payload.returnReason);
      if (payload.refundAmount !== "") writeRow[colRefund - 1] = Math.max(0, Number(payload.refundAmount) || 0);
      if (payload.refundModeRef) writeRow[colRefMode - 1] = preventFormulaInjection_(payload.refundModeRef);
      if (payload.trackingNo) writeRow[colTrk - 1] = preventFormulaInjection_(payload.trackingNo);
      if (payload.deliveryRemarks) writeRow[colRem - 1] = preventFormulaInjection_(payload.deliveryRemarks);
      var ordSku = String(rowVals[5] || "").trim();
      var sellerCode = resolveSellerCode_(payload.sellerCode || CONFIG.DEFAULT_SELLER);
      var supTag = getLatestSupplierRefForSku_(ss, ordSku);
      var dispSerial = preventFormulaInjection_(String(payload.dispatchedSerial || "").trim()) || (ordSku ? buildItemSerialNumber_(ordSku, sellerCode, supTag, new Date(), targetRow - 1) : "");
      var effectiveFulfill = String(writeRow[colFulfill - 1] || "");
      if (dispSerial) {
        writeRow[colSer - 1] = dispSerial;
        if (isVerifiedNow && /dispatch\|deliver/i.test(effectiveFulfill)) {
        if (typeof enforceWorkflowGates === "function") { try { enforceWorkflowGates({ range: rowRange, value: effectiveFulfill, source: ss }); } catch (gateErr) {} }
          markSerialSoldOrDispatched_(ss, dispSerial, String(rowVals[1] || "") + " [" + payload.orderId + "]", Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd"), "");
        }
      }
      rowRange.setValues([writeRow]);
      var salesSyncMsg = "";
      var ordDraft = "";
      if (isVerifiedNow && /dispatch\|deliver/i.test(effectiveFulfill)) {
        if (typeof enforceWorkflowGates === "function") { try { enforceWorkflowGates({ range: rowRange, value: effectiveFulfill, source: ss }); } catch (gateErr) {} }
        SpreadsheetApp.flush();
        var updatedOrdDisp = rowRange.getDisplayValues()[0];
        salesSyncMsg = "\n• बिक्री/स्टॉक सिंक: " + syncVerifiedOrderToSalesRegister_(ss, updatedOrdDisp, payload.orderId, sellerCode, dispSerial, Number(writeRow[colAdvance - 1]) || 0);
        var awbText = String(writeRow[colTrk - 1] || "").trim();
        ordDraft = "\n\n📋 ग्राहक संदेश ड्राफ्ट:\nनमस्ते " + String(rowVals[1] || "जी") + ", आपका ऑर्डर (" + payload.orderId + ") विश्वकर्मा म्यूज़िकल्स से " + (/deliver/i.test(effectiveFulfill) ? "डिलीवर हो गया है" : "डिस्पैच कर दिया गया है") + "।" + (awbText ? " Delhivery AWB: " + awbText : "") + (dispSerial ? " | सीरियल: " + dispSerial : "") + " | सहायता: " + CONFIG.PHONE_DISPLAY;
      }
      oSheet.setActiveSelection("L" + targetRow);
      logAuditEvent_("ORDER_UPDATE", "Orders_Payments", payload.orderId, "PayState: " + (isVerifiedNow ? "VERIFIED" : "PAYMENT_REVIEW") + (salesSyncMsg ? " | " + salesSyncMsg.trim() : ""));
      return "✅ ऑर्डर " + payload.orderId + " अपडेट हो गया! (भुगतान स्थिति: " + (isVerifiedNow ? "VERIFIED" : "PAYMENT_REVIEW") + ")" + salesSyncMsg + ordDraft;
    }
    if (type === "SUPPLIER") {
      var spSheet = ss.getSheetByName("Supplier_Register");
      if (!spSheet) return "❌ शीट 'Supplier_Register' नहीं मिली।";
      if (spSheet.getLastRow() >= 2) {
        var existingContacts = spSheet.getRange(2, 2, spSheet.getLastRow() - 1, 2).getDisplayValues();
        for (var j = 0; j < existingContacts.length; j++) {
          if (String(existingContacts[j][0]).trim().toLowerCase() === String(payload.supplierName).trim().toLowerCase()) {
            return "⚠️ सप्लायर '" + payload.supplierName + "' पहले से पंक्ति " + (j + 2) + " में मौजूद है!";
          }
        }
      }
      var row = findFirstEmptyRow_(spSheet, 1, 2);
      var supId = normalizeSupplierTag_(payload.supplierId || ("SUP00" + (row - 1)));
      spSheet.getRange(row, 1, 1, 12).setValues([[
        supId,
        preventFormulaInjection_(payload.supplierName),
        preventFormulaInjection_(payload.contactPerson),
        preventFormulaInjection_(payload.cityState),
        preventFormulaInjection_(payload.materialSupplied),
        preventFormulaInjection_(payload.rateNotes),
        Math.min(5, Math.max(1, Number(payload.qualityRating) || 5)),
        Math.max(1, Number(payload.deliveryDays) || 5),
        preventFormulaInjection_(payload.paymentTerms),
        '=IF(A' + row + '="","",SUMIFS(Purchase_Register!O2:O10000,Purchase_Register!C2:C10000,A' + row + '))',
        payload.lastPurchaseDate || "",
        payload.supplierGstin ? preventFormulaInjection_(payload.supplierGstin) : ""
      ]]);
      spSheet.setActiveSelection("A" + row);
      logAuditEvent_("SUPPLIER_CREATE", "Supplier_Register", supId, payload.supplierName);
      return "✅ सप्लायर (" + supId + ") पंक्ति " + row + " में सेव हो गया!";
    }
    if (type === "CASHFLOW") {
      var cfSheet = ss.getSheetByName("Profit_Loss_Cash_Flow");
      if (!cfSheet) return "❌ शीट 'Profit_Loss_Cash_Flow' नहीं मिली।";
      var targetRow = Math.min(13, Math.max(2, Number(payload.monthRow) || 9));
      var cfRange = cfSheet.getRange(targetRow, 7, 1, 5);
      var cfVals = cfRange.getValues()[0];
      var cfFormulas = cfRange.getFormulas()[0];
      var writeCf = [];
      for (var ci = 0; ci < 5; ci++) {
        writeCf.push(cfFormulas[ci] ? cfFormulas[ci] : cfVals[ci]);
      }
      if (payload.ownerWithdrawal !== "" && !cfFormulas[0]) writeCf[0] = Math.max(0, Number(payload.ownerWithdrawal) || 0);
      if (payload.cashInHand !== "" && !cfFormulas[2]) writeCf[2] = Math.max(0, Number(payload.cashInHand) || 0);
      if (payload.hdfcBalance !== "" && !cfFormulas[3]) writeCf[3] = Math.max(0, Number(payload.hdfcBalance) || 0);
      if (payload.notes && !cfFormulas[4]) writeCf[4] = preventFormulaInjection_(payload.notes);
      cfRange.setValues([writeCf]);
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
          if (String(existingSkus[k][0]).trim().toUpperCase() === cleanSku) {
            return "⚠️ SKU कोड '" + cleanSku + "' पहले से Item_Master में मौजूद है!";
          }
        }
      }
      ensureStructuredSpecColumns_(ss);
      removeExistingProtectionsInternal_(ss);
      var imRow = findFirstEmptyRow_(imSheet, 1, 2);
      var itemType = String(payload.itemType || "Product").trim();
      var pageSlug = String(payload.pageSlug || "").trim().toLowerCase() || cleanSku.toLowerCase();
      var formOpt = cleanSku + ": " + cleanName;
      var weightGrams = itemType === "Service" ? 0 : (Math.max(0, Number(payload.weightGrams) || 1000));
      var mrpVal = Math.max(0, Number(payload.mrpPrice) || 0);
      var mainImg = sanitizeSafeUrl_(payload.mainImageUrl);
      var galleryImg = sanitizeSafeUrl_(payload.galleryImagesUrl) || mainImg;
      var videoUrl = sanitizeSafeUrl_(payload.videoUrl) || "https://www.youtube.com/@vishwakarmamusicals";
      var warrantyBadge = preventFormulaInjection_(payload.specWarrantyNotes || "कारीगरी संबंधी शर्तें • हस्तनिर्मित");
      imSheet.getRange(imRow, 1, 1, 7).setValues([[
        cleanSku, cleanName, preventFormulaInjection_(payload.category || "Harmonium"),
        payload.source || "In-House Artisan", preventFormulaInjection_(payload.hsnCode || "92030090"),
        Math.max(0, Number(payload.baseCost) || 0), Math.max(0, Number(payload.transportCost) || 0)
      ]]);
      imSheet.getRange(imRow, 9, 1, 2).setValues([[payload.markupPct || "50%", Number(payload.roundingFactor) || 100]]);
      imSheet.getRange(imRow, 12).setValue(payload.gstRate || "0%");
      imSheet.getRange(imRow, 16, 1, 2).setValues([[payload.productStatus || "Active", itemType]]);
      imSheet.getRange(imRow, 20, 1, 13).setValues([[
        mainImg, galleryImg, videoUrl,
        preventFormulaInjection_(payload.shortDesc || cleanName),
        preventFormulaInjection_(payload.keyFeatures || ""),
        preventFormulaInjection_(payload.specifications || ""),
        pageSlug, formOpt, mrpVal,
        preventFormulaInjection_(payload.productSubtitle || cleanName),
        preventFormulaInjection_(payload.detailedDesc || payload.shortDesc || cleanName),
        preventFormulaInjection_(payload.usesBenefits || ""),
        weightGrams
      ]]);
      imSheet.getRange(imRow, 36, 1, 8).setValues([[
        preventFormulaInjection_(payload.specWoodBody || ""),
        preventFormulaInjection_(payload.specHarmoniumReeds || ""),
        preventFormulaInjection_(payload.specHarmoniumStoppers || ""),
        preventFormulaInjection_(payload.specHarmoniumBellows || ""),
        preventFormulaInjection_(payload.specPercussionHeads || ""),
        preventFormulaInjection_(payload.specMetalHardware || ""),
        preventFormulaInjection_(payload.specAccessoriesIncluded || ""),
        warrantyBadge
      ]]);
      applyRow2Formulas_(imSheet, imRow);
      var invAddedMsg = "N/A (Service)";
      if (itemType !== "Service" && invSheet) {
        var invRow = findFirstEmptyRow_(invSheet, 1, 2);
        var sellerCode = resolveSellerCode_(payload.sellerCode || CONFIG.DEFAULT_SELLER);
        var openQty = Math.max(0, Number(payload.openingStock) || 0);
        invSheet.getRange(invRow, 1, 1, 5).setValues([[
          cleanSku, cleanName, itemType === "Product" ? "Finished Goods" : itemType,
          payload.invUnit || (itemType === "Product" ? "pcs" : "set"), openQty
        ]]);
        invSheet.getRange(invRow, 8).setValue(0);
        invSheet.getRange(invRow, 10, 1, 2).setValues([[0, Math.max(0, Number(payload.reorderLevel) || 1)]]);
        if (19 <= invSheet.getMaxColumns()) invSheet.getRange(invRow, 19).setValue(sellerCode);
        applyRow2Formulas_(invSheet, invRow);
        var createdNewSer = openQty > 0
          ? appendGeneratedSerials_(ss, cleanSku, cleanName, sellerCode, CONFIG.DEFAULT_SUPPLIER_TAG, openQty, "Opening_Stock", "नया आइटम प्रारंभिक स्टॉक", "")
          : [];
        invAddedMsg = "पंक्ति " + invRow + " (" + (createdNewSer.length > 0 ? createdNewSer[0] : invSheet.getRange(invRow, 17).getDisplayValue()) + ")";
      }
      var webAddedMsg = "Internal Item", zohoAddedMsg = "Internal Item";
      if ((itemType === "Product" || itemType === "Service") && webSheet && zohoSheet) {
        var webRow = findFirstEmptyRow_(webSheet, 1, 2);
        webSheet.getRange(webRow, 1, 1, 26).setValues([[
          "=Item_Master!A" + imRow, "=Item_Master!B" + imRow, "=Item_Master!C" + imRow, "=Item_Master!E" + imRow,
          "=Item_Master!L" + imRow, "=Item_Master!N" + imRow, "=Item_Master!P" + imRow, "=Item_Master!Q" + imRow,
          "=Item_Master!R" + imRow, "=Item_Master!S" + imRow, "=Item_Master!T" + imRow, "=Item_Master!U" + imRow,
          "=Item_Master!V" + imRow, "=Item_Master!W" + imRow, "=Item_Master!X" + imRow, "=Item_Master!Y" + imRow,
          "=Item_Master!Z" + imRow, "=Item_Master!AA" + imRow, "=Item_Master!AB" + imRow, "=Item_Master!AC" + imRow,
          "=Item_Master!AD" + imRow, "=Item_Master!AE" + imRow,
          "=Item_Master!AF" + imRow, "=Item_Master!AH" + imRow,
          warrantyBadge,
          '=IF(N(Item_Master!R' + imRow + ')>0,"24–48 घंटे में डिस्पैच (स्टॉक उपलब्ध)","5–7 कार्यदिवस (ऑर्डर पर ताज़ा निर्माण)")'
        ]]);
        webSheet.getRange(webRow, 34, 1, 8).setFormulas([[
          "=Item_Master!AJ" + imRow, "=Item_Master!AK" + imRow, "=Item_Master!AL" + imRow, "=Item_Master!AM" + imRow,
          "=Item_Master!AN" + imRow, "=Item_Master!AO" + imRow, "=Item_Master!AP" + imRow, "=Item_Master!AQ" + imRow
        ]]);
        webAddedMsg = "पंक्ति " + webRow + " (W:Z + AH:AO लिंक सहित)";
        var zohoRow = findFirstEmptyRow_(zohoSheet, 1, 2);
        zohoSheet.getRange(zohoRow, 1, 1, 28).setValues([[
          "=Item_Master!B" + imRow, "=Item_Master!A" + imRow, "=Item_Master!W" + imRow, "=Item_Master!K" + imRow,
          '=IF(Item_Master!Q' + imRow + '="Service","service","goods")', "Sales",
          '=IF(Item_Master!Q' + imRow + '="Service","job","pcs")', "=Item_Master!W" + imRow, "=Item_Master!H" + imRow,
          "Sales", "", "", "", "", "", "", "", "=Item_Master!P" + imRow,
          '=IF(Item_Master!L' + imRow + '="18%","IGST18","")', '=IF(Item_Master!L' + imRow + '="18%","Simple","")',
          '=IF(Item_Master!L' + imRow + '="18%",18,"")', '=IF(Item_Master!L' + imRow + '="18%","GST18","")',
          '=IF(Item_Master!L' + imRow + '="18%","Group","")', '=IF(Item_Master!L' + imRow + '="18%",18,"")', "",
          "=Item_Master!E" + imRow,
          '=IF(OR(Item_Master!L' + imRow + '="0%",Item_Master!L' + imRow + '=0),"Exempt","Taxable")',
          '=IF(OR(Item_Master!L' + imRow + '="0%",Item_Master!L' + imRow + '=0),"Handcrafted Musical Instrument - GST Exempt","")'
        ]]);
        zohoAddedMsg = "पंक्ति " + zohoRow;
      }
      applyProtectionsInternal_(ss);
      SpreadsheetApp.flush();
      var finalPrice = imSheet.getRange(imRow, 14).getDisplayValue();
      imSheet.setActiveSelection("A" + imRow);
      logAuditEvent_("NEW_ITEM_4TAB_SYNC", "Item_Master", cleanSku, cleanName + " | Price: ₹" + finalPrice);
      return "✅ नया उत्पाद/सेवा (" + cleanSku + ") चारों टैब्स में जुड़ गया!\n• Item_Master: पंक्ति " + imRow + " (मूल्य: ₹" + finalPrice + ")\n• Inventory: " + invAddedMsg + "\n• Website_Catalog: " + webAddedMsg + "\n• Zoho_Import: " + zohoAddedMsg;
    }
    if (type === "UPDATE_ITEM_SPECS") {
      var imSheet = ss.getSheetByName("Item_Master");
      var webSheet = ss.getSheetByName("Website_Catalog");
      if (!imSheet || imSheet.getLastRow() < 2) return "❌ शीट 'Item_Master' नहीं मिली।";
      var targetSku = String(payload.sku || "").trim().toUpperCase();
      if (!targetSku) return "❌ कृपया SKU चुनें।";

      ensureStructuredSpecColumns_(ss);
      var imSkus = imSheet.getRange(2, 1, imSheet.getLastRow() - 1, 1).getDisplayValues();
      var imRow = -1;
      for (var s = 0; s < imSkus.length; s++) {
        if (String(imSkus[s][0] || "").trim().toUpperCase() === targetSku) {
          imRow = s + 2;
          break;
        }
      }
      if (imRow === -1) return "❌ Item_Master में SKU '" + targetSku + "' नहीं मिला।";

      if (payload.keyFeatures !== undefined) {
        imSheet.getRange(imRow, 24).setValue(preventFormulaInjection_(payload.keyFeatures));
      }
      if (payload.specifications !== undefined) {
        imSheet.getRange(imRow, 25).setValue(preventFormulaInjection_(payload.specifications));
      }
      if (payload.weightGrams !== undefined && String(payload.weightGrams).trim() !== "") {
        imSheet.getRange(imRow, 32).setValue(Math.max(0, Number(payload.weightGrams) || 0));
      }

      var specRowValues = [
        preventFormulaInjection_(payload.specWoodBody || ""),
        preventFormulaInjection_(payload.specHarmoniumReeds || ""),
        preventFormulaInjection_(payload.specHarmoniumStoppers || ""),
        preventFormulaInjection_(payload.specHarmoniumBellows || ""),
        preventFormulaInjection_(payload.specPercussionHeads || ""),
        preventFormulaInjection_(payload.specMetalHardware || ""),
        preventFormulaInjection_(payload.specAccessoriesIncluded || ""),
        preventFormulaInjection_(payload.specWarrantyNotes || "")
      ];
      imSheet.getRange(imRow, 36, 1, 8).setValues([specRowValues]);

      var webSyncMsg = "नहीं मिला";
      if (webSheet && webSheet.getLastRow() >= 2) {
        var webSkus = webSheet.getRange(2, 1, webSheet.getLastRow() - 1, 1).getDisplayValues();
        for (var w = 0; w < webSkus.length; w++) {
          if (String(webSkus[w][0] || "").trim().toUpperCase() === targetSku) {
            var wRow = w + 2;
            webSheet.getRange(wRow, 23, 1, 2).setFormulas([["=Item_Master!AF" + imRow, "=Item_Master!AH" + imRow]]);
            webSheet.getRange(wRow, 34, 1, 8).setFormulas([[
              "=Item_Master!AJ" + imRow, "=Item_Master!AK" + imRow, "=Item_Master!AL" + imRow, "=Item_Master!AM" + imRow,
              "=Item_Master!AN" + imRow, "=Item_Master!AO" + imRow, "=Item_Master!AP" + imRow, "=Item_Master!AQ" + imRow
            ]]);
            webSyncMsg = "पंक्ति " + wRow + " (W:X व AH:AO सिंक)";
            break;
          }
        }
      }

      SpreadsheetApp.flush();
      imSheet.setActiveSelection("AJ" + imRow);
      logAuditEvent_("ITEM_SPECS_UPDATE", "Item_Master", targetSku, "Updated AJ:AQ structured specs; Website_Catalog=" + webSyncMsg);
      return "✅ वाद्ययंत्र स्पेसिफिकेशन अपडेट पूर्ण (" + targetSku + " - पंक्ति " + imRow + ")!\n• Website_Catalog सिंक: " + webSyncMsg;
    }
    return "⚠️ अज्ञात एंट्री प्रकार।";

  } catch (err) {
    logSystemError_("saveSidebarEntry", err, "Type: " + (payload && payload.entryType));
    return "❌ सेव करने में त्रुटि: " + err.message;
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// 16. COMPLETE 13-PANEL INTERACTIVE SIDEBAR UI (v10.0)
// ============================================================================
function buildSidebarHtml_(bundle) {
  var bundleJson = JSON.stringify(bundle).replace(/<\/script/gi, "<\\/script");
  var escQ = function(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  };
  var masterOptions = '<option value="">-- SKU / उत्पाद चुनें --</option>' +
    bundle.masterItems.map(function(i) {
      return '<option value="' + escQ(i.sku) + '">' + escQ(i.label) + '</option>';
    }).join("");
  var invOptions = '<option value="">-- Inventory SKU चुनें --</option>' +
    bundle.invItems.map(function(i) {
      return '<option value="' + escQ(i.sku) + '">' + escQ(i.label) + '</option>';
    }).join("");
  var supOptions = '<option value="">-- सप्लायर चुनें (या नया लिखें) --</option>' +
    bundle.suppliers.map(function(s) {
      return '<option value="' + escQ(s.id) + '">' + escQ(s.label) + '</option>';
    }).join("");
  var orderOptions = bundle.orders.length > 0
    ? '<option value="">-- ऑनलाइन ऑर्डर चुनें --</option>' +
      bundle.orders.map(function(o) {
        return '<option value="' + escQ(o.id) + '">' + escQ(o.label) + '</option>';
      }).join("")
    : '<option value="">-- अभी कोई ऑनलाइन ऑर्डर नहीं है --</option>';
  var repairOptions = (bundle.repairJobs && bundle.repairJobs.length > 0)
    ? '<option value="">-- नया रिपेयर जॉब जोड़ें या चुनें --</option>' +
      bundle.repairJobs.map(function(rj) {
        return '<option value="' + escQ(rj.jobId) + '">' + escQ(rj.label) + '</option>';
      }).join("")
    : '<option value="">-- नया रिपेयर जॉब जोड़ें (जैसे: WR-2026-002) --</option>';
  var custDatalist = bundle.customers.map(function(c) {
    return '<option value="' + escQ(c.name) + '">' + escQ(c.mobile) + ' | ' + escQ(c.cityState) + ' (बकाया: ₹' + c.balanceDue + ')</option>';
  }).join("");
  var today = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd");
  var lowStockCount = (bundle.lowStockItems && bundle.lowStockItems.length) || 0;
  var htmlParts = [
    '<!DOCTYPE html>',
    '<html lang="hi"><head><meta charset="utf-8">',
    '<style>',
    '  * { box-sizing: border-box; font-family: "Segoe UI", Roboto, Arial, sans-serif; }',
    '  body { margin: 0; padding: 10px; background: #f4f6f9; color: #1e293b; font-size: 12.5px; }',
    '  .hdr { background: linear-gradient(135deg, #1e3a8a, #3b82f6); color: #fff; padding: 10px 12px; border-radius: 8px; margin-bottom: 10px; }',
    '  .hdr h2 { margin: 0; font-size: 14px; }',
    '  .hdr small { opacity: 0.9; font-size: 11px; }',
    '  .alert-badge { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; padding: 6px 8px; border-radius: 6px; font-size: 11.5px; margin-bottom: 8px; }',
    '  .nav-box { background: #fff; padding: 8px; border-radius: 8px; border: 1px solid #cbd5e1; margin-bottom: 10px; }',
    '  label { display: block; font-weight: 600; margin: 6px 0 2px; font-size: 11.5px; color: #334155; }',
    '  input, select, textarea { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; background: #fff; }',
    '  input:focus, select:focus, textarea:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37,99,235,0.15); }',
    '  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
    '  .panel { display: none; background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #cbd5e1; }',
    '  .panel.active { display: block; }',
    '  .btn { width: 100%; margin-top: 10px; padding: 9px; border: none; border-radius: 6px; background: #1d4ed8; color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; }',
    '  .btn:hover { background: #1e40af; }',
    '  .btn:disabled { background: #94a3b8; cursor: not-allowed; }',
    '  .status-box { margin-top: 10px; padding: 8px; border-radius: 6px; font-size: 12px; white-space: pre-wrap; display: none; }',
    '  .status-ok { background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46; display: block; }',
    '  .status-err { background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; display: block; }',
    '  .search-card { border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; margin-top: 6px; background: #f8fafc; font-size: 11.5px; }',
    '  .tag { display: inline-block; padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; background: #e0e7ff; color: #1e40af; margin-right: 4px; }',
    '  .info-pill { background: #eff6ff; border: 1px solid #bfdbfe; padding: 6px; border-radius: 5px; font-size: 11px; margin-top: 5px; color: #1e40af; }',
    '  .sec-title { margin: 9px 0 3px; font-size: 11.5px; font-weight: 700; color: #1e3a8a; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; }',
    '</style></head><body>',
    '<div class="hdr"><h2>🎵 विश्वकर्मा म्यूज़िकल्स - ERP पैनल (v10.0)</h2><small>अमानगंज कार्यशाला • त्वरित डेटा एंट्री एवं खोज</small></div>',
    lowStockCount > 0 ? '<div class="alert-badge">⚠️ <b>कम स्टॉक अलर्ट:</b> ' + lowStockCount + ' आइटम री-ऑर्डर स्तर पर या समाप्त हैं।</div>' : '',
    '<datalist id="custList">' + custDatalist + '</datalist>',
    '<div class="nav-box">',
    '  <label for="panelSelect">पैनल चुनें (13 मॉड्यूल):</label>',
    '  <select id="panelSelect" onchange="switchPanel(this.value)">',
    '    <option value="p0">🔍 0. त्वरित मास्टर खोज (नाम/मोबाइल/सीरियल/जॉब)</option>',
    '    <option value="p1">🧾 1. बिक्री रजिस्टर एंट्री (Sales + Warranty)</option>',
    '    <option value="p2">📦 2. खरीद रजिस्टर एंट्री (Purchase Register)</option>',
    '    <option value="p3">⚡ 3. कार्यशाला खर्च एंट्री (Expenses Register)</option>',
    '    <option value="p4">🏭 4. उत्पादन एवं निर्माण (Auto Serial/Job ID)</option>',
    '    <option value="p5">👤 5. ग्राहक पूछताछ एवं CRM (Customer CRM)</option>',
    '    <option value="p6">🚚 6. ऑर्डर, रिटर्न व रिफंड अपडेट (Orders)</option>',
    '    <option value="p7">🏭 7. नया सप्लायर जोड़ें (Supplier Register)</option>',
    '    <option value="p8">🏦 8. मासिक आहरण एवं नोट्स (Cash Flow)</option>',
    '    <option value="p9">🎵 9. नया उत्पाद / सेवा जोड़ें (4-Tab Auto-Sync)</option>',
    '    <option value="p10">🛠️ 10. कार्यशाला मरम्मत जॉब (Repair Register)</option>',
    '    <option value="p11">🔢 11. स्टॉक/सीरियल मिलान व जनरेटर (Stock & Serial)</option>',
    '    <option value="p12">🎼 12. वाद्ययंत्र स्पेक अपडेट (Item Specs AJ:AQ)</option>',
    '  </select>',
    '</div>',
    '<div id="p0" class="panel active">',
    '  <label>मास्टर खोज (SKU, नाम, मोबाइल, ऑर्डर, बिल, सीरियल या जॉब ID):</label>',
    '  <input type="text" id="masterSearchInput" placeholder="उदाहरण: VM-H01, 97550, ORD-, WR-..." oninput="runMasterSearch()">',
    '  <div id="searchResults"><div class="info-pill">खोजने के लिए कम से कम 2 अक्षर लिखें।</div></div>',
    '</div>',
    '<div id="p1" class="panel">',
    '  <div class="row2"><div><label>दिनांक</label><input type="date" id="s_date" value="' + today + '"></div><div><label>बिल नं. (Invoice No)</label><input type="text" id="s_inv" placeholder="INV-2026-001"></div></div>',
    '  <div class="row2"><div><label>ग्राहक नाम</label><input type="text" id="s_cust" list="custList" oninput="fillCustomerFromList(\'s\')"></div><div><label>मोबाइल</label><input type="text" id="s_mob" maxlength="10"></div></div>',
    '  <div class="row2"><div><label>राज्य (State)</label><input type="text" id="s_state" value="Madhya Pradesh"></div><div><label>ग्राहक GSTIN (वैकल्पिक)</label><input type="text" id="s_gstin"></div></div>',
    '  <label>उत्पाद / सेवा (SKU)</label><select id="s_sku" onchange="onSaleSkuChange()">' + masterOptions + '</select>',
    '  <div id="s_stockInfo" class="info-pill" style="display:none;"></div>',
    '  <div class="row2"><div><label>मात्रा (Qty)</label><input type="number" id="s_qty" value="1" min="1"></div><div><label>इकाई दर (₹ Taxable)</label><input type="number" id="s_rate" value="0"></div></div>',
    '  <div class="row2"><div><label>छूट (Discount ₹)</label><input type="number" id="s_disc" value="0"></div><div><label>प्राप्त राशि (₹)</label><input type="number" id="s_rec" value="0"></div></div>',
    '  <div class="row2"><div><label>भुगतान माध्यम</label><select id="s_mode"><option>Cash</option><option>UPI</option><option>Bank</option></select></div><div><label>ऑर्डर ID (यदि हो)</label><input type="text" id="s_oid"></div></div>',
    '  <div class="row2"><div><label>सीरियल नं. (खाली = ऑटो)</label><input type="text" id="s_ser"></div><div><label>विक्रेता कोड</label><input type="text" id="s_seller" value="TDV"></div></div>',
    '  <button class="btn" onclick="submitForm(\'SALE\')">💾 बिक्री सेव करें</button>',
    '</div>',
    '<div id="p2" class="panel">',
    '  <div class="row2"><div><label>दिनांक</label><input type="date" id="p_date" value="' + today + '"></div><div><label>बिल नं.</label><input type="text" id="p_bill"></div></div>',
    '  <label>सप्लायर चुनें</label><select id="p_supSel" onchange="onPurchaseSupChange()">' + supOptions + '</select>',
    '  <div class="row2"><div><label>सप्लायर ID</label><input type="text" id="p_supId" placeholder="SUP001"></div><div><label>सप्लायर नाम</label><input type="text" id="p_supName"></div></div>',
    '  <label>आइटम SKU (या नया लिखें)</label><select id="p_skuSel" onchange="onPurchaseSkuChange()">' + masterOptions + '</select>',
    '  <div class="row2"><div><label>SKU कोड</label><input type="text" id="p_sku"></div><div><label>आइटम नाम</label><input type="text" id="p_item"></div></div>',
    '  <div class="row2"><div><label>मात्रा</label><input type="number" id="p_qty" value="1"></div><div><label>इकाई</label><input type="text" id="p_unit" value="pcs"></div></div>',
    '  <div class="row2"><div><label>श्रेणी</label><input type="text" id="p_cat" value="Raw Material"></div><div><label>कर-पूर्व राशि (₹)</label><input type="number" id="p_tax" value="0"></div></div>',
    '  <div class="row2"><div><label>GST राशि (₹)</label><input type="number" id="p_gst" value="0"></div><div><label>भाड़ा / Transport (₹)</label><input type="number" id="p_trp" value="0"></div></div>',
    '  <div class="row2"><div><label>भुगतान राशि (₹)</label><input type="number" id="p_paid" value="0"></div><div><label>माध्यम</label><select id="p_mode"><option>Bank</option><option>UPI</option><option>Cash</option></select></div></div>',
    '  <div class="row2"><div><label>GSTIN</label><input type="text" id="p_gstin"></div><div><label>ITC पात्रता</label><select id="p_itc"><option>Exempt</option><option>Eligible</option><option>Ineligible</option></select></div></div>',
    '  <button class="btn" onclick="submitForm(\'PURCHASE\')">💾 खरीद सेव करें</button>',
    '</div>',
    '<div id="p3" class="panel">',
    '  <div class="row2"><div><label>दिनांक</label><input type="date" id="e_date" value="' + today + '"></div><div><label>वाउचर नं.</label><input type="text" id="e_vch" placeholder="EXP-001"></div></div>',
    '  <div class="row2"><div><label>श्रेणी</label><select id="e_cat"><option>Electricity</option><option>Artisan Wages</option><option>Workshop Rent</option><option>Courier / Freight</option><option>Tools & Maintenance</option><option>Other</option></select></div><div><label>भुगतान प्राप्तकर्ता</label><input type="text" id="e_paidTo"></div></div>',
    '  <label>विवरण</label><input type="text" id="e_desc">',
    '  <div class="row2"><div><label>राशि (₹)</label><input type="number" id="e_amt" value="0"></div><div><label>GST (₹)</label><input type="number" id="e_gst" value="0"></div></div>',
    '  <div class="row2"><div><label>माध्यम</label><select id="e_mode"><option>Cash</option><option>UPI</option><option>Bank</option></select></div><div><label>ITC पात्रता</label><select id="e_itc"><option>None</option><option>Eligible</option></select></div></div>',
    '  <label>नोट्स</label><input type="text" id="e_notes">',
    '  <button class="btn" onclick="submitForm(\'EXPENSE\')">💾 खर्च सेव करें</button>',
    '</div>',
    '<div id="p4" class="panel">',
    '  <div class="row2"><div><label>जॉब ID</label><input type="text" id="pr_job" placeholder="PROD-2026-001"></div><div><label>दिनांक</label><input type="date" id="pr_date" value="' + today + '"></div></div>',
    '  <label>उत्पाद SKU</label><select id="pr_sku">' + masterOptions + '</select>',
    '  <div class="row2"><div><label>मात्रा (Qty)</label><input type="number" id="pr_qty" value="1"></div><div><label>कारीगर / जिम्मेदार</label><input type="text" id="pr_assg" value="TDV"></div></div>',
    '  <div class="row2"><div><label>कार्य स्थिति</label><select id="pr_stat"><option>In Progress</option><option>Completed</option><option>Pending</option></select></div><div><label>QC जाँच</label><select id="pr_qc"><option>Pending</option><option>Passed</option></select></div></div>',
    '  <div class="row2"><div><label>पूर्ण दिनांक</label><input type="date" id="pr_comp"></div><div><label>गुप्त मार्क</label><input type="text" id="pr_mark"></div></div>',
    '  <label>नोट्स</label><input type="text" id="pr_notes">',
    '  <button class="btn" onclick="submitForm(\'PRODUCTION\')">💾 उत्पादन कार्य सेव करें</button>',
    '</div>',
    '<div id="p5" class="panel">',
    '  <div class="row2"><div><label>दिनांक</label><input type="date" id="c_date" value="' + today + '"></div><div><label>ग्राहक ID (वैकल्पिक)</label><input type="text" id="c_id" placeholder="ऑटो"></div></div>',
    '  <div class="row2"><div><label>ग्राहक नाम</label><input type="text" id="c_name"></div><div><label>मोबाइल (10 अंक)</label><input type="text" id="c_mob" maxlength="10"></div></div>',
    '  <div class="row2"><div><label>शहर / राज्य</label><input type="text" id="c_city" value="Madhya Pradesh"></div><div><label>प्रकार</label><select id="c_type"><option>Individual</option><option>School / Institution</option><option>Dealer</option></select></div></div>',
    '  <div class="row2"><div><label>इच्छित वाद्ययंत्र</label><input type="text" id="c_item"></div><div><label>अनुमानित मूल्य (₹)</label><input type="number" id="c_price" value="0"></div></div>',
    '  <div class="row2"><div><label>स्थिति</label><select id="c_stat"><option>New Inquiry</option><option>Follow Up</option><option>Converted</option><option>Closed</option></select></div><div><label>फॉलो-अप दिनांक</label><input type="date" id="c_fup"></div></div>',
    '  <label>नोट्स</label><input type="text" id="c_notes">',
    '  <button class="btn" onclick="submitForm(\'CRM\')">💾 CRM पूछताछ सेव करें</button>',
    '</div>',
    '<div id="p6" class="panel">',
    '  <label>ऑर्डर चुनें</label><select id="o_id" onchange="onOrderSelect()">' + orderOptions + '</select>',
    '  <div id="o_info" class="info-pill" style="display:none;"></div>',
    '  <div class="row2"><div><label>भुगतान स्थिति</label><select id="o_payStat"><option value="">-- न बदलें --</option><option value="PAYMENT_REVIEW">PAYMENT_REVIEW</option><option value="VERIFIED">VERIFIED</option></select></div><div><label>अग्रिम/प्राप्त राशि (₹)</label><input type="number" id="o_adv"></div></div>',
    '  <div class="row2"><div><label>पूर्ति स्थिति (Fulfillment)</label><select id="o_ful"><option value="">-- न बदलें --</option><option>PAYMENT_REVIEW</option><option>READY_FOR_PROCESSING</option><option>Packed</option><option>Dispatched</option><option>Delivered</option></select></div><div><label>डिस्पैच सीरियल</label><input type="text" id="o_ser"></div></div>',
    '  <div class="row2"><div><label>कूरियर ट्रैकिंग (AWB)</label><input type="text" id="o_trk"></div><div><label>विक्रेता कोड</label><input type="text" id="o_seller" value="TDV"></div></div>',
    '  <button type="button" class="btn" style="margin-top:6px;background:#0f766e;" onclick="checkDelhiveryAwb()">🚚 Delhivery AWB स्टेटस जाँचें</button>',
    '  <div class="row2"><div><label>रिटर्न स्थिति</label><select id="o_ret"><option value="">-- न बदलें --</option><option>None</option><option>Requested</option><option>Approved</option><option>Refunded</option></select></div><div><label>रिफंड राशि (₹)</label><input type="number" id="o_refAmt"></div></div>',
    '  <label>रिटर्न कारण / रिफंड संदर्भ</label><div class="row2"><input type="text" id="o_retReason" placeholder="कारण"><input type="text" id="o_refMode" placeholder="UTR/मोड"></div>',
    '  <label>डिलीवरी दिनांक व टिप्पणी</label><input type="text" id="o_rem">',
    '  <button class="btn" onclick="submitForm(\'ORDER_UPDATE\')">💾 ऑर्डर अपडेट करें</button>',
    '</div>',
    '<div id="p7" class="panel">',
    '  <div class="row2"><div><label>सप्लायर ID (वैकल्पिक)</label><input type="text" id="sp_id" placeholder="SUP001"></div><div><label>सप्लायर नाम</label><input type="text" id="sp_name"></div></div>',
    '  <div class="row2"><div><label>संपर्क व्यक्ति</label><input type="text" id="sp_contact"></div><div><label>शहर / राज्य</label><input type="text" id="sp_city"></div></div>',
    '  <label>आपूर्ति सामग्री</label><input type="text" id="sp_mat">',
    '  <div class="row2"><div><label>दर नोट्स</label><input type="text" id="sp_rate"></div><div><label>GSTIN</label><input type="text" id="sp_gstin"></div></div>',
    '  <div class="row2"><div><label>गुणवत्ता (1-5)</label><input type="number" id="sp_qual" value="5" min="1" max="5"></div><div><label>डिलीवरी दिन</label><input type="number" id="sp_days" value="5"></div></div>',
    '  <div class="row2"><div><label>भुगतान शर्तें</label><input type="text" id="sp_terms" value="Advance / Net 15"></div><div><label>अंतिम खरीद दिनांक</label><input type="date" id="sp_lastDate" value="' + today + '"></div></div>',
    '  <button class="btn" onclick="submitForm(\'SUPPLIER\')">💾 सप्लायर सेव करें</button>',
    '</div>',
    '<div id="p8" class="panel">',
    '  <label>माह पंक्ति संख्या (Row 2-13, नवंबर=9)</label><input type="number" id="cf_row" value="9" min="2" max="13">',
    '  <label>मालिक आहरण (Owner Withdrawal ₹)</label><input type="number" id="cf_with">',
    '  <div class="row2"><div><label>तिजोरी नकद (यदि मैनुअल)</label><input type="number" id="cf_cash"></div><div><label>HDFC बैलेंस (यदि मैनुअल)</label><input type="number" id="cf_hdfc"></div></div>',
    '  <label>नोट्स</label><input type="text" id="cf_notes">',
    '  <button class="btn" onclick="submitForm(\'CASHFLOW\')">💾 कैश-फ़्लो अपडेट करें</button>',
    '</div>',
    '<div id="p9" class="panel">',
    '  <div class="row2"><div><label>SKU कोड</label><input type="text" id="ni_sku" placeholder="VM-H12"></div><div><label>प्रकार</label><select id="ni_type"><option>Product</option><option>Service</option><option>Raw Material</option></select></div></div>',
    '  <label>उत्पाद / सेवा का नाम</label><input type="text" id="ni_name">',
    '  <div class="row2"><div><label>श्रेणी</label><input type="text" id="ni_cat" value="Harmonium"></div><div><label>स्रोत</label><select id="ni_src"><option>In-House Artisan</option><option>Supplier</option></select></div></div>',
    '  <div class="row2"><div><label>HSN / SAC</label><input type="text" id="ni_hsn" value="92030090"></div><div><label>GST दर</label><select id="ni_gst"><option>0%</option><option>18%</option><option>12%</option><option>5%</option></select></div></div>',
    '  <div class="row2"><div><label>मूल लागत (₹)</label><input type="number" id="ni_cost" value="0"></div><div><label>पैकिंग/भाड़ा (₹)</label><input type="number" id="ni_trp" value="0"></div></div>',
    '  <div class="row2"><div><label>मार्कअप %</label><input type="text" id="ni_mkp" value="50%"></div><div><label>राउंडिंग</label><input type="number" id="ni_rnd" value="100"></div></div>',
    '  <div class="row2"><div><label>प्रारंभिक स्टॉक</label><input type="number" id="ni_open" value="0"></div><div><label>वज़न (ग्राम)</label><input type="number" id="ni_wt" value="5000"></div></div>',
    '  <div class="row2"><div><label>MRP (₹)</label><input type="number" id="ni_mrp" value="0"></div><div><label>विक्रेता कोड</label><input type="text" id="ni_seller" value="TDV"></div></div>',
    '  <label>संक्षिप्त विवरण (Short Desc)</label><input type="text" id="ni_desc">',
    '  <label>मुख्य विशेषताएं (Key Features)</label><input type="text" id="ni_feat" placeholder="फीचर 1 | फीचर 2">',
    '  <label>तकनीकी विवरण (Specifications)</label><input type="text" id="ni_spec" placeholder="सारांश स्पेसिफिकेशन">',
    '  <div class="sec-title">🎼 स्ट्रक्चर्ड वाद्ययंत्र स्पेक्स (AJ:AQ — केवल सत्यापित विवरण भरें)</div>',
    '  <div class="row2"><div><label>लकड़ी / बॉडी (Wood/Body)</label><input type="text" id="ni_wood" placeholder="सत्यापित होने पर ही"></div><div><label>रीड्स व लाइन (Reeds)</label><input type="text" id="ni_reeds" placeholder="जैसे: 2-लाइन बास-मेल"></div></div>',
    '  <div class="row2"><div><label>स्टॉपर्स (Stoppers)</label><input type="text" id="ni_stop" placeholder="मुख्य व ड्रोन स्टॉपर्स"></div><div><label>धोंकनी फोल्ड (Bellows)</label><input type="text" id="ni_bel" placeholder="जैसे: डबल फोल्ड / 7-फोल्ड"></div></div>',
    '  <div class="row2"><div><label>पुड़े विवरण (Heads)</label><input type="text" id="ni_head" placeholder="चांटी व बायाँ पुड़े"></div><div><label>धातु आइटम / हार्डवेयर</label><input type="text" id="ni_hw" placeholder="नट-बोल्ट, पीतल लॉक/रिंग"></div></div>',
    '  <label>साथ मिलने वाले सामान (Accessories)</label><input type="text" id="ni_acc" placeholder="कवर, पाना, रिंग, हथौड़ी आदि">',
    '  <label>वारंटी व ट्यूनिंग नोट्स</label><input type="text" id="ni_war" value="कारीगरी संबंधी शर्तें • हस्तनिर्मित">',
    '  <label>मुख्य छवि URL (वैकल्पिक)</label><input type="text" id="ni_img">',
    '  <button class="btn" onclick="submitForm(\'NEW_ITEM\')">🚀 चारों टैब्स में नया आइटम जोड़ें</button>',
    '</div>',
    '<div id="p10" class="panel">',
    '  <label>मौजूदा जॉब चुनें (या नीचे नया ID लिखें)</label><select id="rp_sel" onchange="onRepairSelect()">' + repairOptions + '</select>',
    '  <div class="row2"><div><label>Job ID</label><input type="text" id="rp_job" placeholder="WR-2026-001"></div><div><label>प्राप्ति दिनांक</label><input type="date" id="rp_recDate" value="' + today + '"></div></div>',
    '  <div class="row2"><div><label>ग्राहक नाम</label><input type="text" id="rp_cust"></div><div><label>मोबाइल</label><input type="text" id="rp_mob" maxlength="10"></div></div>',
    '  <label>पता / गाँव</label><input type="text" id="rp_addr">',
    '  <label>वाद्ययंत्र नाम व SKU</label><input type="text" id="rp_inst">',
    '  <label>मरम्मत / ट्यूनिंग कार्य</label><input type="text" id="rp_work">',
    '  <div class="row2"><div><label>अनुमानित लागत (₹)</label><input type="number" id="rp_est"></div><div><label>अग्रिम प्राप्त (₹)</label><input type="number" id="rp_adv"></div></div>',
    '  <div class="row2"><div><label>वादा दिनांक</label><input type="date" id="rp_prom"></div><div><label>कार्य स्थिति</label><select id="rp_stat"><option>Received</option><option>In Progress</option><option>Ready</option><option>Delivered</option></select></div></div>',
    '  <div class="row2"><div><label>डिलीवरी दिनांक</label><input type="date" id="rp_del"></div><div><label>अंतिम भुगतान (₹)</label><input type="number" id="rp_finPay"></div></div>',
    '  <button class="btn" onclick="submitForm(\'REPAIR_JOB\')">🛠️ रिपेयर जॉब सेव/अपडेट करें</button>',
    '</div>',
    '<div id="p11" class="panel">',
    '  <label>Inventory SKU चुनें</label><select id="st_sku" onchange="onStockSkuSelect()">' + invOptions + '</select>',
    '  <div id="st_info" class="info-pill" style="display:none;"></div>',
    '  <div class="row2"><div><label>नया Opening Stock</label><input type="number" id="st_open" min="0"></div><div><label>न्यूनतम Reorder Level</label><input type="number" id="st_reorder" min="0"></div></div>',
    '  <div class="row2"><div><label>नए सीरियल संख्या</label><input type="number" id="st_genQty" value="0" min="0"></div><div><label>अंतर से ऑटो सीरियल?</label><select id="st_auto"><option value="yes">हाँ (Auto)</option><option value="no">नहीं</option></select></div></div>',
    '  <div class="row2"><div><label>विक्रेता कोड</label><input type="text" id="st_seller" value="TDV"></div><div><label>सप्लायर कोड</label><input type="text" id="st_sup" value="INH"></div></div>',
    '  <label>लकड़ी/बैच नोट्स</label><input type="text" id="st_batch">',
    '  <label>टिप्पणी (Notes)</label><input type="text" id="st_notes">',
    '  <button class="btn" onclick="submitForm(\'STOCK_SYNC\')">🔢 स्टॉक मिलान व सीरियल जनरेट करें</button>',
    '</div>',
    '<div id="p12" class="panel">',
    '  <label>उत्पाद SKU चुनें</label><select id="us_sku" onchange="onUpdateSpecSkuChange()">' + masterOptions + '</select>',
    '  <div id="us_info" class="info-pill" style="display:none;"></div>',
    '  <label>मुख्य विशेषताएं (Key Features - X)</label><textarea id="us_feat" rows="2"></textarea>',
    '  <label>तकनीकी सारांश (Specifications - Y)</label><textarea id="us_spec" rows="2"></textarea>',
    '  <label>वज़न ग्राम में (Weight_Grams - AF)</label><input type="number" id="us_wt" min="0">',
    '  <div class="sec-title">🎼 स्ट्रक्चर्ड स्पेक्स (Item_Master AJ:AQ → Website_Catalog AH:AO)</div>',
    '  <div class="row2"><div><label>लकड़ी / बॉडी (AJ)</label><input type="text" id="us_wood" placeholder="केवल सत्यापित सामग्री"></div><div><label>रीड्स व लाइन (AK)</label><input type="text" id="us_reeds" placeholder="जैसे: 2-लाइन बास-मेल"></div></div>',
    '  <div class="row2"><div><label>स्टॉपर्स (AL)</label><input type="text" id="us_stop" placeholder="मुख्य व ड्रोन स्टॉपर्स"></div><div><label>धोंकनी फोल्ड (AM)</label><input type="text" id="us_bel" placeholder="जैसे: डबल फोल्ड / 7-फोल्ड"></div></div>',
    '  <div class="row2"><div><label>पुड़े विवरण (AN)</label><input type="text" id="us_head" placeholder="चांटी व बायाँ पुड़े"></div><div><label>धातु आइटम / हार्डवेयर (AO)</label><input type="text" id="us_hw" placeholder="नट-बोल्ट, पीतल लॉक/रिंग"></div></div>',
    '  <label>साथ मिलने वाले सामान (AP)</label><input type="text" id="us_acc" placeholder="कवर, पाना, रिंग, हथौड़ी आदि">',
    '  <label>वारंटी व कार्यशाला ट्यूनिंग नोट्स (AQ)</label><input type="text" id="us_war" placeholder="कारीगरी संबंधी शर्तें • हस्तनिर्मित">',
    '  <button class="btn" onclick="submitForm(\'UPDATE_ITEM_SPECS\')">🎼 स्पेसिफिकेशन अपडेट व सिंक करें</button>',
    '</div>',
    '<div id="statusBox" class="status-box"></div>',
    '<script>',
    'var DATA = ' + bundleJson + ';',
    'function v(id) { var el = document.getElementById(id); return el ? el.value : ""; }',
    'function setV(id, val) { var el = document.getElementById(id); if (el && val !== undefined && val !== null) el.value = val; }',
    'function escHtml(s) { return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }',
    'function switchPanel(pid) {',
    '  document.querySelectorAll(".panel").forEach(function(p) { p.classList.remove("active"); });',
    '  var t = document.getElementById(pid); if (t) t.classList.add("active");',
    '  document.getElementById("statusBox").className = "status-box";',
    '}',
    'function showStatus(msg, isErr) {',
    '  var box = document.getElementById("statusBox");',
    '  box.textContent = msg;',
    '  box.className = "status-box " + (isErr ? "status-err" : "status-ok");',
    '}',
    'function fillCustomerFromList(prefix) {',
    '  var val = v(prefix + "_cust").toLowerCase();',
    '  var found = DATA.customers.find(function(c) { return c.name.toLowerCase() === val; });',
    '  if (found) { setV(prefix + "_mob", found.mobile); setV(prefix + "_state", found.cityState); setV(prefix + "_gstin", found.gstin); }',
    '}',
    'function onSaleSkuChange() {',
    '  var sku = v("s_sku");',
    '  var item = DATA.masterItems.find(function(i) { return i.sku === sku; });',
    '  var pill = document.getElementById("s_stockInfo");',
    '  if (item) {',
    '    setV("s_rate", item.rate); setV("s_seller", item.ownerTag || "TDV");',
    '    pill.style.display = "block";',
    '    pill.textContent = "स्टॉक: " + item.stock + " | GST: " + item.gst + " | MRP/Final: ₹" + item.finalPrice;',
    '  } else { pill.style.display = "none"; }',
    '}',
    'function onPurchaseSupChange() {',
    '  var sid = v("p_supSel");',
    '  var sup = DATA.suppliers.find(function(s) { return s.id === sid; });',
    '  if (sup) { setV("p_supId", sup.id); setV("p_supName", sup.name); setV("p_gstin", sup.gstin); }',
    '}',
    'function onPurchaseSkuChange() {',
    '  var sku = v("p_skuSel");',
    '  var item = DATA.masterItems.find(function(i) { return i.sku === sku; });',
    '  if (item) { setV("p_sku", item.sku); setV("p_item", item.name); }',
    '}',
    'function onOrderSelect() {',
    '  var oid = v("o_id");',
    '  var ord = DATA.orders.find(function(o) { return o.id === oid; });',
    '  var pill = document.getElementById("o_info");',
    '  if (ord) {',
    '    pill.style.display = "block";',
    '    pill.textContent = ord.customer + " (" + ord.mobile + ") | कुल: ₹" + ord.total + " | बकाया: ₹" + ord.balance + " | स्थिति: " + ord.payStatus + " / " + ord.fulfillStatus;',
    '    setV("o_adv", ord.advance); setV("o_trk", ord.tracking); setV("o_ser", ord.dispatchedSerial); setV("o_rem", ord.remarks);',
    '  } else { pill.style.display = "none"; }',
    '}',
    'function checkDelhiveryAwb() {',
    '  var awb = v("o_trk").trim();',
    '  if (!awb) { showStatus("⚠️ कृपया पहले कूरियर ट्रैकिंग (AWB) नंबर दर्ज करें।", true); return; }',
    '  document.querySelectorAll(".btn").forEach(function(b) { b.disabled = true; });',
    '  showStatus("⏳ Delhivery AWB " + awb + " की स्थिति जाँची जा रही है...", false);',
    '  google.script.run.withSuccessHandler(function(res) {',
    '    document.querySelectorAll(".btn").forEach(function(b) { b.disabled = false; });',
    '    if (res && res.ok) {',
    '      showStatus(res.message, false);',
    '    } else {',
    '      showStatus((res && res.message) || "❌ AWB जानकारी प्राप्त नहीं हुई।", true);',
    '    }',
    '  }).withFailureHandler(function(err) {',
    '    document.querySelectorAll(".btn").forEach(function(b) { b.disabled = false; });',
    '    showStatus("❌ त्रुटि: " + err.message, true);',
    '  }).lookupDelhiveryAwbStatus(awb);',
    '}',
    'function onRepairSelect() {',
    '  var jid = v("rp_sel");',
    '  var rj = (DATA.repairJobs || []).find(function(r) { return r.jobId === jid; });',
    '  if (rj) {',
    '    setV("rp_job", rj.jobId); setV("rp_cust", rj.customerName); setV("rp_mob", rj.mobile);',
    '    setV("rp_inst", rj.instrumentSku); setV("rp_work", rj.workRequired); setV("rp_est", rj.estimatedCost);',
    '    setV("rp_adv", rj.advancePaid); setV("rp_prom", rj.promisedDate); setV("rp_stat", rj.workStatus); setV("rp_del", rj.deliveredDate);',
    '  }',
    '}',
    'function onStockSkuSelect() {',
    '  var sku = v("st_sku");',
    '  var item = DATA.invItems.find(function(i) { return i.sku === sku; });',
    '  var pill = document.getElementById("st_info");',
    '  if (item) {',
    '    pill.style.display = "block";',
    '    pill.textContent = "वर्तमान Closing: " + item.closing + " | सीरियल: " + item.serialCount + " | Alert: " + item.alert;',
    '    setV("st_open", item.opening); setV("st_reorder", item.minLevel); setV("st_seller", item.ownerTag); setV("st_sup", item.supplierTag);',
    '  } else { pill.style.display = "none"; }',
    '}',
    'function onUpdateSpecSkuChange() {',
    '  var sku = v("us_sku");',
    '  var item = DATA.masterItems.find(function(i) { return i.sku === sku; });',
    '  var pill = document.getElementById("us_info");',
    '  if (item) {',
    '    pill.style.display = "block";',
    '    pill.textContent = item.name + " | श्रेणी: " + (item.cat || "-") + " | मूल्य: ₹" + item.finalPrice;',
    '    setV("us_feat", item.keyFeatures || "");',
    '    setV("us_spec", item.specifications || "");',
    '    setV("us_wt", item.weightGrams || "");',
    '    setV("us_wood", item.specWoodBody || "");',
    '    setV("us_reeds", item.specHarmoniumReeds || "");',
    '    setV("us_stop", item.specHarmoniumStoppers || "");',
    '    setV("us_bel", item.specHarmoniumBellows || "");',
    '    setV("us_head", item.specPercussionHeads || "");',
    '    setV("us_hw", item.specMetalHardware || "");',
    '    setV("us_acc", item.specAccessoriesIncluded || "");',
    '    setV("us_war", item.specWarrantyNotes || "");',
    '  } else { pill.style.display = "none"; }',
    '}',
    'function runMasterSearch() {',
    '  var q = v("masterSearchInput").trim().toLowerCase();',
    '  var out = document.getElementById("searchResults");',
    '  if (q.length < 2) { out.innerHTML = "<div class=\'info-pill\'>खोजने के लिए कम से कम 2 अक्षर लिखें।</div>"; return; }',
    '  var html = ""; var cnt = 0;',
    '  DATA.invItems.forEach(function(i) { if (cnt < 25 && (i.sku + " " + i.name + " " + i.activeSerials).toLowerCase().indexOf(q) !== -1) { cnt++; html += "<div class=\'search-card\'><span class=\'tag\'>स्टॉक</span><b>" + escHtml(i.sku) + "</b> - " + escHtml(i.name) + "<br>Closing: " + escHtml(i.closing) + " | सीरियल: " + escHtml(i.serialCount) + " | " + escHtml(i.alert) + "</div>"; } });',
    '  DATA.orders.forEach(function(o) { if (cnt < 25 && (o.id + " " + o.customer + " " + o.mobile + " " + o.dispatchedSerial).toLowerCase().indexOf(q) !== -1) { cnt++; html += "<div class=\'search-card\'><span class=\'tag\'>ऑर्डर</span><b>" + escHtml(o.id) + "</b> - " + escHtml(o.customer) + " (" + escHtml(o.mobile) + ")<br>कुल: ₹" + escHtml(o.total) + " | " + escHtml(o.payStatus) + " / " + escHtml(o.fulfillStatus) + "</div>"; } });',
    '  (DATA.repairJobs || []).forEach(function(r) { if (cnt < 25 && (r.jobId + " " + r.customerName + " " + r.mobile + " " + r.instrumentSku).toLowerCase().indexOf(q) !== -1) { cnt++; html += "<div class=\'search-card\'><span class=\'tag\'>रिपेयर</span><b>" + escHtml(r.jobId) + "</b> - " + escHtml(r.customerName) + " (" + escHtml(r.mobile) + ")<br>" + escHtml(r.instrumentSku) + " | स्थिति: " + escHtml(r.workStatus) + "</div>"; } });',
    '  DATA.customers.forEach(function(c) { if (cnt < 25 && (c.name + " " + c.mobile + " " + c.cityState).toLowerCase().indexOf(q) !== -1) { cnt++; html += "<div class=\'search-card\'><span class=\'tag\'>ग्राहक</span><b>" + escHtml(c.name) + "</b> (" + escHtml(c.mobile) + ")<br>बकाया: ₹" + escHtml(c.balanceDue) + " | " + escHtml(c.cityState) + "</div>"; } });',
    '  out.innerHTML = html || "<div class=\'info-pill\'>कोई मेल खाने वाला रिकॉर्ड नहीं मिला।</div>";',
    '}',
    'function requireField(val, msg) {',
    '  if (!String(val || "").trim()) { showStatus("⚠️ " + msg, true); return false; }',
    '  return true;',
    '}',
    'function submitForm(type) {',
    '  var p = { entryType: type };',
    '  if (type === "SALE") { p.date=v("s_date"); p.invoiceNo=v("s_inv"); p.orderId=v("s_oid"); p.customerName=v("s_cust"); p.mobile=v("s_mob"); p.state=v("s_state"); p.gstin=v("s_gstin"); p.sku=v("s_sku"); p.qty=v("s_qty"); p.unitPrice=v("s_rate"); p.discount=v("s_disc"); p.amountReceived=v("s_rec"); p.paymentMode=v("s_mode"); p.serialNo=v("s_ser"); p.sellerCode=v("s_seller"); if (!requireField(p.invoiceNo, "कृपया बिल नं. (Invoice No) दर्ज करें।") || !requireField(p.sku, "कृपया उत्पाद / सेवा SKU चुनें।")) return; }',
    '  else if (type === "PURCHASE") { p.date=v("p_date"); p.billNo=v("p_bill"); p.supplierId=v("p_supId"); p.supplierName=v("p_supName"); p.sku=v("p_sku"); p.itemName=v("p_item"); p.qty=v("p_qty"); p.unit=v("p_unit"); p.category=v("p_cat"); p.taxable=v("p_tax"); p.gst=v("p_gst"); p.transport=v("p_trp"); p.amountPaid=v("p_paid"); p.paymentMode=v("p_mode"); p.gstin=v("p_gstin"); p.itcEligibility=v("p_itc"); if (!requireField(p.billNo, "कृपया खरीद बिल नं. दर्ज करें।") || !requireField(p.sku, "कृपया SKU कोड दर्ज करें।") || !requireField(p.supplierName, "कृपया सप्लायर नाम दर्ज करें।")) return; }',
    '  else if (type === "EXPENSE") { p.date=v("e_date"); p.voucher=v("e_vch"); p.category=v("e_cat"); p.paidTo=v("e_paidTo"); p.description=v("e_desc"); p.amount=v("e_amt"); p.gst=v("e_gst"); p.paymentMode=v("e_mode"); p.itcEligibility=v("e_itc"); p.notes=v("e_notes"); if (!requireField(p.voucher, "कृपया वाउचर नं. दर्ज करें।") || Number(p.amount) <= 0) { if (Number(p.amount) <= 0) showStatus("⚠️ कृपया 0 से अधिक खर्च राशि दर्ज करें।", true); return; } }',
    '  else if (type === "PRODUCTION") { p.jobId=v("pr_job"); p.date=v("pr_date"); p.sku=v("pr_sku"); p.qty=v("pr_qty"); p.assignedTo=v("pr_assg"); p.sellerCode=v("pr_assg"); p.workStatus=v("pr_stat"); p.qualityCheck=v("pr_qc"); p.completionDate=v("pr_comp"); p.hiddenMark=v("pr_mark"); p.notes=v("pr_notes"); if (!requireField(p.jobId, "कृपया उत्पादन जॉब ID दर्ज करें।") || !requireField(p.sku, "कृपया उत्पाद SKU चुनें।")) return; }',
    '  else if (type === "CRM") { p.date=v("c_date"); p.customerId=v("c_id"); p.customerName=v("c_name"); p.mobile=v("c_mob"); p.cityState=v("c_city"); p.customerType=v("c_type"); p.interestedItem=v("c_item"); p.quotedPrice=v("c_price"); p.inquiryStatus=v("c_stat"); p.followUpDate=v("c_fup"); p.notes=v("c_notes"); if (!requireField(p.customerName, "कृपया ग्राहक का नाम दर्ज करें।") || !requireField(p.mobile, "कृपया मोबाइल नंबर दर्ज करें।")) return; }',
    '  else if (type === "ORDER_UPDATE") { p.orderId=v("o_id"); p.paymentStatus=v("o_payStat"); p.advancePaid=v("o_adv"); p.fulfillmentStatus=v("o_ful"); p.dispatchedSerial=v("o_ser"); p.trackingNo=v("o_trk"); p.sellerCode=v("o_seller"); p.returnStatus=v("o_ret"); p.refundAmount=v("o_refAmt"); p.returnReason=v("o_retReason"); p.refundModeRef=v("o_refMode"); p.deliveryRemarks=v("o_rem"); if (!requireField(p.orderId, "कृपया अपडेट करने के लिए ऑर्डर चुनें।")) return; }',
    '  else if (type === "SUPPLIER") { p.supplierId=v("sp_id"); p.supplierName=v("sp_name"); p.contactPerson=v("sp_contact"); p.cityState=v("sp_city"); p.materialSupplied=v("sp_mat"); p.rateNotes=v("sp_rate"); p.supplierGstin=v("sp_gstin"); p.qualityRating=v("sp_qual"); p.deliveryDays=v("sp_days"); p.paymentTerms=v("sp_terms"); p.lastPurchaseDate=v("sp_lastDate"); if (!requireField(p.supplierName, "कृपया सप्लायर नाम दर्ज करें।")) return; }',
    '  else if (type === "CASHFLOW") { p.monthRow=v("cf_row"); p.ownerWithdrawal=v("cf_with"); p.cashInHand=v("cf_cash"); p.hdfcBalance=v("cf_hdfc"); p.notes=v("cf_notes"); }',
    '  else if (type === "NEW_ITEM") { p.sku=v("ni_sku"); p.itemType=v("ni_type"); p.itemName=v("ni_name"); p.category=v("ni_cat"); p.source=v("ni_src"); p.hsnCode=v("ni_hsn"); p.gstRate=v("ni_gst"); p.baseCost=v("ni_cost"); p.transportCost=v("ni_trp"); p.markupPct=v("ni_mkp"); p.roundingFactor=v("ni_rnd"); p.openingStock=v("ni_open"); p.weightGrams=v("ni_wt"); p.mrpPrice=v("ni_mrp"); p.sellerCode=v("ni_seller"); p.shortDesc=v("ni_desc"); p.keyFeatures=v("ni_feat"); p.specifications=v("ni_spec"); p.specWoodBody=v("ni_wood"); p.specHarmoniumReeds=v("ni_reeds"); p.specHarmoniumStoppers=v("ni_stop"); p.specHarmoniumBellows=v("ni_bel"); p.specPercussionHeads=v("ni_head"); p.specMetalHardware=v("ni_hw"); p.specAccessoriesIncluded=v("ni_acc"); p.specWarrantyNotes=v("ni_war"); p.mainImageUrl=v("ni_img"); if (!requireField(p.sku, "कृपया नया SKU कोड दर्ज करें।") || !requireField(p.itemName, "कृपया उत्पाद/सेवा का नाम दर्ज करें।")) return; }',
    '  else if (type === "REPAIR_JOB") { p.jobId=v("rp_job"); p.receivedDate=v("rp_recDate"); p.customerName=v("rp_cust"); p.mobile=v("rp_mob"); p.address=v("rp_addr"); p.instrumentSku=v("rp_inst"); p.workRequired=v("rp_work"); p.estimatedCost=v("rp_est"); p.advancePaid=v("rp_adv"); p.promisedDate=v("rp_prom"); p.workStatus=v("rp_stat"); p.deliveredDate=v("rp_del"); p.finalPaymentReceived=v("rp_finPay"); if (!requireField(p.jobId, "कृपया रिपेयर जॉब ID दर्ज करें।")) return; }',
    '  else if (type === "STOCK_SYNC") { p.sku=v("st_sku"); p.newOpeningStock=v("st_open"); p.reorderLevel=v("st_reorder"); p.generateQty=v("st_genQty"); p.autoFromDelta=v("st_auto"); p.sellerCode=v("st_seller"); p.supplierCode=v("st_sup"); p.woodBatchNotes=v("st_batch"); p.notes=v("st_notes"); if (!requireField(p.sku, "कृपया Inventory SKU चुनें।")) return; }',
    '  else if (type === "UPDATE_ITEM_SPECS") { p.sku=v("us_sku"); p.keyFeatures=v("us_feat"); p.specifications=v("us_spec"); p.weightGrams=v("us_wt"); p.specWoodBody=v("us_wood"); p.specHarmoniumReeds=v("us_reeds"); p.specHarmoniumStoppers=v("us_stop"); p.specHarmoniumBellows=v("us_bel"); p.specPercussionHeads=v("us_head"); p.specMetalHardware=v("us_hw"); p.specAccessoriesIncluded=v("us_acc"); p.specWarrantyNotes=v("us_war"); if (!requireField(p.sku, "कृपया अपडेट करने के लिए SKU चुनें।")) return; }',
    '  document.querySelectorAll(".btn").forEach(function(b) { b.disabled = true; });',
    '  showStatus("⏳ सेव हो रहा है, कृपया प्रतीक्षा करें...", false);',
    '  google.script.run.withSuccessHandler(function(res) {',
    '    document.querySelectorAll(".btn").forEach(function(b) { b.disabled = false; });',
    '    showStatus(res, String(res).indexOf("❌") === 0 || String(res).indexOf("⚠️") === 0);',
    '  }).withFailureHandler(function(err) {',
    '    document.querySelectorAll(".btn").forEach(function(b) { b.disabled = false; });',
    '    showStatus("❌ त्रुटि: " + err.message, true);',
    '  }).saveSidebarEntry(p);',
    '}',
    '<' + '/script></body></html>'
  ];
  return htmlParts.join("\n");
}


