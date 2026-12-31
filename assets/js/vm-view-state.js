(function () {
  "use strict";

  // The site uses the browser's native zoom. This key is retained as the
  // canonical cross-page view-state marker, but the site default is always 100%.
  var STORAGE_KEY = "vm_site_view_scale_v1";
  var DEFAULT_SCALE = 100;
  var LEGACY_KEYS = ["vm_site_zoom_percent", "vm_site_view_scale", "vm_global_zoom"];

  function clearLegacyState() {
    try {
      for (var i = 0; i < LEGACY_KEYS.length; i++) {
        window.localStorage.removeItem(LEGACY_KEYS[i]);
      }
      window.localStorage.setItem(STORAGE_KEY, String(DEFAULT_SCALE));
    } catch (e) {}
  }

  function applyScale(persist) {
    var root = document.documentElement;
    // Clear any legacy CSS scaling left by an older build and keep the root
    // at its native 100% size on every page and viewport.
    root.style.fontSize = "";
    root.style.zoom = "";
    root.removeAttribute("data-vm-view-scale");
    window.VM_CURRENT_VIEW_SCALE = DEFAULT_SCALE;
    clearLegacyState();
    return DEFAULT_SCALE;
  }

  applyScale(true);

  window.addEventListener("storage", function (ev) {
    if (ev && (ev.key === STORAGE_KEY || LEGACY_KEYS.indexOf(ev.key) !== -1)) {
      applyScale(true);
    }
  });

  window.VMViewState = {
    getScale: function () { return DEFAULT_SCALE; },
    setScale: function () { return applyScale(true); },
    stepScale: function () { return applyScale(true); },
    resetScale: function () { return applyScale(true); }
  };
})();
