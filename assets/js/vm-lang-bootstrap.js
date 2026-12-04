(function () {
  "use strict";
  var key = "vm_preferred_lang_v1";
  var supported = ["hi", "en"];
  var lang = "hi";
  try {
    var saved = String(window.localStorage.getItem(key) || "").toLowerCase();
    if (supported.indexOf(saved) !== -1) lang = saved;
    else {
      var choices = Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages : [navigator.language || ""];
      for (var i = 0; i < choices.length; i++) {
        var code = String(choices[i] || "").toLowerCase().split("-")[0];
        if (supported.indexOf(code) !== -1) { lang = code; break; }
      }
    }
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
    }
  }, 4000);
})();
