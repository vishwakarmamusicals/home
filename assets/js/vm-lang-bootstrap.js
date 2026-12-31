(function () {
  "use strict";
  var key = "vm_preferred_lang_v1";
  var supported = ["hi", "en"];
  var lang = "hi";
  try {
    var saved = String(window.localStorage.getItem(key) || "").toLowerCase();
    if (supported.indexOf(saved) !== -1) lang = saved;
    else lang = "hi";
  } catch (ignore) {}
  var root = document.documentElement;
  root.setAttribute("lang", lang);
  root.setAttribute("data-vm-lang", lang);
  root.setAttribute("data-vm-lang-pending", lang === "en" ? "1" : "0");
  window.VM_INITIAL_LANG = lang;
  window.setTimeout(function () {
    if (root.getAttribute("data-vm-lang-pending") === "1") {
      root.setAttribute("data-vm-lang-pending", "0");
      root.setAttribute("data-vm-lang-fallback", "1");
      root.setAttribute("lang", "hi");
      root.setAttribute("data-vm-lang", "hi");
      window.VM_INITIAL_LANG = "hi";
    }
  }, 4000);
})();
